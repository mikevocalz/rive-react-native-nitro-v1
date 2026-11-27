import NitroModules
import RiveRuntime

final class HybridRiveFileFactory: HybridRiveFileFactorySpec, @unchecked Sendable {
  var backend: String { "legacy" }

  /// Asynchronously creates a `HybridRiveFileSpec` by performing the following steps:
  /// 1. Executes `check()` to validate or fetch initial data.
  /// 2. Processes the result with `prepare()`.
  /// 3. If a custom asset loader is available, loads the file using `fileWithCustomAssetLoader(prepared, assetLoader)`.
  ///    Otherwise, loads the file using `file(prepared)`.
  /// 4. Handles referenced assets and caches as needed.
  /// - Parameters:
  ///   - check: Closure to validate or fetch initial data.
  ///   - prepare: Closure to process the checked result.
  ///   - fileWithCustomAssetLoader: Closure to load the file with a custom asset loader.
  ///   - file: Closure to load the file without a custom asset loader.
  ///   - referencedAssets: Optional referenced assets.
  /// - Returns: A promise resolving to a `HybridRiveFileSpec`.
  /// - Throws: Runtime errors if any step fails.
  func genericFrom<CheckResult: Sendable, Prepared: Sendable>(
    check: @escaping @Sendable () throws -> CheckResult,
    prepare: @escaping @Sendable (CheckResult) async throws -> Prepared,
    fileWithCustomAssetLoader: @escaping @Sendable (Prepared, @escaping LoadAsset) throws -> RiveFile,
    file: @escaping @Sendable (Prepared) throws -> RiveFile,
    referencedAssets: ReferencedAssetsType?
  ) throws -> any Promise<(any HybridRiveFileSpec)> {
    // Nitro converted this value for this call alone; nothing else references it.
    nonisolated(unsafe) let referencedAssets = referencedAssets
    return .async {
      do {
        let checked = try check()
        let prepared = try await prepare(checked)

        let result = try await withCheckedThrowingContinuation { continuation in
          DispatchQueue.global(qos: .userInitiated).async {
            do {

              let assetLoader = ReferencedAssetLoader()
              let referencedAssetCache = SendableRef(ReferencedAssetCache())
              let factoryCache: SendableRef<RiveFactory?> = .init(nil)
              let customLoader = assetLoader.createCustomLoader(
                referencedAssets: referencedAssets, cache: referencedAssetCache,
                factory: factoryCache
              )

              let riveFile =
                if let customLoader = customLoader {
                  try fileWithCustomAssetLoader(prepared, customLoader)
                } else {
                  try file(prepared)
                }
              if customLoader != nil {
                assetLoader.setFileRef(riveFile)
              }

              let result = (
                file: riveFile, cache: referencedAssetCache.value, factory: factoryCache.value,
                loader: customLoader != nil ? assetLoader : nil
              )
              // 0.5.20 resumed from the main queue; the awaiting task continues on its own
              // executor either way, so the result is handed over here.
              continuation.resume(returning: RiveHandoff(result))
            } catch {
              continuation.resume(throwing: error)
            }
          }
        }.value

        let hybridRiveFile = try HybridRiveFile()
        hybridRiveFile.riveFile = result.file
        hybridRiveFile.referencedAssetCache = result.cache
        if let factory = result.factory {
          hybridRiveFile.cachedFactory = factory
        }
        hybridRiveFile.assetLoader = result.loader
        return hybridRiveFile
      } catch let error as NSError {
        throw RuntimeError("Failed to download Rive file: \(error.localizedDescription)")
      } catch {
        throw RuntimeError("Unknown error occurred while downloading Rive file")
      }
    }
  }

  // MARK: Public Methods
  func fromURL(url: String, loadCdn: Bool, referencedAssets: ReferencedAssetsType?) throws
    -> any Promise<(any HybridRiveFileSpec)> {
    return try genericFrom(
      check: {
        guard let url = URL(string: url) else {
          throw RuntimeError("Invalid URL: \(url)")
        }
        return url
      },
      prepare: { url in try await HTTPDataLoader.shared.downloadData(from: url) },
      fileWithCustomAssetLoader: { (data, loader) in
        try RiveFile(data: data, loadCdn: loadCdn, customAssetLoader: loader)
      },
      file: { (data) in try RiveFile(data: data, loadCdn: loadCdn) },
      referencedAssets: referencedAssets
    )
  }

  func fromFileURL(fileURL: String, loadCdn: Bool, referencedAssets: ReferencedAssetsType?) throws
    -> any Promise<(any HybridRiveFileSpec)> {
    return try genericFrom(
      check: {
        guard let url = URL(string: fileURL) else {
          throw RuntimeError("Invalid URL: \(fileURL)")
        }
        guard url.isFileURL else {
          throw RuntimeError("fromFileURL: URL must be a file URL: \(fileURL)")
        }
        return url
      },
      prepare: { url in try FileDataLoader().loadData(from: url) },
      fileWithCustomAssetLoader: { (data, loader) in
        try RiveFile(data: data, loadCdn: loadCdn, customAssetLoader: loader)
      },
      file: { (data) in try RiveFile(data: data, loadCdn: loadCdn) },
      referencedAssets: referencedAssets
    )
  }

  func fromResource(resource: String, loadCdn: Bool, referencedAssets: ReferencedAssetsType?) throws
    -> any Promise<(any HybridRiveFileSpec)> {
    return try genericFrom(
      check: {
        guard Bundle.main.path(forResource: resource, ofType: "riv") != nil else {
          throw RuntimeError("Could not find Rive file: \(resource).riv")
        }
        return resource
      },
      prepare: { $0 },
      fileWithCustomAssetLoader: { (resource, loader) in
        try RiveFile(resource: resource, loadCdn: loadCdn, customAssetLoader: loader)
      },
      file: { (resource) in try RiveFile(resource: resource, loadCdn: loadCdn) },
      referencedAssets: referencedAssets
    )
  }

  func fromResource(resource: String, loadCdn: Bool) throws -> any Promise<(any HybridRiveFileSpec)> {
    return try fromResource(resource: resource, loadCdn: loadCdn, referencedAssets: nil)
  }

  func fromBytes(bytes: ArrayBuffer, loadCdn: Bool, referencedAssets: ReferencedAssetsType?)
    throws -> any Promise<
      (any HybridRiveFileSpec)
    > {
    let data = bytes.toData(copyIfNeeded: false)
    return try genericFrom(
      check: { data },
      prepare: { $0 },
      fileWithCustomAssetLoader: { (data, loader) in
        try RiveFile(data: data, loadCdn: loadCdn, customAssetLoader: loader)
      },
      file: { (data) in try RiveFile(data: data, loadCdn: loadCdn) },
      referencedAssets: referencedAssets
    )
  }
}
