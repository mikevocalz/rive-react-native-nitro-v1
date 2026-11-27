import type { UseRivePropertyResult } from '../types';
import type { RiveFileSchema } from '../core/TypedRiveFile';
import { type EnumValuesOf, type PathsOfKind, type PropTypeAtPath, type TypedViewModelInstance, type UntypedViewModelInstance } from '../core/TypedViewModelInstance';
export declare function useRiveEnum<T extends RiveFileSchema, N extends Extract<keyof T['viewModels'], string>, P extends PathsOfKind<T, N, 'enum'>>(path: P, viewModelInstance?: TypedViewModelInstance<T, N> | null): UseRivePropertyResult<EnumValuesOf<T, PropTypeAtPath<T, N, P>>>;
export declare function useRiveEnum(path: string, viewModelInstance?: UntypedViewModelInstance | null): UseRivePropertyResult<string>;
