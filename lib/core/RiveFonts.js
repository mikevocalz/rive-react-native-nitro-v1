import { Image } from 'react-native';
import { RiveFontConfig, } from '../specs/RiveFontConfig.nitro';
const RiveFontConfigInternal = new RiveFontConfig();
const DEFAULT_WEIGHT = 0;
function resolveWeight(key) {
    return key === 'default' ? DEFAULT_WEIGHT : Number(key);
}
export var RiveFonts;
(function (RiveFonts) {
    async function loadFont(source) {
        if (source instanceof ArrayBuffer) {
            return RiveFontConfigInternal.loadFontFromBytes(source);
        }
        if (typeof source === 'number') {
            const resolved = Image.resolveAssetSource(source);
            if (!resolved?.uri) {
                throw new Error(`Invalid font asset: could not resolve require() ID ${source}. Ensure 'ttf' is in metro.config.js assetExts.`);
            }
            return loadFontByURI(resolved.uri);
        }
        if (typeof source === 'object' && 'name' in source) {
            return RiveFontConfigInternal.loadFontByName(source.name);
        }
        if (typeof source === 'object' && 'uri' in source) {
            return loadFontByURI(source.uri);
        }
        if (typeof source === 'string') {
            if (/^https?:\/\//.test(source) || /^file:\/\//.test(source)) {
                return RiveFontConfigInternal.loadFontFromURL(source);
            }
            return RiveFontConfigInternal.loadFontFromResource(source);
        }
        throw new Error(`Invalid font source: ${String(source)}`);
    }
    RiveFonts.loadFont = loadFont;
    function systemFallback() {
        return RiveFontConfigInternal.getSystemDefaultFont();
    }
    RiveFonts.systemFallback = systemFallback;
    async function setFallbackFonts(fontsByWeight) {
        for (const [key, fonts] of Object.entries(fontsByWeight)) {
            if (fonts) {
                RiveFontConfigInternal.setFontsForWeight(resolveWeight(key), fonts);
            }
        }
        await RiveFontConfigInternal.applyFallbackFonts();
    }
    RiveFonts.setFallbackFonts = setFallbackFonts;
    async function clearFallbackFonts() {
        return RiveFontConfigInternal.clearFallbackFonts();
    }
    RiveFonts.clearFallbackFonts = clearFallbackFonts;
})(RiveFonts || (RiveFonts = {}));
function loadFontByURI(uri) {
    if (/^https?:\/\//.test(uri) || /^file:\/\//.test(uri)) {
        return RiveFontConfigInternal.loadFontFromURL(uri);
    }
    return RiveFontConfigInternal.loadFontFromResource(uri);
}
