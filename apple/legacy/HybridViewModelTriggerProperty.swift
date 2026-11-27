import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelTriggerProperty: HybridViewModelTriggerPropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  internal var property: TriggerPropertyType!
  let helper: PropertyListenerHelper<TriggerPropertyType>

  init(property: TriggerPropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  func trigger() {
    MainThread.run { property.trigger() }
  }

  func addListener(onChanged: any Callback<(), Void>) throws -> any Callback<(), Void> {
    return helper.addListener { _ in onChanged.callAndForget() }
  }
}
