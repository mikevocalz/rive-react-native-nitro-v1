import Foundation
import NitroModules

/// The listener tasks of one property. JS adds and removes listeners from its runtime
/// thread, and the owning property's `deinit` runs wherever the last reference drops,
/// so the task map is lock-guarded.
final class PropertyListenerStore: Sendable {
  private let tasks = Locked<[UUID: Task<Void, Never>]>([:])

  func register(_ task: Task<Void, Never>) -> any Callback<(), Void> {
    let id = UUID()
    tasks.withLock { $0[id] = task }
    return .native { [weak self] in
      self?.tasks.withLock { $0.removeValue(forKey: id) }?.cancel()
    }
  }

  func cancelAll() {
    let removed = tasks.withLock { tasks in
      defer { tasks.removeAll() }
      return Array(tasks.values)
    }
    removed.forEach { $0.cancel() }
  }
}
