import {} from '../specs/ViewModel.nitro';
import { useRiveProperty } from './useRiveProperty';
const getNumberProperty = (vmi, p) => vmi.numberProperty(p);
export function useRiveNumber(path, viewModelInstance) {
    const [value, setValue, error] = useRiveProperty(viewModelInstance, path, getNumberProperty);
    return { value, setValue, error };
}
