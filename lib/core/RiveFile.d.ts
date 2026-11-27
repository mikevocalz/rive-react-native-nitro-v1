import type { RiveFileSchema, TypedRiveFile, SchemaBranded } from './TypedRiveFile';
import type { ResolvedReferencedAssets, TypedResolvedReferencedAssets } from './ReferencedAssets';
/**
 * Factory namespace for creating RiveFile instances from different sources.
 * Provides static methods to load Rive files from URLs, resources, or raw bytes.
 */
export declare namespace RiveFileFactory {
    /**
     * Which runtime is in use — `'experimental'` is the new (CommandQueue-based)
     * runtime, `'legacy'` the previous one.
     *
     * @internal For internal testing only. The legacy runtime exists for
     * behavior comparison during the rollout; it and this API will be removed
     * in a future release once the new runtime has fully proven out.
     */
    function getBackend(): 'legacy' | 'experimental';
    /**
     * Creates a RiveFile instance from a URL.
     * @param url - The URL of the Rive (.riv) file
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    function fromURL<T extends RiveFileSchema = RiveFileSchema>(url: string, referencedAssets: ResolvedReferencedAssets | undefined, loadCdn?: boolean): Promise<TypedRiveFile<T>>;
    /**
     * Creates a RiveFile instance from a local file path URL.
     * @param pathURL - The local file path of the Rive (.riv) file
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    function fromFileURL<T extends RiveFileSchema = RiveFileSchema>(fileURL: string, referencedAssets?: ResolvedReferencedAssets | undefined, loadCdn?: boolean): Promise<TypedRiveFile<T>>;
    /**
     * Creates a RiveFile instance from a local resource.
     * @param resource - The name of the local resource
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    function fromResource<T extends RiveFileSchema = RiveFileSchema>(resource: string, referencedAssets: ResolvedReferencedAssets | undefined, loadCdn?: boolean): Promise<TypedRiveFile<T>>;
    /**
     * Creates a RiveFile instance from raw bytes.
     * @param bytes - The raw bytes of the Rive (.riv) file
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    function fromBytes<T extends RiveFileSchema = RiveFileSchema>(bytes: ArrayBuffer, referencedAssets: ResolvedReferencedAssets | undefined, loadCdn?: boolean): Promise<TypedRiveFile<T>>;
    /**
     * Creates a RiveFile instance from a source that can be either a resource ID or a URI object.
     * @param source - Either a number representing a resource ID or an object with a uri property
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     * @throws Error if the source is invalid or cannot be resolved
     * @example
     * // Using a resource ID
     * const riveFile1 = await RiveFileFactory.fromSource(require('./your_file.riv'));
     *
     * // Using a URI object
     * const riveFile2 = await RiveFileFactory.fromSource({ uri: 'https://example.com/your_file.riv' });
     *
     * // Using a local file URI
     * const riveFile3 = await RiveFileFactory.fromSource({ uri: 'file:///path/to/your_file.riv' });
     *
     * @note To use .riv files with require(), you need to add 'riv' to the asset extensions in your metro.config.js:
     * ```js
     * const config = getDefaultConfig(__dirname);
     * config.resolver.assetExts = [...config.resolver.assetExts, 'riv'];
     * ```
     */
    function fromSource<T extends RiveFileSchema = RiveFileSchema>(source: SchemaBranded<T> | {
        uri: string;
    }, typedReferencedAssets: TypedResolvedReferencedAssets<T> | undefined, loadCdn?: boolean): Promise<TypedRiveFile<T>>;
}
