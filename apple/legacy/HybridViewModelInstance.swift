import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; its stored property is immutable.
final class HybridViewModelInstance: HybridViewModelInstanceSpec, @unchecked Sendable {
  let viewModelInstance: RiveDataBindingViewModel.Instance?

  init(viewModelInstance: RiveDataBindingViewModel.Instance) throws {
    self.viewModelInstance = viewModelInstance
    try super.init()
  }

  var instanceName: String { MainThread.run { viewModelInstance?.name ?? "" } }

  func getPropertiesAsync() throws -> any Promise<[ViewModelPropertyInfo]> {
    throw RuntimeError("getPropertiesAsync is not supported on the legacy backend")
  }

  func numberProperty(path: String) throws -> (any HybridViewModelNumberPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelNumberPropertySpec)? in
      guard let property = viewModelInstance?.numberProperty(fromPath: path) else { return nil }
      return try HybridViewModelNumberProperty(property: property)
    }
  }

  func stringProperty(path: String) throws -> (any HybridViewModelStringPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelStringPropertySpec)? in
      guard let property = viewModelInstance?.stringProperty(fromPath: path) else { return nil }
      return try HybridViewModelStringProperty(property: property)
    }
  }

  func booleanProperty(path: String) throws -> (any HybridViewModelBooleanPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelBooleanPropertySpec)? in
      guard let property = viewModelInstance?.booleanProperty(fromPath: path) else { return nil }
      return try HybridViewModelBooleanProperty(property: property)
    }
  }

  func colorProperty(path: String) throws -> (any HybridViewModelColorPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelColorPropertySpec)? in
      guard let property = viewModelInstance?.colorProperty(fromPath: path) else { return nil }
      return try HybridViewModelColorProperty(property: property)
    }
  }

  func enumProperty(path: String) throws -> (any HybridViewModelEnumPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelEnumPropertySpec)? in
      guard let property = viewModelInstance?.enumProperty(fromPath: path) else { return nil }
      return try HybridViewModelEnumProperty(property: property)
    }
  }

  func triggerProperty(path: String) throws -> (any HybridViewModelTriggerPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelTriggerPropertySpec)? in
      guard let property = viewModelInstance?.triggerProperty(fromPath: path) else { return nil }
      return try HybridViewModelTriggerProperty(property: property)
    }
  }

  func imageProperty(path: String) throws -> (any HybridViewModelImagePropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelImagePropertySpec)? in
      guard let property = viewModelInstance?.imageProperty(fromPath: path) else { return nil }
      return try HybridViewModelImageProperty(property: property)
    }
  }

  func listProperty(path: String) throws -> (any HybridViewModelListPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelListPropertySpec)? in
      guard let property = viewModelInstance?.listProperty(fromPath: path) else { return nil }
      return try HybridViewModelListProperty(property: property)
    }
  }

  func artboardProperty(path: String) throws -> (any HybridViewModelArtboardPropertySpec)? {
    try MainThread.run { () -> (any HybridViewModelArtboardPropertySpec)? in
      guard let property = viewModelInstance?.artboardProperty(fromPath: path) else { return nil }
      return try HybridViewModelArtboardProperty(property: property)
    }
  }

  func viewModel(path: String) throws -> (any HybridViewModelInstanceSpec)? {
    try MainThread.run { () -> (any HybridViewModelInstanceSpec)? in
      guard let instance = viewModelInstance?.viewModelInstanceProperty(fromPath: path) else { return nil }
      return try HybridViewModelInstance(viewModelInstance: instance)
    }
  }

  func replaceViewModel(path: String, instance: any HybridViewModelInstanceSpec) throws {
    guard let hybridInstance = instance as? HybridViewModelInstance,
          let nativeInstance = hybridInstance.viewModelInstance else {
      throw RuntimeError("Invalid ViewModelInstance provided to replaceViewModel")
    }
    let success = MainThread.run {
      viewModelInstance?.setViewModelInstanceProperty(fromPath: path, to: nativeInstance) ?? false
    }
    if !success {
      throw RuntimeError("Failed to replace ViewModel at path: \(path)")
    }
  }

  func viewModelAsync(path: String) throws -> any Promise<(any HybridViewModelInstanceSpec)?> {
    return .parallel(.main) { try self.viewModel(path: path) }
  }
}
