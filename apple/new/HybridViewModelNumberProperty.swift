import RiveRuntime
import NitroModules

// `@unchecked Sendable`: Promise and main-actor closures capture it; its stored properties are immutable after init; the listener map is lock-guarded.
final class HybridViewModelNumberProperty: HybridViewModelNumberPropertySpec, @unchecked Sendable {
  private let instance: ViewModelInstance
  private let prop: NumberProperty
  private let listeners = PropertyListenerStore()

  init(instance: ViewModelInstance, path: String) throws {
    self.instance = instance
    self.prop = NumberProperty(path: path)
    try super.init()
  }

  // Deprecated: Use getValueAsync (read) or set(value:) (write) instead
  var value: Double {
    get {
      DeprecationWarning.warn("NumberProperty.value", replacement: "getValueAsync")
      do {
        return try blockingAsync { try await Double(self.instance.value(of: self.prop)) }
      } catch {
        RiveLog.e("NumberProperty", "getValue failed: \(error)")
        return 0
      }
    }
    set { try? set(value: newValue) }
  }

  func set(value: Double) throws {
    let inst = instance
    let p = prop
    let v = Float(value)
    Task { @MainActor in
      inst.setValue(of: p, to: v)
    }
  }

  func setValueAsync(value: Double) throws -> any Promise<Void> {
    let inst = instance
    let p = prop
    let v = Float(value)
    return .async { @MainActor in
      inst.setValue(of: p, to: v)
    }
  }

  func getValueAsync() throws -> any Promise<Double> {
    let inst = instance
    let p = prop
    return .async {
      try await Double(inst.value(of: p))
    }
  }

  func addListener(onChanged: any Callback<(Double), Void>) throws -> any Callback<(), Void> {
    // Capture the dependencies, not self: the infinite stream loop would
    // otherwise keep this wrapper alive until listeners are removed
    // explicitly, making the deinit cancelAll() safety net unreachable.
    let inst = instance
    let p = prop
    return listeners.register(Task { @MainActor in
      // Emit current value immediately so the first subscription receives it
      let current = try? await inst.value(of: p)
      if let current, !Task.isCancelled {
        onChanged.callAndForget(Double(current))
      }
      while !Task.isCancelled {
        let stream = inst.valueStream(of: p)
        do {
          for try await val in stream {
            onChanged.callAndForget(Double(val))
          }
          break
        } catch {
          RCTLogWarn("[NumberProperty] listener stream interrupted: \(error), restarting")
          try? await Task.sleep(nanoseconds: 100_000_000)
        }
      }
    })
  }

  func removeListeners() throws { listeners.cancelAll() }
  func dispose() throws { listeners.cancelAll() }
  deinit { listeners.cancelAll() }
}
