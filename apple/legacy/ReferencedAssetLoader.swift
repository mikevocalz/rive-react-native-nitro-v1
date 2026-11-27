import NitroModules
import RiveRuntime

struct FileAndCache {
  var file: RiveFile
  var cache: [String: RiveFileAsset]
}

func createAssetFileError(_ assetName: String) -> NitroRiveError {
  return NitroRiveError.fileNotFound(message: "Could not load Rive asset: \(assetName)")
}

/// Loads the assets a RiveFile references, as 0.5.20 did: bytes are fetched with Swift
/// concurrency, decoded on `decodeQueue`, and applied to the asset on the main thread.
///
/// `@unchecked Sendable`: its own state, the in-flight load count and the file it keeps
/// alive, is lock-guarded. `RiveFileAsset` and `RiveFactory` are Objective-C classes without
/// a Sendable annotation; they are handed between those threads in `RiveHandoff`.
final class ReferencedAssetLoader: @unchecked Sendable {
  private static let decodeQueue = DispatchQueue(label: "com.rive.asset-decode")
  // `retainFile()` runs on the thread loading the file, `releaseFile()` on the main thread.
  private let loads = Locked<(count: Int, file: RiveFile?)>((0, nil))

  func setFileRef(_ file: RiveFile) {
    loads.withLock { $0.file = file }
  }

  private func retainFile() {
    loads.withLock { $0.count += 1 }
  }

  private func releaseFile() {
    dispatchPrecondition(condition: .onQueue(.main))
    loads.withLock { loads in
      loads.count -= 1
      if loads.count <= 0 {
        loads.count = 0
        loads.file = nil
      }
    }
  }

  private func handleRiveError(error: Error) {
    RCTLogError("\(error)")
  }

  /// Decodes an asset on a background serial queue, then applies the result
  /// on the main thread. The `[self]` capture keeps `activeFileRef` alive
  /// until completion, preventing use-after-free on the factory.
  private func decodeAndApply<T>(
    decode: @escaping () -> T?,
    apply: @escaping (T) -> Void,
    completion: @escaping @Sendable () -> Void
  ) {
    let work = RiveHandoff((decode, apply))
    Self.decodeQueue.async { [self] in
      let (decode, apply) = work.value
      let result = RiveHandoff(decode())
      let apply_ = RiveHandoff(apply)
      DispatchQueue.main.async {
        if let value = result.value { apply_.value(value) }
        completion()
        _ = self
      }
    }
  }

  private func processAssetBytes(
    _ data: Data, asset: RiveFileAsset, factory: RiveFactory, completion: @escaping @Sendable () -> Void
  ) {
    if data.isEmpty {
      completion()
      return
    }
    switch asset {
    case let imageAsset as RiveImageAsset:
      decodeAndApply(
        decode: { factory.decodeImage(data) },
        apply: { imageAsset.renderImage($0) },
        completion: completion)
    case let fontAsset as RiveFontAsset:
      decodeAndApply(
        decode: { factory.decodeFont(data) },
        apply: { fontAsset.font($0) },
        completion: completion)
    case let audioAsset as RiveAudioAsset:
      decodeAndApply(
        decode: { factory.decodeAudio(data) },
        apply: { audioAsset.audio($0) },
        completion: completion)
    default:
      completion()
    }
  }

  private func handlePreloadedImage(
    _ image: any HybridRiveImageSpec, asset: RiveFileAsset, completion: @escaping @Sendable () -> Void
  ) {
    guard let imageAsset = asset as? RiveImageAsset,
      let hybridImage = image as? HybridRiveImage
    else {
      DispatchQueue.main.async { completion() }
      return
    }

    let handoff = RiveHandoff((imageAsset, hybridImage.renderImage))
    DispatchQueue.main.async {
      let (imageAsset, renderImage) = handoff.value
      imageAsset.renderImage(renderImage)
      completion()
    }
  }

  private func loadAssetInternal(
    source: ResolvedReferencedAsset, asset: RiveFileAsset, factory: RiveFactory,
    completion: @escaping @Sendable () -> Void
  ) {
    if let preloadedImage = source.image {
      handlePreloadedImage(preloadedImage, asset: asset, completion: completion)
      return
    }

    let dataSource: DataSource
    do {
      guard let resolved = try DataSourceResolver.resolve(from: source) else {
        completion()
        return
      }
      dataSource = resolved
    } catch {
      handleRiveError(error: error)
      completion()
      return
    }

    let target = RiveHandoff((asset, factory))
    Task {
      do {
        let data = try await dataSource.createLoader().load(from: dataSource)
        await MainActor.run {
          let (asset, factory) = target.value
          self.processAssetBytes(data, asset: asset, factory: factory, completion: completion)
        }
      } catch {
        await MainActor.run {
          self.handleRiveError(error: error)
          completion()
        }
      }
    }
  }

  func loadAsset(
    source: ResolvedReferencedAsset, asset: RiveFileAsset, factory: RiveFactory,
    completion: @escaping @Sendable () -> Void
  ) {
    loadAssetInternal(source: source, asset: asset, factory: factory, completion: completion)
  }

  func createCustomLoader(
    referencedAssets: ReferencedAssetsType?, cache: SendableRef<ReferencedAssetCache>,
    factory factoryOut: SendableRef<RiveFactory?>
  )
    -> LoadAsset?
  {
    guard let referencedAssets = referencedAssets, let referencedAssets = referencedAssets.data
    else {
      return nil
    }
    return { [weak self] (asset: RiveFileAsset, _: Data, factory: RiveFactory) -> Bool in
      let assetByUniqueName = referencedAssets[asset.uniqueName()]
      guard let assetData = assetByUniqueName ?? referencedAssets[asset.name()] else {
        return false
      }

      cache.value[asset.uniqueName()] = asset
      factoryOut.value = factory

      self?.retainFile()
      self?.loadAssetInternal(
        source: assetData, asset: asset, factory: factory,
        completion: { [weak self] in
          self?.releaseFile()
        })

      return true
    }
  }
}
