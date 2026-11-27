enum DeprecationWarning {
    private static let warned = Locked(Set<String>())

    static func warn(_ method: String, replacement: String) {
        guard warned.withLock({ $0.insert(method).inserted }) else { return }
        RiveLog.w("Deprecation",
            "'\(method)' is deprecated and blocks the JS thread. Use '\(replacement)' instead.")
    }
}
