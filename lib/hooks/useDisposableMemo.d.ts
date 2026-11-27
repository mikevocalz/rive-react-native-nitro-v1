import { type DependencyList, type RefObject } from 'react';
export declare function depsEqual(a: DependencyList, b: DependencyList): boolean;
/**
 * Like `useMemo`, but with a cleanup callback for disposable native resources.
 *
 * - Value is created synchronously during render (available on first render).
 * - When deps change, a new value is created during render; the old one is
 *   cleaned up only once the render that replaces it commits.
 * - A value from a render that never commits is left to GC.
 * - On a real unmount the value is cleaned up after the passive cleanups; see
 *   {@link useUnmountEffect} for what counts and the cases left to GC.
 *
 * Replaces the common `useMemo` + dispose-in-`useEffect`-cleanup pattern that
 * breaks whenever effects re-run on a live component (`<Activity>`, fast
 * refresh, Strict Mode): the cleanup disposes the native object, but `useMemo`
 * returns the same dead reference:
 *
 * ```tsx
 * // BEFORE — breaks when effects re-run
 * const property = useMemo(() => instance?.getProperty(path), [instance, path]);
 * useEffect(() => {
 *   const unsub = property?.addListener(setValue);
 *   return () => { unsub?.(); property?.dispose(); };
 * }, [property]);
 *
 * // AFTER
 * const property = useDisposableMemo(
 *   () => instance?.getProperty(path),
 *   (p) => p?.dispose(),
 *   [instance, path]
 * );
 * useEffect(() => {
 *   const unsub = property?.addListener(setValue);
 *   return () => unsub?.();  // only unsubscribe, no dispose
 * }, [property]);
 * ```
 *
 * `liveRef` holds the committed value and is cleared when that value is
 * cleaned up.
 */
export declare function useDisposableMemo<T>(factory: () => T, cleanup: (value: T) => void, deps: DependencyList, liveRef?: RefObject<T | undefined>): T;
