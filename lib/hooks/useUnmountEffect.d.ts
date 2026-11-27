/**
 * Counts the effects that hold a native object and releases it once none do.
 *
 * The release waits for a microtask so that every passive cleanup of the same
 * commit runs first: React runs a deletion's passive cleanups parent before
 * child, and a child may still unsubscribe from the object (#407).
 */
export declare class Retainer {
    private readonly onRelease;
    private count;
    released: boolean;
    constructor(onRelease: () => void);
    retain(): () => void;
}
/**
 * Holds `retainer` from commit until a real unmount: hiding runs no insertion
 * cleanup, and the passive retain delays the release past a deletion's passive
 * cleanups, which run after its insertion cleanups.
 */
export declare function useRetain(retainer: Retainer): void;
/**
 * Runs `onUnmount` on a real unmount, not on the passive cleanups of an
 * `<Activity>` hide, Strict Mode or Fast Refresh, which keep the component's
 * refs and values (#448).
 *
 * React Native's renderer before React 19.3 runs no cleanup when a hidden
 * `<Activity>` subtree is deleted, nor insertion cleanups when a subtree that
 * Suspense hides is deleted while suspended, so those cases wait for GC.
 */
export declare function useUnmountEffect(onUnmount: () => void): void;
