import Foundation
import NitroModules
import RiveRuntime
import UIKit

/// Protocol for Rive property types that support listener management
protocol RivePropertyWithListeners: AnyObject, SendableMetatype {
  associatedtype ListenerValueType
  typealias ListenerType = (ListenerValueType) -> Void

  func addListener(_ callback: @escaping ListenerType) -> UUID
  func removeListener(_ id: UUID)
}

/// Protocol for Rive property types with void listeners (Trigger, Image)
protocol RivePropertyWithVoidListeners: AnyObject {
  func addListener(_ callback: @escaping () -> Void) -> UUID
  func removeListener(_ id: UUID)
}

typealias BooleanPropertyType = RiveDataBindingViewModel.Instance.BooleanProperty
typealias NumberPropertyType = RiveDataBindingViewModel.Instance.NumberProperty
typealias StringPropertyType = RiveDataBindingViewModel.Instance.StringProperty
typealias EnumPropertyType = RiveDataBindingViewModel.Instance.EnumProperty
typealias ColorPropertyType = RiveDataBindingViewModel.Instance.ColorProperty
typealias TriggerPropertyType = RiveDataBindingViewModel.Instance.TriggerProperty
typealias ImagePropertyType = RiveDataBindingViewModel.Instance.ImageProperty
typealias ListPropertyType = RiveDataBindingViewModel.Instance.ListProperty
typealias ArtboardPropertyType = RiveDataBindingViewModel.Instance.ArtboardProperty

// Make all Rive property types conform to the protocol
extension BooleanPropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = Bool  // Native: Bool → Bool (no conversion)
}
extension NumberPropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = Float  // Native: Float → Double (needs conversion)
}
extension StringPropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = String  // Native: String → String (no conversion)
}
extension EnumPropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = String  // Native: String → String (no conversion)
}
extension ColorPropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = UIColor  // Native: UIColor → Double (needs conversion)
}
extension TriggerPropertyType: RivePropertyWithListeners {
  func addListener(_ callback: @escaping ListenerType) -> UUID {
    addListener { callback(()) }
  }

  typealias ListenerValueType = Void
}

extension ImagePropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = Void

  func addListener(_ callback: @escaping ListenerType) -> UUID {
    addListener { callback(()) }
  }
}

extension ListPropertyType: RivePropertyWithListeners {
  typealias ListenerValueType = Void

  func addListener(_ callback: @escaping ListenerType) -> UUID {
    addListener { callback(()) }
  }
}

/// Helper class for managing ViewModel property listeners
///
/// `@unchecked Sendable`: the removal callback it hands to JS captures it. `property` is set
/// once and only used inside `MainThread.run`, and `listenerIds` is lock-guarded, because JS
/// can add and remove listeners from more than one runtime thread.
final class PropertyListenerHelper<PropertyType: RivePropertyWithListeners>: @unchecked Sendable {
  private let listenerIds = Locked<[UUID]>([])
  private weak var property: PropertyType?

  init(property: PropertyType) {
    self.property = property
  }

  /// Adds a listener to the property and returns a removal function for cleanup
  func addListener(_ callback: @escaping (PropertyType.ListenerValueType) -> Void) -> any Callback<(), Void> {
    guard let property = property else {
      return .native {}
    }
    let id = MainThread.run { property.addListener(callback) }
    listenerIds.withLock { $0.append(id) }
    return .native { [weak self] in
      guard let self else { return }
      MainThread.run { self.property?.removeListener(id) }
      self.listenerIds.withLock { $0.removeAll { $0 == id } }
    }
  }

  func removeListeners() throws {
    guard let property = property else { return }
    let ids = listenerIds.withLock { ids in
      defer { ids.removeAll() }
      return ids
    }
    MainThread.run {
      for id in ids {
        property.removeListener(id)
      }
    }
  }

  func dispose() throws {
    try? removeListeners()
  }
}

/// Protocol for properties that have typed values (Bool, String, Double, etc.)
/// Provides a default addListener implementation
protocol ValuedPropertyProtocol<ValueType> {
  associatedtype PropertyType: RivePropertyWithListeners
  associatedtype ValueType

  var property: PropertyType! { get }
  var helper: PropertyListenerHelper<PropertyType> { get }

  func addListener(onChanged: any Callback<(ValueType), Void>) throws -> any Callback<(), Void>
  func removeListeners() throws
  func dispose() throws
}

/// Default implementations for lifecycle methods (always available)
extension ValuedPropertyProtocol {
  func removeListeners() throws {
    try helper.removeListeners()
  }

  func dispose() throws {
    try helper.dispose()
  }
}

/// Automatic addListener() ONLY when ListenerValueType == ValueType (no conversion needed)
extension ValuedPropertyProtocol where PropertyType.ListenerValueType == ValueType {
  func addListener(onChanged: any Callback<(ValueType), Void>) throws -> any Callback<(), Void> {
    return helper.addListener { value in onChanged.callAndForget(value) }
  }
}
