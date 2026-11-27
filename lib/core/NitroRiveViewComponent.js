import { RiveViewComponent, } from '../specs/RiveView.nitro';
/**
 * The raw Nitro host component for the native Rive view. Prefer
 * {@link RiveView}, which adds the default error handler and disposal.
 * Function props, including `hybridRef`, are passed as plain functions.
 */
export const NitroRiveView = RiveViewComponent;
