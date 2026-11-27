import { RiveRuntime as RiveRuntimeSpec, } from '../specs/RiveRuntime.nitro';
const RiveRuntimeInternal = new RiveRuntimeSpec();
export var RiveRuntime;
(function (RiveRuntime) {
    async function initialize() {
        await RiveRuntimeInternal.initialize();
        if (!RiveRuntimeInternal.isInitialized) {
            throw new Error(`Rive initialization failed: ${RiveRuntimeInternal.initError ?? 'Unknown error'}`);
        }
    }
    RiveRuntime.initialize = initialize;
    function getStatus() {
        return {
            isInitialized: RiveRuntimeInternal.isInitialized,
            error: RiveRuntimeInternal.initError ?? undefined,
        };
    }
    RiveRuntime.getStatus = getStatus;
    /**
     * Selects the render backend used by the experimental Android backend.
     * Applies process-wide and must be called before any Rive file is loaded —
     * once the shared render worker exists the choice is fixed.
     *
     * Vulkan requires Android 10 (API 29) or newer; the runtime automatically
     * falls back to OpenGL when Vulkan is unavailable or fails to initialize.
     * No-op on iOS and on the legacy Android backend.
     */
    function setAndroidRenderBackend(backend) {
        RiveRuntimeInternal.setAndroidRenderBackend(backend);
    }
    RiveRuntime.setAndroidRenderBackend = setAndroidRenderBackend;
    /**
     * Enables Rive's GPU Canvas renderer, which is required to render 3D
     * content. Applies process-wide and must be called before any Rive file is
     * loaded — once the shared render worker exists the choice is fixed and a
     * later call is ignored with a warning.
     *
     * Disabled by default. Backed by `Worker(configuration:)` on iOS and by
     * rive-android's experimental deferred renderer on Android. No-op on the
     * legacy runtime.
     */
    function setGPUCanvasEnabled(enabled) {
        RiveRuntimeInternal.setGPUCanvasEnabled(enabled);
    }
    RiveRuntime.setGPUCanvasEnabled = setGPUCanvasEnabled;
    /**
     * Whether GPU Canvas is in effect: the setting the shared render worker was
     * created with, or the requested setting while no worker exists yet. Turns
     * `false` after the first file load if the native SDK cannot provide it.
     */
    function isGPUCanvasEnabled() {
        return RiveRuntimeInternal.isGPUCanvasEnabled;
    }
    RiveRuntime.isGPUCanvasEnabled = isGPUCanvasEnabled;
})(RiveRuntime || (RiveRuntime = {}));
