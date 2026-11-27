import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelListProperty: HybridViewModelListPropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  var property: ListPropertyType!
  let helper: PropertyListenerHelper<ListPropertyType>

  init(property: ListPropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  var length: Double {
    MainThread.run { Double(property.count) }
  }

  func getInstanceAt(index: Double) throws -> (any HybridViewModelInstanceSpec)? {
    MainThread.run { () -> (any HybridViewModelInstanceSpec)? in
      guard let instance = property.instance(at: Int32(index)) else { return nil }
      return try HybridViewModelInstance(viewModelInstance: instance)
    }
  }

  private func requireViewModelInstance(_ instance: any HybridViewModelInstanceSpec) throws -> RiveDataBindingViewModel.Instance {
    guard let hybridInstance = instance as? HybridViewModelInstance,
          let viewModelInstance = hybridInstance.viewModelInstance else {
      throw NSError(domain: "HybridViewModelListProperty", code: 1,
                    userInfo: [NSLocalizedDescriptionKey: "Expected HybridViewModelInstance with valid viewModelInstance"])
    }
    return viewModelInstance
  }

  func addInstance(instance: any HybridViewModelInstanceSpec) throws {
    let viewModelInstance = try requireViewModelInstance(instance)
    MainThread.run { property.append(viewModelInstance) }
  }

  func addInstanceAt(instance: any HybridViewModelInstanceSpec, index: Double) throws -> Bool {
    let viewModelInstance = try requireViewModelInstance(instance)
    return MainThread.run { property.insert(viewModelInstance, at: Int32(index)) }
  }

  func removeInstance(instance: any HybridViewModelInstanceSpec) throws {
    let viewModelInstance = try requireViewModelInstance(instance)
    MainThread.run { property.remove(viewModelInstance) }
  }

  func removeInstanceAt(index: Double) throws {
    MainThread.run { property.remove(at: Int32(index)) }
  }

  func swap(index1: Double, index2: Double) throws -> Bool {
    MainThread.run {
      let idx1 = UInt32(index1)
      let idx2 = UInt32(index2)
      guard idx1 < property.count && idx2 < property.count else {
        return false
      }
      property.swap(at: idx1, with: idx2)
      return true
    }
  }

  func getLengthAsync() throws -> any Promise<Double> {
    return .parallel(.main) { self.length }
  }

  func getInstanceAtAsync(index: Double) throws -> any Promise<(any HybridViewModelInstanceSpec)?> {
    return .parallel(.main) { try self.getInstanceAt(index: index) }
  }

  func addInstanceAsync(instance: any HybridViewModelInstanceSpec) throws -> any Promise<Void> {
    return .parallel(.main) { try self.addInstance(instance: instance) }
  }

  func addInstanceAtAsync(instance: any HybridViewModelInstanceSpec, index: Double) throws -> any Promise<Void> {
    return .parallel(.main) { let _ = try self.addInstanceAt(instance: instance, index: index) }
  }

  func removeInstanceAsync(instance: any HybridViewModelInstanceSpec) throws -> any Promise<Void> {
    return .parallel(.main) { try self.removeInstance(instance: instance) }
  }

  func removeInstanceAtAsync(index: Double) throws -> any Promise<Void> {
    return .parallel(.main) { try self.removeInstanceAt(index: index) }
  }

  func swapAsync(index1: Double, index2: Double) throws -> any Promise<Void> {
    return .parallel(.main) { let _ = try self.swap(index1: index1, index2: index2) }
  }

  func addListener(onChanged: any Callback<(), Void>) throws -> any Callback<(), Void> {
    helper.addListener({ _ in onChanged.callAndForget() })
  }
}
