import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelStringProperty: HybridViewModelStringPropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  var property: StringPropertyType!
  let helper: PropertyListenerHelper<StringPropertyType>

  init(property: StringPropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  var value: String {
    get { MainThread.run { property.value } }
    set { MainThread.run { property.value = newValue } }
  }

  func getValueAsync() throws -> any Promise<String> {
    return .parallel(.main) { self.property.value }
  }

  func set(value: String) throws {
    MainThread.run { property.value = value }
  }

  func setValueAsync(value: String) throws -> any Promise<Void> {
    // Main-thread write like every other legacy mutation — .async
    // would race the main-thread render loop.
    return .parallel(.main) { self.property.value = value }
  }
}
