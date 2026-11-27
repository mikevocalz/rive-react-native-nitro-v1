import { type HybridObject } from 'react-native-nitro-modules';
export type AndroidRenderBackend = 'opengl' | 'vulkan';
export declare class RiveRuntime extends HybridObject {
    constructor();
    initialize(): Promise<void>;
    readonly isInitialized: boolean;
    readonly initError: string | undefined;
    setAndroidRenderBackend(backend: AndroidRenderBackend): void;
    setGPUCanvasEnabled(enabled: boolean): void;
    readonly isGPUCanvasEnabled: boolean;
}
export * from '#nitro/RiveRuntime';
