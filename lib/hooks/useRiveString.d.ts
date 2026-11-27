import type { UseRivePropertyResult } from '../types';
import type { PathsOfKind, TypedViewModelInstance, UntypedViewModelInstance } from '../core/TypedViewModelInstance';
import type { RiveFileSchema } from '../core/TypedRiveFile';
/**
 * Hook for interacting with string ViewModel instance properties.
 *
 * @param path - The path to the string property
 * @param viewModelInstance - The ViewModelInstance containing the string property to operate on
 * @returns An object with the number value, a setter function, and an error if the property is not found
 */
export declare function useRiveString<T extends RiveFileSchema, N extends Extract<keyof T['viewModels'], string>>(path: PathsOfKind<T, N, 'string'>, viewModelInstance?: TypedViewModelInstance<T, N> | null): UseRivePropertyResult<string>;
export declare function useRiveString(path: string, viewModelInstance?: UntypedViewModelInstance | null): UseRivePropertyResult<string>;
