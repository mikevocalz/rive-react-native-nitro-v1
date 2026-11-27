import Foundation
import RiveRuntime

/// Process-wide options for the shared render worker. They only take effect if
/// set before the worker is created (i.e. before the first Rive file is
/// loaded); later calls are logged and ignored.
enum RiveWorkerConfig {
  private static let tag = "RiveWorkerConfig"
  private static let state = Locked<(requestedGPUCanvas: Bool, resolvedGPUCanvas: Bool?)>((false, nil))

  static func setGPUCanvasEnabled(_ enabled: Bool) {
    let resolved = state.withLock { state -> Bool? in
      if let resolved = state.resolvedGPUCanvas { return resolved }
      state.requestedGPUCanvas = enabled
      return nil
    }
    if let resolved {
      RiveLog.w(
        tag,
        "setGPUCanvasEnabled(\(enabled)) ignored: the shared render worker already exists "
          + "(GPU Canvas \(resolved ? "enabled" : "disabled")). Call it before loading any Rive files.")
    }
  }

  static var isGPUCanvasEnabled: Bool {
    state.withLock { $0.resolvedGPUCanvas ?? $0.requestedGPUCanvas }
  }

  static func resolveForWorker() -> Worker.Configuration {
    let enabled = state.withLock { state -> Bool in
      let enabled = state.resolvedGPUCanvas ?? state.requestedGPUCanvas
      state.resolvedGPUCanvas = enabled
      return enabled
    }
    return .init(enableGPUCanvas: enabled)
  }
}
