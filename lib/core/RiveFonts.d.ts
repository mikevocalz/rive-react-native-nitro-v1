import { type FallbackFont } from '../specs/RiveFontConfig.nitro';
/**
 * A font source that can be:
 * - `number` — a Metro `require('./Font.ttf')` asset ID
 * - `{ uri: string }` — a URI object (http/https URL, file:// path, or resource name)
 * - `string` — a native resource name (e.g. "kanit_regular.ttf") or URL
 * - `{ name: string }` — a system font name (e.g. "Arial", "sans-serif")
 * - `ArrayBuffer` — raw font bytes (TTF/OTF)
 */
export type FontSource = number | {
    uri: string;
} | {
    name: string;
} | string | ArrayBuffer;
export type FontWeight = number | 'default';
export type FallbackFontMap = Partial<Record<FontWeight, FallbackFont[]>>;
export declare namespace RiveFonts {
    function loadFont(source: FontSource): Promise<FallbackFont>;
    function systemFallback(): FallbackFont;
    function setFallbackFonts(fontsByWeight: FallbackFontMap): Promise<void>;
    function clearFallbackFonts(): Promise<void>;
}
