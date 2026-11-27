import { RiveColor } from '../core/RiveColor';
import type { PathsOfKind, TypedViewModelInstance, UntypedViewModelInstance } from '../core/TypedViewModelInstance';
import type { RiveFileSchema } from '../core/TypedRiveFile';
export interface UseRiveColorResult {
    value: RiveColor | undefined;
    setValue: (value: RiveColor | string) => void;
    error: Error | null;
}
/**
 * Hook for interacting with color ViewModel instance properties.
 *
 * @param path - The path to the color property
 * @param viewModelInstance - The ViewModelInstance containing the color property to operate on
 * @returns An object with the color value as RGBA, a setter function that accepts either RGBA or hex string, and an error if the property is not found
 */
export declare function useRiveColor<T extends RiveFileSchema, N extends Extract<keyof T['viewModels'], string>>(path: PathsOfKind<T, N, 'color'>, viewModelInstance?: TypedViewModelInstance<T, N> | null): UseRiveColorResult;
export declare function useRiveColor(path: string, viewModelInstance?: UntypedViewModelInstance | null): UseRiveColorResult;
