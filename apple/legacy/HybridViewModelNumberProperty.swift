import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelNumberProperty: HybridViewModelNumberPropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  var property: NumberPropertyType!
  let helper: PropertyListenerHelper<NumberPropertyType>

  init(property: NumberPropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  var value: Double {
    get { MainThread.run { Double(property.value) } }
    set { MainThread.run { property.value = Float(newValue) } }
  }

  func getValueAsync() throws -> any Promise<Double> {
    return .parallel(.main) { Double(self.property.value) }
  }

  func set(value: Double) throws {
    MainThread.run { property.value = Float(value) }
  }

  func setValueAsync(value: Double) throws -> any Promise<Void> {
    let v = Float(value)
    // Main-thread write like every other legacy mutation — .async
    // would race the main-thread render loop.
    return .parallel(.main) { self.property.value = v }
  }

  func addListener(onChanged: any Callback<(Double), Void>) throws -> any Callback<(), Void> {
    return helper.addListener({ floatValue in onChanged.callAndForget(Double(floatValue)) })
  }
}
