import NitroModules
import RiveRuntime

// `@unchecked Sendable`: main-thread Promise closures capture it; `property` is set at init
// and only touched on the main thread.
final class HybridViewModelColorProperty: HybridViewModelColorPropertySpec, ValuedPropertyProtocol, @unchecked Sendable {
  var property: ColorPropertyType!
  let helper: PropertyListenerHelper<ColorPropertyType>
  
  init(property: ColorPropertyType) throws {
    self.property = property
    self.helper = PropertyListenerHelper(property: property)
    try super.init()
  }

  var value: Double {
    get { MainThread.run { property.value.toHexDouble() } }
    set { MainThread.run { property.value = UIColor(argb: Int(newValue)) } }
  }

  func getValueAsync() throws -> any Promise<Double> {
    return .parallel(.main) { self.property.value.toHexDouble() }
  }

  func set(value: Double) throws {
    MainThread.run { property.value = UIColor(argb: Int(value)) }
  }

  func setValueAsync(value: Double) throws -> any Promise<Void> {
    let color = UIColor(argb: Int(value))
    // Main-thread write like every other legacy mutation — .async
    // would race the main-thread render loop.
    return .parallel(.main) { self.property.value = color }
  }

  func addListener(onChanged: any Callback<(Double), Void>) throws -> any Callback<(), Void> {
    return helper.addListener { (color: UIColor) in
      onChanged.callAndForget(color.toHexDouble())
    }
  }
}

extension UIColor {
  convenience init(argb: Int) {
    let alpha = CGFloat((argb >> 24) & 0xFF) / 255.0
    let red   = CGFloat((argb >> 16) & 0xFF) / 255.0
    let green = CGFloat((argb >> 8) & 0xFF) / 255.0
    let blue  = CGFloat(argb & 0xFF) / 255.0
    
    self.init(red: red, green: green, blue: blue, alpha: alpha)
  }
  
  func toHexDouble() -> Double {
    var red: CGFloat = 0
    var green: CGFloat = 0
    var blue: CGFloat = 0
    var alpha: CGFloat = 0
    
    self.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
    
    let r = UInt32(red * 255)
    let g = UInt32(green * 255)
    let b = UInt32(blue * 255)
    let a = UInt32(alpha * 255)
    
    return Double((a << 24) | (r << 16) | (g << 8) | b)
  }
}
