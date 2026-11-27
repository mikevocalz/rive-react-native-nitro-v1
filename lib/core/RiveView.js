import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from 'react';
import { NitroRiveView } from './NitroRiveViewComponent';
import { RiveErrorType } from './Errors';
import { callDispose } from './callDispose';
import { useUnmountEffect } from '../hooks/useUnmountEffect';
function resolveHybridRef(hybridRef) {
    if (hybridRef === undefined)
        return undefined;
    if (typeof hybridRef === 'function')
        return hybridRef;
    return hybridRef.f;
}
const defaultOnError = (error) => console.error(`[${RiveErrorType[error.type]}] ${error.message}`);
/**
 * RiveView is a React Native component that renders Rive graphics.
 * It provides a seamless way to display and control Rive graphics in your app.
 *
 * @example
 * ```tsx
 * <RiveView
 *   file={riveFile}
 *   artboardName="New Artboard"
 *   stateMachineName="State Machine 1"
 *   autoPlay={true}
 *   fit={Fit.Contain}
 *   style={styles.riveContainer}
 * />
 * ```
 *
 * @property {RiveFile} file - The Rive file to be displayed
 * @property {string} [artboardName] - Name of the artboard to display from the Rive file
 * @property {string} [stateMachineName] - Name of the state machine to play
 * @property {ViewModelInstance | DataBindMode | DataBindByName} [dataBind] - Data binding configuration for the state machine, defaults to DataBindMode.Auto
 * @property {boolean} [autoPlay=true] - Whether to automatically start playing the state machine
 * @property {Alignment} [alignment] - How the Rive graphic should be aligned within its container
 * @property {Fit} [fit] - How the Rive graphic should fit within its container
 * @property {number | FrameRateRange} [frameRate] - Preferred frame rate for the render loop (new runtimes only)
 * @property {boolean} [paused=false] - Suspends continuous playback, combined with pause()/play() (new runtimes only)
 * @property {Object} [style] - React Native style object for container customization
 * @property {(error: RiveError) => void} [onError] - Callback function that is called when an error occurs
 *
 * The component also exposes methods for controlling playback:
 * - play(): Starts playing the Rive graphic
 * - pause(): Pauses the Rive graphic
 */
export function RiveView(props) {
    const { onError, hybridRef: userHybridRef, ...rest } = props;
    const wrappedOnError = onError ?? defaultOnError;
    const viewRef = useRef(null);
    useUnmountEffect(() => {
        if (viewRef.current) {
            callDispose(viewRef.current);
            viewRef.current = null;
        }
    });
    const setRef = (ref) => {
        // Fabric on iOS creates a new native view when an `<Activity>` reveals
        // this component; the view it replaced is gone from the screen.
        if (viewRef.current && viewRef.current !== ref) {
            callDispose(viewRef.current);
        }
        viewRef.current = ref;
        const userCallback = resolveHybridRef(userHybridRef);
        if (userCallback !== undefined) {
            userCallback(ref);
        }
    };
    return (_jsx(NitroRiveView, { ...rest, onError: wrappedOnError, hybridRef: setRef }));
}
