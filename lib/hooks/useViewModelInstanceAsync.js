import { useRef, useState } from 'react';
import { depsEqual } from './useDisposableMemo';
import { callDispose } from '../core/callDispose';
import { ArtboardByName } from '../specs/ArtboardBy';
import { useRetainedEffect } from './useRetainedEffect';
function isRiveViewRef(source) {
    return source != null && 'getViewModelInstance' in source;
}
function isRiveFile(source) {
    return source != null && 'defaultArtboardViewModelAsync' in source;
}
// The message stays clean and stable ("… not found"); when the native call
// *rejected* the runtime error is attached as `cause` so its diagnostic is
// preserved without leaking into the message. Only some backends reject on a
// bad name (the new iOS backend throws `invalidViewModelInstance`); the
// legacy backends and Android's pre-check resolve null instead, so a missing
// `cause` is normal. See #305.
function instanceNotFoundError(instanceName, cause) {
    return new Error(`ViewModel instance '${instanceName}' not found`, cause !== undefined ? { cause } : undefined);
}
// The view's auto-bound instance resolves asynchronously a short time after
// the ref is assigned and there is no native bind-complete signal to await
// yet, so a one-shot getViewModelInstance() read would settle a terminal null
// on fast mounts. Poll briefly instead; a view with no data binding resolves
// null after the timeout (late, but the correct terminal state).
const REF_BIND_POLL_MS = 50;
const REF_BIND_TIMEOUT_MS = 5000;
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function createInstanceAsync(source, instanceName, artboardName, viewModelName, useNew, isCancelled) {
    if (!source) {
        return { instance: undefined, needsDispose: false };
    }
    if (isRiveViewRef(source)) {
        let vmi = source.getViewModelInstance();
        const deadline = Date.now() + REF_BIND_TIMEOUT_MS;
        while (!vmi && Date.now() < deadline && !isCancelled()) {
            await sleep(REF_BIND_POLL_MS);
            vmi = source.getViewModelInstance();
        }
        return { instance: vmi ?? null, needsDispose: false };
    }
    if (isRiveFile(source)) {
        let viewModel;
        if (viewModelName) {
            viewModel = await source.viewModelByNameAsync(viewModelName);
            if (!viewModel) {
                return {
                    instance: null,
                    needsDispose: false,
                    error: new Error(`ViewModel '${viewModelName}' not found`),
                };
            }
        }
        else {
            let artboardCause;
            try {
                viewModel = await source.defaultArtboardViewModelAsync(artboardName ? ArtboardByName(artboardName) : undefined);
            }
            catch (e) {
                // The new backend *throws* on an unknown artboard name (iOS
                // `createArtboard`, Android `Artboard.fromFile`) while the legacy
                // backend resolves undefined — map the rejection to the same
                // not-found error below, preserving the native diagnostic as `cause`.
                // Without a name a rejection is a real error.
                if (!artboardName)
                    throw e;
                artboardCause = e;
                viewModel = undefined;
            }
            if (!viewModel) {
                if (artboardName) {
                    return {
                        instance: null,
                        needsDispose: false,
                        error: new Error(`Artboard '${artboardName}' not found or has no ViewModel`, artboardCause !== undefined ? { cause: artboardCause } : undefined),
                    };
                }
                return { instance: null, needsDispose: false };
            }
        }
        try {
            let vmi;
            if (instanceName) {
                try {
                    vmi = await viewModel.createInstanceByNameAsync(instanceName);
                }
                catch (e) {
                    return {
                        instance: null,
                        needsDispose: false,
                        error: instanceNotFoundError(instanceName, e),
                    };
                }
            }
            else {
                vmi = await viewModel.createDefaultInstanceAsync();
            }
            if (!vmi && instanceName) {
                return {
                    instance: null,
                    needsDispose: false,
                    error: instanceNotFoundError(instanceName),
                };
            }
            return { instance: vmi ?? null, needsDispose: true };
        }
        finally {
            // The intermediate ViewModel wrapper is hook-internal; disposing it
            // releases the native resources it owns (e.g. the artboard resolved
            // for DefaultForArtboard sources on the new runtime).
            callDispose(viewModel);
        }
    }
    // ViewModel source (caller-owned — not disposed here)
    let vmi;
    if (instanceName) {
        try {
            vmi = await source.createInstanceByNameAsync(instanceName);
        }
        catch (e) {
            return {
                instance: null,
                needsDispose: false,
                error: instanceNotFoundError(instanceName, e),
            };
        }
        if (!vmi) {
            return {
                instance: null,
                needsDispose: false,
                error: instanceNotFoundError(instanceName),
            };
        }
    }
    else if (useNew) {
        vmi = await source.createBlankInstanceAsync();
    }
    else {
        vmi = await source.createDefaultInstanceAsync();
    }
    return { instance: vmi ?? null, needsDispose: true };
}
const LOADING_RESULT = {
    instance: undefined,
    isLoading: true,
    error: null,
};
// Implementation
export function useViewModelInstanceAsync(source, params) {
    const fileInstanceName = params
        ?.instanceName;
    const viewModelInstanceName = params?.name;
    const instanceName = fileInstanceName ?? viewModelInstanceName;
    const artboardName = params
        ?.artboardName;
    const viewModelName = params
        ?.viewModelName;
    const useNew = params?.useNew ??
        false;
    const required = params?.required ?? false;
    const onInit = params?.onInit;
    const onInitRef = useRef(onInit);
    onInitRef.current = onInit;
    // The result is keyed by the deps of the run that produced it and read back
    // only while they match, so a render never pairs new inputs with another
    // run's instance, and an `<Activity>` reveal after the inputs changed and
    // changed back while hidden shows the run it kept.
    const deps = [source, instanceName, artboardName, viewModelName, useNew];
    const [settled, setSettled] = useState(null);
    const result = settled && depsEqual(settled.deps, deps) ? settled.result : LOADING_RESULT;
    useRetainedEffect(() => {
        const setResult = (r) => setSettled({ deps, result: r });
        const clearResult = () => setSettled((s) => (s?.deps === deps ? null : s));
        if (source === null) {
            // Source resolved to absent/failed rather than pending. `useRiveFile`
            // returns `riveFile: null` on load error (vs `undefined` while loading),
            // so settle to a terminal null instead of spinning forever — otherwise a
            // consumer keying a spinner off `isLoading` hangs with no signal. The
            // file's own `error` carries the reason.
            setResult({ instance: null, isLoading: false, error: null });
            return clearResult;
        }
        if (!source) {
            // `undefined`: not resolved yet (e.g. the file is still loading).
            return;
        }
        let cancelled = false;
        let created = null;
        (async () => {
            try {
                const c = await createInstanceAsync(source, instanceName, artboardName, viewModelName, useNew, () => cancelled);
                created = c;
                if (cancelled) {
                    if (c.needsDispose && c.instance)
                        callDispose(c.instance);
                    return;
                }
                if (c.instance) {
                    try {
                        onInitRef.current?.(c.instance);
                    }
                    catch (e) {
                        created = null;
                        if (c.needsDispose)
                            callDispose(c.instance);
                        setResult({
                            instance: null,
                            isLoading: false,
                            error: e instanceof Error ? e : new Error(String(e)),
                        });
                        return;
                    }
                    setResult({ instance: c.instance, isLoading: false, error: null });
                }
                else if (c.error) {
                    setResult({ instance: null, isLoading: false, error: c.error });
                }
                else {
                    // Resolved, but there is genuinely no ViewModel (not an error).
                    setResult({ instance: null, isLoading: false, error: null });
                }
            }
            catch (e) {
                if (cancelled)
                    return;
                setResult({
                    instance: null,
                    isLoading: false,
                    error: e instanceof Error ? e : new Error(String(e)),
                });
            }
        })();
        return () => {
            cancelled = true;
            clearResult();
            if (created?.needsDispose && created.instance) {
                callDispose(created.instance);
            }
        };
    }, [source, instanceName, artboardName, viewModelName, useNew]);
    if (required && result.instance === null && !result.isLoading) {
        // The public entry point is useViewModelInstance — don't leak this
        // internal hook's name into user-facing errors.
        if (source === null) {
            throw new Error('useViewModelInstance: source is null — the file or view failed to ' +
                "resolve upstream (if it comes from useRiveFile or useRive, check that hook's error).");
        }
        throw new Error(result.error
            ? `useViewModelInstance: ${result.error.message}`
            : 'useViewModelInstance: Failed to get ViewModelInstance. ' +
                'Ensure the source has a valid ViewModel and instance available.');
    }
    return result;
}
