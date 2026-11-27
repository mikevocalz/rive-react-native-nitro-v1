import NitroModules
import RiveRuntime

// `@unchecked Sendable`: `bindableArtboard` is read on the main thread and cleared by dispose(), as in 0.5.20.
final class HybridBindableArtboard: HybridBindableArtboardSpec, @unchecked Sendable {
  internal var bindableArtboard: RiveBindableArtboard?

  init(bindableArtboard: RiveBindableArtboard) throws {
    self.bindableArtboard = bindableArtboard
    try super.init()
  }

  var artboardName: String {
    guard let artboard = bindableArtboard else {
      RCTLogError("[BindableArtboard] has been disposed")
      return ""
    }
    return artboard.name
  }

  func dispose() {
    bindableArtboard = nil
  }
}
