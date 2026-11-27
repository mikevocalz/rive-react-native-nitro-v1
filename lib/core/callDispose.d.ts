interface Disposable {
    dispose(): void;
}
/**
 * Safely disposes a Nitro HybridObject.
 *
 * Before calling dispose(), overrides all JS-visible properties with undefined
 * so that React Fabric can safely diff old props without crashing. Without this,
 * Fabric's cloneNodeWithNewProps reads properties (e.g. toString, artboardNames)
 * from the disposed object whose NativeState is already null, causing:
 *   "Cannot get hybrid property ... - `this`'s `NativeState` is `null`"
 *
 * Also handles https://github.com/mrousavy/nitro/issues/1083
 */
export declare function callDispose(obj: Disposable): void;
export {};
