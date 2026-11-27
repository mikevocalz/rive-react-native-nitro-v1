import RiveRuntime
import NitroModules

// `@unchecked Sendable`: Promise and main-actor closures capture it; its stored properties are immutable after init; the listener map is lock-guarded.
final class HybridViewModelColorProperty: HybridViewModelColorPropertySpec, @unchecked Sendable {
  private let instance: ViewModelInstance
  private let prop: ColorProperty
  private let listeners = PropertyListenerStore()

  init(instance: ViewModelInstance, path: String) throws {
    self.instance = instance
    self.prop = ColorProperty(path: path)
    try super.init()
  }

  private func fetchColorValue() async throws -> Double {
    let color = try await instance.value(of: prop)
    return Double(color.argbValue)
  }

  // Deprecated: Use getValueAsync (read) or set(value:) (write) instead
  var value: Double {
    get {
      DeprecationWarning.warn("ColorProperty.value", replacement: "getValueAsync")
      do {
        return try blockingAsync { try await self.fetchColorValue() }
      } catch {
        RiveLog.e("ColorProperty", "getValue failed: \(error)")
        return 0
      }
    }
    set { try? set(value: newValue) }
  }

  func set(value: Double) throws {
    let color = Color(UInt32(truncatingIfNeeded: Int64(value)))
    let inst = instance
    let p = prop
    Task { @MainActor in
      inst.setValue(of: p, to: color)
    }
  }

  func setValueAsync(value: Double) throws -> any Promise<Void> {
    let color = Color(UInt32(truncatingIfNeeded: Int64(value)))
    let inst = instance
    let p = prop
    return .async { @MainActor in
      inst.setValue(of: p, to: color)
    }
  }

  func getValueAsync() throws -> any Promise<Double> {
    return .async { try await self.fetchColorValue() }
  }

  func addListener(onChanged: any Callback<(Double), Void>) throws -> any Callback<(), Void> {
    // Capture the dependencies, not self: the infinite stream loop would
    // otherwise keep this wrapper alive until listeners are removed
    // explicitly, making the deinit cancelAll() safety net unreachable.
    let inst = instance
    let p = prop
    return listeners.register(Task { @MainActor in
      let current = try? await inst.value(of: p)
      if let current, !Task.isCancelled {
        onChanged.callAndForget(Double(current.argbValue))
      }
      while !Task.isCancelled {
        let stream = inst.valueStream(of: p)
        do {
          for try await color in stream {
            onChanged.callAndForget(Double(color.argbValue))
          }
          break
        } catch {
          RCTLogWarn("[ColorProperty] listener stream interrupted: \(error), restarting")
          try? await Task.sleep(nanoseconds: 100_000_000)
        }
      }
    })
  }

  func removeListeners() throws { listeners.cancelAll() }
  func dispose() throws { listeners.cancelAll() }
  deinit { listeners.cancelAll() }
}
