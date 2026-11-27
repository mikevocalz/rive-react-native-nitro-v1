/**
 * Represents a color in RGBA format for use with Rive color data binding.
 * Each channel (r, g, b, a) is represented as a number between 0-255.
 */
export declare class RiveColor {
    readonly r: number;
    readonly g: number;
    readonly b: number;
    readonly a: number;
    /**
     * Creates a new RiveColor instance.
     * @param r - Red channel (0-255)
     * @param g - Green channel (0-255)
     * @param b - Blue channel (0-255)
     * @param a - Alpha channel (0-255, where 255 is fully opaque)
     */
    constructor(r: number, g: number, b: number, a: number);
    /**
     * Compares this color with another RiveColor instance.
     * @param other - The RiveColor to compare with
     * @returns true if the colors are equal, false otherwise
     */
    equals(other: RiveColor | undefined): boolean;
    /**
     * Creates a RiveColor instance from a hex color string.
     * Supports both 6-digit (#RRGGBB) and 8-digit (#RRGGBBAA) formats.
     * @param color - Hex color string (e.g., '#FF0000' or '#FF000080')
     * @returns A new RiveColor instance
     * @throws Will return black (0,0,0,255) with a warning if the hex string is invalid
     */
    static fromHexString(color: string): RiveColor;
    /**
     * Creates a RiveColor instance from a 32-bit integer.
     * The integer should be in ARGB format where:
     * - Bits 24-31: Alpha channel
     * - Bits 16-23: Red channel
     * - Bits 8-15: Green channel
     * - Bits 0-7: Blue channel
     * @param colorValue - 32-bit integer representing the color
     * @returns A new RiveColor instance
     */
    static fromInt(colorValue: number): RiveColor;
    /**
     * Converts this color to a 32-bit integer in ARGB format.
     * @returns A 32-bit integer where:
     * - Bits 24-31: Alpha channel
     * - Bits 16-23: Red channel
     * - Bits 8-15: Green channel
     * - Bits 0-7: Blue channel
     */
    toInt(): number;
}
