import Foundation

/// A value guarded by a lock, for process-wide state that more than one thread reads and
/// writes: JS runtimes set it, and the main thread or the Rive render thread reads it.
///
/// `@unchecked Sendable`: every access to `value` goes through `lock`.
final class Locked<Value>: @unchecked Sendable {
  private let lock = NSLock()
  private var value: Value

  init(_ value: Value) {
    self.value = value
  }

  func withLock<R>(_ body: (inout Value) throws -> R) rethrows -> R {
    lock.lock()
    defer { lock.unlock() }
    return try body(&value)
  }

  func get() -> Value {
    return withLock { $0 }
  }

  func set(_ newValue: Value) {
    withLock { $0 = newValue }
  }
}
