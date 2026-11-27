import NitroModules
import RiveRuntime

// `@unchecked Sendable`: its stored property is immutable.
final class HybridViewModelArtboardProperty: HybridViewModelArtboardPropertySpec, @unchecked Sendable {
  private let property: ArtboardPropertyType

  init(property: ArtboardPropertyType) throws {
    self.property = property
    try super.init()
  }

  func set(artboard: (any HybridBindableArtboardSpec)?) throws {
    MainThread.run {
      if let hybridArtboard = artboard as? HybridBindableArtboard {
        property.setValue(hybridArtboard.bindableArtboard)
      } else {
        property.setValue(nil)
      }
    }
  }
}
