import { type ComponentProps } from 'react';
import { NitroRiveView, type RiveViewRef } from './NitroRiveViewComponent';
import { type RiveError } from './Errors';
import type { RiveFileSource, RiveFileSchema, SchemaOf, TypedRiveFile } from './TypedRiveFile';
type NitroRiveViewProps = ComponentProps<typeof NitroRiveView>;
export interface RiveViewProps<T extends RiveFileSchema | RiveFileSource = RiveFileSchema, A extends SchemaOf<T>['artboards'] = SchemaOf<T>['defaultArtboard']> extends Omit<NitroRiveViewProps, 'onError' | 'file' | 'artboardName' | 'stateMachineName' | 'hybridRef'> {
    onError?: (error: RiveError) => void;
    /**
     * Receives the native view, whose methods (`play()`, `pause()`, ...) can be
     * called directly. Accepts a plain function, or the `{ f: fn }` wrapper
     * Nitro 0.x required, so code written for 0.5.20 keeps working.
     */
    hybridRef?: HybridRefProp;
    file: TypedRiveFile<T>;
    /** Name of the artboard to display. When using a generated schema, only valid artboard names are accepted. */
    artboardName?: A;
    /**
     * Name of the state machine to play.
     * Constrained to the selected artboard's state machines, or the default artboard's if none is specified.
     */
    stateMachineName?: SchemaOf<T>['stateMachines'][A];
}
type HybridRefCallback = (ref: RiveViewRef) => void;
type HybridRefProp = HybridRefCallback | {
    f: HybridRefCallback;
};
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
export declare function RiveView<T extends RiveFileSchema | RiveFileSource = RiveFileSchema, A extends SchemaOf<T>['artboards'] = SchemaOf<T>['defaultArtboard']>(props: RiveViewProps<T, A>): import("react").JSX.Element;
export {};
