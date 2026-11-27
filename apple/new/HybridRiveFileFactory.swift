import RiveRuntime
import NitroModules

// `@unchecked Sendable`: the Promise closures below capture it; it has no stored state.
final class HybridRiveFileFactory: HybridRiveFileFactorySpec, @unchecked Sendable {
  var backend: String { "experimental" }

  // All files must share the same Worker so artboard handles are valid across files
  // (each Worker has its own C++ command server with its own m_artboards map)
  private static let sharedWorkerTask = Task { @MainActor in
    if !(RiveRuntime.RiveLog.logger is RiveRuntimeLogger) {
      RiveRuntime.RiveLog.logger = RiveRuntimeLogger()
    }
    return try await Worker(configuration: RiveWorkerConfig.resolveForWorker())
  }

  func fromURL(url: String, loadCdn: Bool, referencedAssets: ReferencedAssetsType?) throws
    -> any Promise<(any HybridRiveFileSpec)>
  {
    // Nitro converted this value for this call alone; nothing else references it.
    nonisolated(unsafe) let referencedAssets = referencedAssets
    return .async {
      guard let fileURL = URL(string: url) else {
        throw RuntimeError("Invalid URL: \(url)")
      }
      let data = try await HTTPDataLoader.shared.downloadData(from: fileURL)
      let worker = try await HybridRiveFileFactory.sharedWorkerTask.value
      let registeredAssets = await AssetLoader.registerAssets(referencedAssets, on: worker)
      let file = try await File(source: .data(data), worker: worker)
      return try HybridRiveFile(file: file, worker: worker, registeredAssets: registeredAssets)
    }
  }

  func fromFileURL(fileURL: String, loadCdn: Bool, referencedAssets: ReferencedAssetsType?) throws
    -> any Promise<(any HybridRiveFileSpec)>
  {
    // Nitro converted this value for this call alone; nothing else references it.
    nonisolated(unsafe) let referencedAssets = referencedAssets
    return .async {
      guard let url = URL(string: fileURL) else {
        throw RuntimeError("Invalid URL: \(fileURL)")
      }
      guard url.isFileURL else {
        throw RuntimeError("fromFileURL: URL must be a file URL: \(fileURL)")
      }
      let data = try FileDataLoader().loadData(from: url)
      let worker = try await HybridRiveFileFactory.sharedWorkerTask.value
      let registeredAssets = await AssetLoader.registerAssets(referencedAssets, on: worker)
      let file = try await File(source: .data(data), worker: worker)
      return try HybridRiveFile(file: file, worker: worker, registeredAssets: registeredAssets)
    }
  }

  func fromResource(resource: String, loadCdn: Bool, referencedAssets: ReferencedAssetsType?) throws
    -> any Promise<(any HybridRiveFileSpec)>
  {
    // Nitro converted this value for this call alone; nothing else references it.
    nonisolated(unsafe) let referencedAssets = referencedAssets
    return .async {
      guard Bundle.main.path(forResource: resource, ofType: "riv") != nil else {
        throw RuntimeError("Could not find Rive file: \(resource).riv")
      }
      let worker = try await HybridRiveFileFactory.sharedWorkerTask.value
      let registeredAssets = await AssetLoader.registerAssets(referencedAssets, on: worker)
      let file = try await File(source: .local(resource, nil), worker: worker)
      return try HybridRiveFile(file: file, worker: worker, registeredAssets: registeredAssets)
    }
  }

  func fromBytes(bytes: ArrayBuffer, loadCdn: Bool, referencedAssets: ReferencedAssetsType?)
    throws -> any Promise<(any HybridRiveFileSpec)>
  {
    let data = bytes.toData(copyIfNeeded: true)
    // Nitro converted this value for this call alone; nothing else references it.
    nonisolated(unsafe) let referencedAssets = referencedAssets
    return .async {
      let worker = try await HybridRiveFileFactory.sharedWorkerTask.value
      let registeredAssets = await AssetLoader.registerAssets(referencedAssets, on: worker)
      let file = try await File(source: .data(data), worker: worker)
      return try HybridRiveFile(file: file, worker: worker, registeredAssets: registeredAssets)
    }
  }
}
