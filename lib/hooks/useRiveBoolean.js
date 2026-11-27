import {} from '../specs/ViewModel.nitro';
import { useRiveProperty } from './useRiveProperty';
const getBooleanProperty = (vmi, p) => vmi.booleanProperty(p);
export function useRiveBoolean(path, viewModelInstance) {
    const [value, setValue, error] = useRiveProperty(viewModelInstance, path, getBooleanProperty);
    return { value, setValue, error };
}
