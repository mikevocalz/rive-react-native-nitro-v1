import type { UseRiveTriggerResult, UseViewModelInstanceTriggerParameters } from '../types';
import type { PathsOfKind, TypedViewModelInstance, UntypedViewModelInstance } from '../core/TypedViewModelInstance';
import type { RiveFileSchema } from '../core/TypedRiveFile';
/**
 * Hook for interacting with trigger ViewModel instance properties.
 *
 * Manages its own property lifecycle (separate from useRiveProperty) because
 * triggers take a user callback whose identity may change across renders.
 * Storing the callback in a ref avoids coupling it to native property disposal.
 *
 * @param path - The path to the trigger property
 * @param viewModelInstance - The ViewModelInstance containing the trigger property
 * @param params - Optional parameters including onTrigger callback
 * @returns A trigger function and any error
 */
export declare function useRiveTrigger<T extends RiveFileSchema, N extends Extract<keyof T['viewModels'], string>>(path: PathsOfKind<T, N, 'trigger'>, viewModelInstance?: TypedViewModelInstance<T, N> | null, params?: UseViewModelInstanceTriggerParameters): UseRiveTriggerResult;
export declare function useRiveTrigger(path: string, viewModelInstance?: UntypedViewModelInstance | null, params?: UseViewModelInstanceTriggerParameters): UseRiveTriggerResult;
