import { useCallback } from 'react';
import { useRiveProperty } from './useRiveProperty';
import { RiveColor } from '../core/RiveColor';
const getColorProperty = (vmi, p) => vmi.colorProperty(p);
export function useRiveColor(path, viewModelInstance) {
    const [rawValue, setRawValue, error] = useRiveProperty(viewModelInstance, path, getColorProperty);
    const value = rawValue !== undefined ? RiveColor.fromInt(rawValue) : undefined;
    const setValue = useCallback((newValue) => {
        const color = typeof newValue === 'string'
            ? RiveColor.fromHexString(newValue)
            : newValue;
        setRawValue(color.toInt());
    }, [setRawValue]);
    return { value, setValue, error };
}
