import { type DependencyList } from 'react';
/**
 * Like `useEffect` for work that owns a native resource: the returned teardown
 * runs when deps change or on a real unmount, and an `<Activity>` hide and
 * reveal keeps the run, so the resource and any values set on it survive.
 */
export declare function useRetainedEffect(effect: () => (() => void) | void, deps: DependencyList): void;
