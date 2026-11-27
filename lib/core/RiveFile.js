import { RiveFileFactory as RiveFileFactorySpec } from '../specs/RiveFile.nitro';
import { Image } from 'react-native';
const RiveFileInternal = new RiveFileFactorySpec();
let _warnedLoadCdnUnsupported = false;
/**
 * `loadCdn` is ignored — the runtime file-load API
 * has no CDN asset resolution. Warn once (per JS runtime) when a caller
 * *explicitly* opts into `loadCdn: true` there, so they know CDN-referenced
 * assets must be supplied via `referencedAssets` instead. Callers that don't
 * pass `loadCdn` (the common case) are not warned.
 */
function warnLoadCdnUnsupportedOnExperimental(loadCdn) {
    if (loadCdn === true &&
        !_warnedLoadCdnUnsupported &&
        RiveFileInternal.backend === 'experimental') {
        _warnedLoadCdnUnsupported = true;
        console.warn('[Rive] `loadCdn: true` is not supported on the new runtime and is ignored. ' +
            'CDN-referenced assets (fonts/images) are not fetched automatically — supply them ' +
            'via the `referencedAssets` option instead.');
    }
}
/**
 * Factory namespace for creating RiveFile instances from different sources.
 * Provides static methods to load Rive files from URLs, resources, or raw bytes.
 */
export var RiveFileFactory;
(function (RiveFileFactory) {
    /**
     * Which runtime is in use — `'experimental'` is the new (CommandQueue-based)
     * runtime, `'legacy'` the previous one.
     *
     * @internal For internal testing only. The legacy runtime exists for
     * behavior comparison during the rollout; it and this API will be removed
     * in a future release once the new runtime has fully proven out.
     */
    function getBackend() {
        return RiveFileInternal.backend;
    }
    RiveFileFactory.getBackend = getBackend;
    /**
     * Creates a RiveFile instance from a URL.
     * @param url - The URL of the Rive (.riv) file
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    async function fromURL(url, referencedAssets, loadCdn) {
        warnLoadCdnUnsupportedOnExperimental(loadCdn);
        return RiveFileInternal.fromURL(url, loadCdn ?? true, referencedAssets ? { data: referencedAssets } : undefined);
    }
    RiveFileFactory.fromURL = fromURL;
    /**
     * Creates a RiveFile instance from a local file path URL.
     * @param pathURL - The local file path of the Rive (.riv) file
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    async function fromFileURL(fileURL, referencedAssets = undefined, loadCdn) {
        warnLoadCdnUnsupportedOnExperimental(loadCdn);
        return RiveFileInternal.fromFileURL(fileURL, loadCdn ?? true, referencedAssets ? { data: referencedAssets } : undefined);
    }
    RiveFileFactory.fromFileURL = fromFileURL;
    /**
     * Creates a RiveFile instance from a local resource.
     * @param resource - The name of the local resource
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    async function fromResource(resource, referencedAssets, loadCdn) {
        warnLoadCdnUnsupportedOnExperimental(loadCdn);
        return RiveFileInternal.fromResource(resource, loadCdn ?? true, referencedAssets ? { data: referencedAssets } : undefined);
    }
    RiveFileFactory.fromResource = fromResource;
    /**
     * Creates a RiveFile instance from raw bytes.
     * @param bytes - The raw bytes of the Rive (.riv) file
     * @param loadCdn - Whether to fetch CDN-referenced assets (default: true).
     *   Ignored — supply assets via `referencedAssets` instead.
     * @returns Promise that resolves to a RiveFile instance
     */
    async function fromBytes(bytes, referencedAssets, loadCdn) {
        warnLoadCdnUnsupportedOnExperimental(loadCdn);
        return RiveFileInternal.fromBytes(bytes, loadCdn ?? true, referencedAssets ? { data: referencedAssets } : undefined);
    }
    RiveFileFactory.fromBytes = fromBytes;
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
    // Single generic signature for the same reason as useRiveFile: with a
    // typed + untyped overload pair, a bad key on a typed asset falls through to
    // the untyped overload instead of erroring.
    async function fromSource(source, typedReferencedAssets, loadCdn) {
        const referencedAssets = typedReferencedAssets;
        const assetID = typeof source === 'number' ? source : null;
        const sourceURI = typeof source === 'object' ? source.uri : null;
        const assetURI = assetID
            ? Image.resolveAssetSource(assetID)?.uri
            : sourceURI;
        if (!assetURI) {
            throw new Error(`Invalid source: could not resolve asset ${source}. Ensure 'riv' is in metro.config.js assetExts.`);
        }
        try {
            // handle http address and dev server
            if (assetURI.match(/https?:\/\//)) {
                return RiveFileFactory.fromURL(assetURI, referencedAssets, loadCdn);
            }
            // handle iOS bundled asset
            if (assetURI.match(/file:\/\//)) {
                return RiveFileFactory.fromFileURL(assetURI, referencedAssets, loadCdn);
            }
            // handle Android bundled asset or resource name uri
            return RiveFileFactory.fromResource(assetURI, referencedAssets, loadCdn);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            throw new Error(`Failed to load Rive file from source: ${errorMessage}`);
        }
    }
    RiveFileFactory.fromSource = fromSource;
})(RiveFileFactory || (RiveFileFactory = {}));
