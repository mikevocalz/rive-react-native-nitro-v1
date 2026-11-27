import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelImageProperty: HybridViewModelImagePropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  var property: ImagePropertyType!
  let helper: PropertyListenerHelper<ImagePropertyType>

  func addListener(onChanged: any Callback<(), Void>) throws -> any Callback<(), Void> {
    return helper.addListener { _ in onChanged.callAndForget() }
  }

  init(property: ImagePropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  func set(image: (any HybridRiveImageSpec)?) throws {
    MainThread.run {
      if let hybridImage = image as? HybridRiveImage {
        property.setValue(hybridImage.renderImage)
      } else {
        property.setValue(nil)
      }
    }
  }

  func setValueAsync(image: (any HybridRiveImageSpec)?) throws -> any Promise<Void> {
    try set(image: image)
    return .resolved()
  }
}
