import RiveRuntime
import NitroModules

// `@unchecked Sendable`: the main-actor task below captures it; `currentArtboard` is only
// touched on the main actor.
final class HybridViewModelArtboardProperty: HybridViewModelArtboardPropertySpec, @unchecked Sendable {
  private let instance: ViewModelInstance
  private let prop: ArtboardProperty
  @MainActor private var currentArtboard: Artboard?

  init(instance: ViewModelInstance, path: String) throws {
    self.instance = instance
    self.prop = ArtboardProperty(path: path)
    try super.init()
  }

  func set(artboard: (any HybridBindableArtboardSpec)?) throws {
    guard let hybridArtboard = artboard as? HybridBindableArtboard else {
      RCTLogWarn("[ArtboardProperty] set called with nil or incompatible artboard")
      return
    }

    Task { @MainActor in
      do {
        let newArtboard = try await hybridArtboard.file.createArtboard(hybridArtboard.artboardName)
        self.currentArtboard = newArtboard
        self.instance.setValue(of: self.prop, to: newArtboard)
      } catch {
        RCTLogError("[ArtboardProperty] Failed to set artboard '\(hybridArtboard.artboardName)': \(error)")
      }
    }
  }
}
