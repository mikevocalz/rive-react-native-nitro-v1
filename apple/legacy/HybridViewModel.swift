import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; its stored property is immutable.
final class HybridViewModel: HybridViewModelSpec, @unchecked Sendable {
  let viewModel: RiveDataBindingViewModel?

  init(viewModel: RiveDataBindingViewModel) throws {
    self.viewModel = viewModel
    try super.init()
  }

  var propertyCount: Double { MainThread.run { Double(viewModel?.propertyCount ?? 0) } }

  var instanceCount: Double { MainThread.run { Double(viewModel?.instanceCount ?? 0) } }

  var modelName: String { MainThread.run { viewModel?.name ?? "" } }

  func getPropertiesAsync() throws -> any Promise<[ViewModelPropertyInfo]> {
    throw RuntimeError("getPropertiesAsync is not supported on the legacy backend")
  }

  func createInstanceByIndex(index: Double) throws -> (any HybridViewModelInstanceSpec)? {
    try MainThread.run { () -> (any HybridViewModelInstanceSpec)? in
      guard index >= 0 else { return nil }
      guard let viewModel = viewModel,
            let vmi = viewModel.createInstance(fromIndex: UInt(index)) else { return nil }
      return try HybridViewModelInstance(viewModelInstance: vmi)
    }
  }

  func createInstanceByName(name: String) throws -> (any HybridViewModelInstanceSpec)? {
    try MainThread.run { () -> (any HybridViewModelInstanceSpec)? in
      guard let viewModel = viewModel,
            let vmi = viewModel.createInstance(fromName: name) else { return nil }
      return try HybridViewModelInstance(viewModelInstance: vmi)
    }
  }

  func createDefaultInstance() throws -> (any HybridViewModelInstanceSpec)? {
    try MainThread.run { () -> (any HybridViewModelInstanceSpec)? in
      guard let viewModel = viewModel,
            let vmi = viewModel.createDefaultInstance() else {
        return nil
      }
      return try HybridViewModelInstance(viewModelInstance: vmi)
    }
  }

  func createInstance() throws -> (any HybridViewModelInstanceSpec)? {
    try MainThread.run { () -> (any HybridViewModelInstanceSpec)? in
      guard let viewModel = viewModel,
            let vmi = viewModel.createInstance() else { return nil }
      return try HybridViewModelInstance(viewModelInstance: vmi)
    }
  }

  func getPropertyCountAsync() throws -> any Promise<Double> {
    return .parallel(.main) { self.propertyCount }
  }

  func getInstanceCountAsync() throws -> any Promise<Double> {
    return .parallel(.main) { self.instanceCount }
  }

  func createInstanceByNameAsync(name: String) throws -> any Promise<(any HybridViewModelInstanceSpec)?> {
    return .parallel(.main) { try self.createInstanceByName(name: name) }
  }

  func createDefaultInstanceAsync() throws -> any Promise<(any HybridViewModelInstanceSpec)?> {
    return .parallel(.main) { try self.createDefaultInstance() }
  }

  func createBlankInstanceAsync() throws -> any Promise<(any HybridViewModelInstanceSpec)?> {
    return .parallel(.main) { try self.createInstance() }
  }
}
