import {} from '../specs/ViewModel.nitro';
import {} from '../core/TypedViewModelInstance';
import { useRiveProperty } from './useRiveProperty';
const getEnumProperty = (vmi, p) => vmi.enumProperty(p);
export function useRiveEnum(path, viewModelInstance) {
    const [value, setValue, error] = useRiveProperty(viewModelInstance, path, getEnumProperty);
    return { value, setValue, error };
}
