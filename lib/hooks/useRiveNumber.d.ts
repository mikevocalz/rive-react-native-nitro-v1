import type { UseRivePropertyResult } from '../types';
import type { PathsOfKind, TypedViewModelInstance, UntypedViewModelInstance } from '../core/TypedViewModelInstance';
import type { RiveFileSchema } from '../core/TypedRiveFile';
/**
 * Hook for interacting with number ViewModel instance properties.
 *
 * @param path - The path to the number property
 * @param viewModelInstance - The ViewModelInstance containing the number property to operate on
 * @returns An object with the number value, a setter function, and an error if the property is not found
 */
export declare function useRiveNumber<T extends RiveFileSchema, N extends Extract<keyof T['viewModels'], string>>(path: PathsOfKind<T, N, 'number'>, viewModelInstance?: TypedViewModelInstance<T, N> | null): UseRivePropertyResult<number>;
export declare function useRiveNumber(path: string, viewModelInstance?: UntypedViewModelInstance | null): UseRivePropertyResult<number>;
