import { RiveLogger as RiveLoggerSpec } from '../specs/RiveLogger.nitro';
const _logger = new RiveLoggerSpec();
function consoleHandler(level, tag, message) {
    const prefix = `[Rive/${tag}]`;
    if (level === 'error') {
        // console.error would raise a dev RedBox for conditions apps usually
        // can't act on (render-loop hiccups etc.) — errors that matter reach the
        // app via onError / rejected promises.
        console.warn(prefix, message);
    }
    else if (level === 'warn') {
        console.warn(prefix, message);
    }
    else {
        console.log(prefix, message);
    }
}
export var RiveLog;
(function (RiveLog) {
    /**
     * Route native Rive logs through a JS handler. Until a handler is set,
     * logs go to the platform's native sink (Logcat / OSLog) only — no JSI
     * round-trip per log line.
     */
    function setHandler(handler) {
        _logger.setHandler(handler);
    }
    RiveLog.setHandler = setHandler;
    /**
     * Forward native Rive logs to the JS console (errors and warnings via
     * console.warn, the rest via console.log). Opt-in.
     */
    function forwardToConsole() {
        _logger.setHandler(consoleHandler);
    }
    RiveLog.forwardToConsole = forwardToConsole;
    /** Detach any JS handler and return to native-side logging. */
    function resetHandler() {
        _logger.resetHandler();
    }
    RiveLog.resetHandler = resetHandler;
    function setLogLevel(level) {
        _logger.setLogLevel(level);
    }
    RiveLog.setLogLevel = setLogLevel;
})(RiveLog || (RiveLog = {}));
