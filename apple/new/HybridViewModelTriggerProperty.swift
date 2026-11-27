import RiveRuntime
import NitroModules

// `@unchecked Sendable`: Promise and main-actor closures capture it; its stored properties are immutable after init; the listener map is lock-guarded.
final class HybridViewModelTriggerProperty: HybridViewModelTriggerPropertySpec, @unchecked Sendable {
  private let instance: ViewModelInstance
  private let prop: TriggerProperty
  private let listeners = PropertyListenerStore()

  init(instance: ViewModelInstance, path: String) throws {
    self.instance = instance
    self.prop = TriggerProperty(path: path)
    try super.init()
  }

  func trigger() {
    let inst = instance
    let p = prop
    Task { @MainActor in
      inst.fire(trigger: p)
    }
  }

  func addListener(onChanged: any Callback<(), Void>) throws -> any Callback<(), Void> {
    // Capture the dependencies, not self: the infinite stream loop would
    // otherwise keep this wrapper alive until listeners are removed
    // explicitly, making the deinit cancelAll() safety net unreachable.
    let inst = instance
    let p = prop
    return listeners.register(Task { @MainActor in
      // Like 0.5.20, a stream that ends or throws ends the listener.
      do {
        for try await _ in inst.stream(of: p) {
          onChanged.callAndForget()
        }
      } catch {}
    })
  }

  func removeListeners() throws {
    listeners.cancelAll()
  }

  func dispose() throws {
    try removeListeners()
  }

  deinit {
    listeners.cancelAll()
  }
}
