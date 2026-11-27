import type { ViewModelInstance } from '../specs/ViewModel.nitro';
import type { UseRiveListResult } from '../types';
/**
 * Hook for interacting with list ViewModel instance properties.
 *
 * All operations go through the async native API — on the experimental
 * backend the sync accessors would block the JS thread on the command queue.
 *
 * @param path - The path to the list property
 * @param viewModelInstance - The ViewModelInstance containing the list property
 * @returns An object with list length, manipulation methods, and error state
 */
export declare function useRiveList(path: string, viewModelInstance?: ViewModelInstance | null): UseRiveListResult;
