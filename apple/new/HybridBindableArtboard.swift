import RiveRuntime
import NitroModules

// `@unchecked Sendable`: Promise and main-actor closures capture it; its stored properties are immutable after init.
final class HybridBindableArtboard: HybridBindableArtboardSpec, @unchecked Sendable {
  private let name: String
  let file: File

  init(name: String, file: File) throws {
    self.name = name
    self.file = file
    try super.init()
  }

  var artboardName: String { name }

  func dispose() {
    // Cleanup handled by ARC
  }
}
