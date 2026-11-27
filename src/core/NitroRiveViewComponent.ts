import type { HostComponent } from 'react-native';
import {
  RiveViewComponent,
  type RiveView as NativeRiveView,
  type RiveViewProps as NativeRiveViewProps,
} from '../specs/RiveView.nitro';
import type { RiveEvent } from './Events';

/**
 * The native Rive view handed to `hybridRef`. `onEventListener` is typed with
 * the discriminated {@link RiveEvent} union instead of the flat native event.
 */
export type RiveViewRef = Omit<NativeRiveView, 'onEventListener'> & {
  onEventListener(onEvent: (event: RiveEvent) => void): void;
};

/**
 * The raw Nitro host component for the native Rive view. Prefer
 * {@link RiveView}, which adds the default error handler and disposal.
 * Function props, including `hybridRef`, are passed as plain functions.
 */
export const NitroRiveView = RiveViewComponent as unknown as HostComponent<
  NativeRiveViewProps & { hybridRef?: (view: RiveViewRef) => void }
>;
