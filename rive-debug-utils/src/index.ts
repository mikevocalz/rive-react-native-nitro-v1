import 'react-native-nitro-modules';
import { Platform } from 'react-native';
import type { DebugUtils } from './specs/DebugUtils.nitro';

export type { DebugUtils };

// Load the runtime class from the nitrogen-generated module, not from the
// spec: the spec is a decorated `declare class` that Metro's Babel transform
// should never have to parse. The getter resolves the native class lazily, so
// requiring this module on iOS is harmless.
const nitro = require('#nitro/DebugUtils') as {
  DebugUtils: typeof DebugUtils;
};

let cached: DebugUtils | null | undefined;

/**
 * Returns the native debug helpers, or null when unavailable
 * (iOS, or an app that doesn't link rive-debug-utils).
 */
export function getDebugUtils(): DebugUtils | null {
  if (cached !== undefined) return cached;
  if (Platform.OS !== 'android') {
    cached = null;
    return cached;
  }
  try {
    cached = new nitro.DebugUtils();
  } catch {
    cached = null;
  }
  return cached;
}
