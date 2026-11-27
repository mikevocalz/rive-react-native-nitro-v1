import NitroModules

final class HybridRiveLogger: HybridRiveLoggerSpec {
    func setHandler(handler: any Callback<(String, String, String), Void>) throws {
        RiveLog.handler = handler
    }

    func resetHandler() throws {
        RiveLog.handler = nil
    }

    func setLogLevel(level: String) throws {
        guard let parsed = RiveLogLevel(string: level) else {
            throw RuntimeError("Invalid log level '\(level)'. Use: debug, info, warn, error")
        }
        RiveLog.minLevel = parsed
    }
}
