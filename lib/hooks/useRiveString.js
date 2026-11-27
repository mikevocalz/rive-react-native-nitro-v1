import {} from '../specs/ViewModel.nitro';
import { useRiveProperty } from './useRiveProperty';
const getStringProperty = (vmi, p) => vmi.stringProperty(p);
export function useRiveString(path, viewModelInstance) {
    const [value, setValue, error] = useRiveProperty(viewModelInstance, path, getStringProperty);
    return { value, setValue, error };
}
