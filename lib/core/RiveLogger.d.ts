export type RiveLogLevel = 'debug' | 'info' | 'warn' | 'error';
export declare namespace RiveLog {
    /**
     * Route native Rive logs through a JS handler. Until a handler is set,
     * logs go to the platform's native sink (Logcat / OSLog) only — no JSI
     * round-trip per log line.
     */
    function setHandler(handler: (level: string, tag: string, message: string) => void): void;
    /**
     * Forward native Rive logs to the JS console (errors and warnings via
     * console.warn, the rest via console.log). Opt-in.
     */
    function forwardToConsole(): void;
    /** Detach any JS handler and return to native-side logging. */
    function resetHandler(): void;
    function setLogLevel(level: RiveLogLevel): void;
}
