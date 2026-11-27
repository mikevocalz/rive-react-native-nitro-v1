import { useCallback, useEffect, useRef, useState } from 'react';
import {} from '../specs/ViewModel.nitro';
import { useDisposableMemo } from './useDisposableMemo';
export function useRiveTrigger(path, viewModelInstance, params) {
    const { onTrigger } = params ?? {};
    const liveRef = useRef(undefined);
    const wasEverLive = useRef(false);
    const onTriggerRef = useRef(onTrigger);
    onTriggerRef.current = onTrigger;
    const property = useDisposableMemo(() => {
        if (!viewModelInstance)
            return undefined;
        return viewModelInstance.triggerProperty(path);
    }, (p) => p?.dispose(), [viewModelInstance, path], liveRef);
    if (property) {
        wasEverLive.current = true;
    }
    const [error, setError] = useState(null);
    useEffect(() => {
        setError(null);
    }, [path, viewModelInstance]);
    useEffect(() => {
        if (viewModelInstance && !property) {
            setError(new Error(`Property "${path}" not found in the ViewModel instance`));
        }
    }, [viewModelInstance, property, path]);
    useEffect(() => {
        if (!property)
            return;
        const removeListener = property.addListener(() => {
            onTriggerRef.current?.();
        });
        return () => {
            removeListener();
        };
    }, [property]);
    const trigger = useCallback(() => {
        if (!liveRef.current) {
            if (wasEverLive.current) {
                console.warn(`useRiveTrigger: trigger('${path}') called after dispose. ` +
                    'The property has been cleaned up — this is likely a stale closure ' +
                    'from an async callback that fired after unmount.');
            }
            else {
                console.warn(`useRiveTrigger: trigger('${path}') called but the property is not available yet. ` +
                    'The viewModelInstance may still be loading.');
            }
            return;
        }
        liveRef.current.trigger();
    }, [path]);
    return { trigger, error };
}
