import { type HybridObject } from 'react-native-nitro-modules';
export declare class FallbackFont extends HybridObject {
}
export declare class RiveFontConfig extends HybridObject {
    constructor();
    loadFontFromURL(url: string): Promise<FallbackFont>;
    loadFontFromResource(resource: string): FallbackFont;
    loadFontFromBytes(bytes: ArrayBuffer): FallbackFont;
    loadFontByName(name: string): FallbackFont;
    getSystemDefaultFont(): FallbackFont;
    setFontsForWeight(weight: number, fonts: FallbackFont[]): void;
    applyFallbackFonts(): Promise<void>;
    clearFallbackFonts(): Promise<void>;
}
export * from '#nitro/FallbackFont';
export * from '#nitro/RiveFontConfig';
