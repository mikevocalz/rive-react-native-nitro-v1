import { Android, Apple, type HybridObject } from 'react-native-nitro-modules';

export type AndroidRenderBackend = 'opengl' | 'vulkan';

@Apple({
  language: 'swift',
  implementation: { className: 'HybridRiveRuntime' },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridRiveRuntime' },
})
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
