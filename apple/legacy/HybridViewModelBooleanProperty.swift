import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelBooleanProperty: HybridViewModelBooleanPropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  var property: BooleanPropertyType!
  let helper: PropertyListenerHelper<BooleanPropertyType>

  init(property: BooleanPropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  var value: Bool {
    get { MainThread.run { property.value } }
    set { MainThread.run { property.value = newValue } }
  }

  func getValueAsync() throws -> any Promise<Bool> {
    return .parallel(.main) { self.property.value }
  }

  func set(value: Bool) throws {
    MainThread.run { property.value = value }
  }

  func setValueAsync(value: Bool) throws -> any Promise<Void> {
    // Main-thread write like every other legacy mutation — .async
    // would race the main-thread render loop.
    return .parallel(.main) { self.property.value = value }
  }
}
