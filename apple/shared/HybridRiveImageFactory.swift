import NitroModules
import RiveRuntime

final class HybridRiveImageFactory: HybridRiveImageFactorySpec {
  private func loadFromDataSource(_ source: DataSource) -> any Promise<(any HybridRiveImageSpec)> {
    return .async {
      let data = try await source.createLoader().load(from: source)
      guard let renderImage = RiveRenderImage(data: data) else {
        throw RuntimeError("Failed to decode image")
      }
      return try HybridRiveImage(renderImage: renderImage, rawData: data)
    }
  }

  func loadFromURLAsync(url: String) throws -> any Promise<(any HybridRiveImageSpec)> {
    return loadFromDataSource(try .fromURL(string: url))
  }

  func loadFromResourceAsync(resource: String) throws -> any Promise<(any HybridRiveImageSpec)> {
    return loadFromDataSource(.bundle(nameWithExtension: resource))
  }

  func loadFromBytesAsync(bytes: ArrayBuffer) throws -> any Promise<(any HybridRiveImageSpec)> {
    return loadFromDataSource(.bytes(from: bytes))
  }
}
