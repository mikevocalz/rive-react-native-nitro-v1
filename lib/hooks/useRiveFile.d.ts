import type { RiveFile } from '../specs/RiveFile.nitro';
import type { ReferencedAssets, ResolvedReferencedAssets, TypedReferencedAssets } from '../core/ReferencedAssets';
import type { RiveFileSchema, TypedRiveFile, SchemaBranded } from '../core/TypedRiveFile';
export type { ReferencedAssets, ResolvedReferencedAssets };
export type RiveFileInput = number | {
    uri: string;
} | string | ArrayBuffer;
export type UseRiveFileOptions = {
    referencedAssets?: ReferencedAssets;
};
export type UseRiveFileResult = {
    riveFile: RiveFile;
    isLoading: false;
    error: null;
} | {
    riveFile: null;
    isLoading: false;
    error: Error;
} | {
    riveFile: undefined;
    isLoading: true;
    error: null;
};
/**
 * Result of {@link useRiveFile}: typed when the input is a generated
 * RiveFileSource, the plain untyped result otherwise.
 */
type UseRiveFileResultFor<T extends RiveFileSchema> = RiveFileSchema extends T ? UseRiveFileResult : {
    riveFile: TypedRiveFile<T>;
    isLoading: false;
    error: null;
} | {
    riveFile: null;
    isLoading: false;
    error: Error;
} | {
    riveFile: undefined;
    isLoading: true;
    error: null;
};
export declare function useRiveFile<T extends RiveFileSchema = RiveFileSchema>(input: SchemaBranded<T> | Exclude<RiveFileInput, number> | undefined, options?: {
    referencedAssets?: TypedReferencedAssets<T>;
}): UseRiveFileResultFor<T>;
