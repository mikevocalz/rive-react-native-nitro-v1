import NitroModules

enum RiveLogLevel: Int, Comparable {
    case debug = 0
    case info = 1
    case warn = 2
    case error = 3

    static func < (lhs: RiveLogLevel, rhs: RiveLogLevel) -> Bool {
        lhs.rawValue < rhs.rawValue
    }

    init?(string: String) {
        switch string {
        case "debug": self = .debug
        case "info": self = .info
        case "warn": self = .warn
        case "error": self = .error
        default: return nil
        }
    }
}

enum RiveLog {
    typealias Handler = any Callback<(String, String, String), Void>

    // Set from JS, read by whichever thread logs (JS, main, the Rive worker).
    private static let state = Locked<(handler: Handler?, minLevel: RiveLogLevel)>((nil, .warn))

    static var handler: Handler? {
        get { state.get().handler }
        set { state.withLock { $0.handler = newValue } }
    }

    static var minLevel: RiveLogLevel {
        get { state.get().minLevel }
        set { state.withLock { $0.minLevel = newValue } }
    }

    static func e(_ tag: String, _ message: String) {
        guard .error >= minLevel else { return }
        if let handler = handler {
            handler.callAndForget("error", tag, message)
        } else {
            RCTLogError("[\(tag)] \(message)")
        }
    }

    static func w(_ tag: String, _ message: String) {
        guard .warn >= minLevel else { return }
        if let handler = handler {
            handler.callAndForget("warn", tag, message)
        } else {
            RCTLogWarn("[\(tag)] \(message)")
        }
    }

    static func i(_ tag: String, _ message: String) {
        guard .info >= minLevel else { return }
        if let handler = handler {
            handler.callAndForget("info", tag, message)
        } else {
            RCTLogInfo("[\(tag)] \(message)")
        }
    }

    static func d(_ tag: String, _ message: String) {
        guard .debug >= minLevel else { return }
        if let handler = handler {
            handler.callAndForget("debug", tag, message)
        } else {
            RCTLog("[\(tag)] \(message)")
        }
    }
}
