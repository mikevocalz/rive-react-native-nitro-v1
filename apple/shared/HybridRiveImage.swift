import Foundation
import NitroModules
import RiveRuntime

final class HybridRiveImage: HybridRiveImageSpec {
  let renderImage: RiveRenderImage
  let rawData: Data

  init(renderImage: RiveRenderImage, rawData: Data) throws {
    self.renderImage = renderImage
    self.rawData = rawData
    try super.init()
  }

  var byteSize: Double {
    Double(rawData.count)
  }
}
