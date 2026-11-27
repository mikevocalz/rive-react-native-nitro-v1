import NitroModules
import UIKit

final class HybridFallbackFont: HybridFallbackFontSpec {
  let font: UIFont

  init(font: UIFont) throws {
    self.font = font
    try super.init()
  }
}
