// TODO: migrate createInstance/createInstanceByName/etc to async equivalents
/* eslint-disable @typescript-eslint/no-deprecated */
import { useMemo, useRef } from 'react';
import { callDispose } from '../core/callDispose';
import { ArtboardByName } from '../specs/ArtboardBy';
import { useDisposableMemo } from './useDisposableMemo';
import { useViewModelInstanceAsync } from './useViewModelInstanceAsync';
function isRiveViewRef(source) {
    return source != null && 'getViewModelInstance' in source;
}
function isRiveFile(source) {
    return source != null && 'defaultArtboardViewModel' in source;
}
function createInstance(source, instanceName, artboardName, viewModelName, useNew) {
    if (!source) {
        return { instance: undefined, needsDispose: false };
    }
    if (isRiveViewRef(source)) {
        const vmi = source.getViewModelInstance();
        return { instance: vmi ?? null, needsDispose: false };
    }
    if (isRiveFile(source)) {
        let viewModel;
        if (viewModelName) {
            viewModel = source.viewModelByName(viewModelName);
            if (!viewModel) {
                return {
                    instance: null,
                    needsDispose: false,
                    error: `ViewModel '${viewModelName}' not found`,
                };
            }
        }
        else {
            viewModel = source.defaultArtboardViewModel(artboardName ? ArtboardByName(artboardName) : undefined);
            if (!viewModel) {
                if (artboardName) {
                    return {
                        instance: null,
                        needsDispose: false,
                        error: `Artboard '${artboardName}' not found or has no ViewModel`,
                    };
                }
                return { instance: null, needsDispose: false };
            }
        }
        let vmi;
        if (instanceName) {
            try {
                vmi = viewModel.createInstanceByName(instanceName);
            }
            catch (e) {
                console.warn(`createInstanceByName('${instanceName}') failed:`, e);
            }
        }
        else {
            vmi = viewModel.createDefaultInstance();
        }
        if (!vmi && instanceName) {
            return {
                instance: null,
                needsDispose: false,
                error: `ViewModel instance '${instanceName}' not found`,
            };
        }
        return { instance: vmi ?? null, needsDispose: true };
    }
    // ViewModel source
    let vmi;
    if (instanceName) {
        try {
            vmi = source.createInstanceByName(instanceName);
        }
        catch (e) {
            console.warn(`createInstanceByName('${instanceName}') failed:`, e);
        }
        if (!vmi) {
            return {
                instance: null,
                needsDispose: false,
                error: `ViewModel instance '${instanceName}' not found`,
            };
        }
    }
    else if (useNew) {
        vmi = source.createInstance();
    }
    else {
        vmi = source.createDefaultInstance();
    }
    return { instance: vmi ?? null, needsDispose: true };
}
// Implementation
export function useViewModelInstance(source, params) {
    const isAsync = params?.async ?? false;
    // The flag selects between two hook implementations (different hook
    // orders), so it must stay constant for the lifetime of the component —
    // documented on the param. React's own failure for a flip is the cryptic
    // "Rendered more hooks than during the previous render"; explain first.
    const initialAsyncRef = useRef(isAsync);
    if (initialAsyncRef.current !== isAsync) {
        console.error('useViewModelInstance: the `async` param changed between renders ' +
            `(${String(initialAsyncRef.current)} → ${String(isAsync)}). It selects ` +
            'between two hook implementations, so it must stay constant for the ' +
            'lifetime of the component; remount (e.g. change `key`) to switch modes.');
        initialAsyncRef.current = isAsync;
    }
    if (isAsync) {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return useViewModelInstanceAsync(source, params);
    }
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useViewModelInstanceSync(source, params);
}
function useViewModelInstanceSync(source, params) {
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
    const result = useDisposableMemo(() => {
        const created = createInstance(source, instanceName, artboardName, viewModelName, useNew);
        if (created.instance && onInitRef.current) {
            onInitRef.current(created.instance);
        }
        return created;
    }, (r) => {
        if (r.needsDispose && r.instance) {
            callDispose(r.instance);
        }
    }, [source, instanceName, artboardName, viewModelName, useNew]);
    const error = useMemo(() => (result.error ? new Error(result.error) : null), [result.error]);
    if (result.instance === undefined && source === null) {
        // Source resolved to absent/failed rather than pending (`useRiveFile`
        // returns null on load error, undefined while loading) — settle to a
        // terminal null instead of reporting isLoading forever, mirroring the
        // async path.
        if (required) {
            throw new Error('useViewModelInstance: source is null — the file or view failed to ' +
                "resolve upstream (if it comes from useRiveFile or useRive, check that hook's error).");
        }
        return { instance: null, isLoading: false, error: null };
    }
    if (required && result.instance === null) {
        throw new Error(result.error
            ? `useViewModelInstance: ${result.error}`
            : 'useViewModelInstance: Failed to get ViewModelInstance. ' +
                'Ensure the source has a valid ViewModel and instance available.');
    }
    if (result.instance) {
        return { instance: result.instance, isLoading: false, error: null };
    }
    if (result.instance === undefined) {
        // Source not resolved yet (e.g. the file is still loading).
        return { instance: undefined, isLoading: true, error: null };
    }
    return { instance: null, isLoading: false, error };
}
