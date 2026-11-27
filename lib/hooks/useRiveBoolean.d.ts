import type { UseRivePropertyResult } from '../types';
import type { PathsOfKind, TypedViewModelInstance, UntypedViewModelInstance } from '../core/TypedViewModelInstance';
import type { RiveFileSchema } from '../core/TypedRiveFile';
/**
 * Hook for interacting with boolean ViewModel instance properties.
 *
 * @param path - The path to the boolean property
 * @param viewModelInstance - The ViewModelInstance containing the boolean property to operate on
 * @returns An object with the boolean value, a setter function, and an error if the property is not found
 */
export declare function useRiveBoolean<T extends RiveFileSchema, N extends Extract<keyof T['viewModels'], string>>(path: PathsOfKind<T, N, 'boolean'>, viewModelInstance?: TypedViewModelInstance<T, N> | null): UseRivePropertyResult<boolean>;
export declare function useRiveBoolean(path: string, viewModelInstance?: UntypedViewModelInstance | null): UseRivePropertyResult<boolean>;
