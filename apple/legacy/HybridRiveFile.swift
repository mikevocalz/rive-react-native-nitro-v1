import NitroModules
import RiveRuntime

typealias ReferencedAssetCache = [String: RiveFileAsset]

// `@unchecked Sendable`: main-thread Promise closures capture it; its state is set at load time and read on the
// main thread, and dispose() clears it after JS stops using the file, as in 0.5.20.
final class HybridRiveFile: HybridRiveFileSpec, RiveViewSource, @unchecked Sendable {
  var riveFile: RiveFile?
  var referencedAssetCache: ReferencedAssetCache?
  var assetLoader: ReferencedAssetLoader?
  var cachedFactory: RiveFactory?
  private var weakViews: [Weak<RiveReactNativeView>] = []

  public func setRiveFile(_ riveFile: RiveFile) {
    self.riveFile = riveFile
  }

  func registerView(_ view: RiveReactNativeView) {
    weakViews.append(Weak(view))
  }

  func unregisterView(_ view: RiveReactNativeView) {
    weakViews.removeAll { $0.value === view }
  }

  // Views register and refresh on the main thread, so the view list lives there.
  @MainActor
  private func refreshAfterAssetChange() {
    weakViews = weakViews.filter { $0.value != nil }

    for weakView in weakViews {
      guard let view = weakView.value else { continue }
      view.refreshAfterAssetChange()
    }
  }

  var viewModelCount: Double? {
    guard let count = riveFile?.viewModelCount else { return nil }
    return Double(count)
  }

  func viewModelByIndex(index: Double) throws -> (any HybridViewModelSpec)? {
    guard index >= 0 else { return nil }
    guard let vm = riveFile?.viewModel(at: UInt(index)) else { return nil }
    return try HybridViewModel(viewModel: vm)
  }

  func viewModelByName(name: String) throws -> (any HybridViewModelSpec)? {
    guard let vm = riveFile?.viewModelNamed(name) else { return nil }
    return try HybridViewModel(viewModel: vm)
  }

  func defaultArtboardViewModel(artboardBy: ArtboardBy?) throws -> (any HybridViewModelSpec)? {
    guard let file = riveFile else { return nil }
    let artboard: RiveArtboard?

    if let artboardBy = artboardBy {
      switch artboardBy.type {
      case .index:
        guard let index = artboardBy.index else { return nil }
        artboard = try? file.artboard(from: Int(index))
      case .name:
        guard let name = artboardBy.name else { return nil }
        artboard = try? file.artboard(fromName: name)
      default:
        artboard = nil
      }
    } else {
      artboard = try? file.artboard()
    }

    guard let artboard = artboard,
          let vm = file.defaultViewModel(for: artboard) else { return nil }
    return try HybridViewModel(viewModel: vm)
  }

  var artboardCount: Double {
    Double(riveFile?.artboardNames().count ?? 0)
  }

  var artboardNames: [String] {
    riveFile?.artboardNames() ?? []
  }

  func getBindableArtboard(name: String) throws -> any HybridBindableArtboardSpec {
    guard let bindable = try riveFile?.bindableArtboard(withName: name) else {
      throw NSError(
        domain: "RiveError",
        code: 0,
        userInfo: [NSLocalizedDescriptionKey: "Artboard '\(name)' not found"]
      )
    }
    return try HybridBindableArtboard(bindableArtboard: bindable)
  }

  // The *Async lookups run on the main thread (not Nitro's pool): they walk
  // the same RiveFile the attached views render on the main thread, and the
  // legacy runtime has no internal synchronization — off-main access is the
  // race class of issue #297. "Async" here means "doesn't block the JS
  // thread", matching HybridViewModel's create*InstanceAsync.
  func getViewModelNamesAsync() throws -> any Promise<[String]> {
    return .parallel(.main) {
      guard let file = self.riveFile else { return [] }
      let count = file.viewModelCount
      var names: [String] = []
      for i in 0..<count {
        if let vm = file.viewModel(at: UInt(i)) {
          names.append(vm.name)
        }
      }
      return names
    }
  }

  func viewModelByNameAsync(name: String, validate: Bool?) throws -> any Promise<(any HybridViewModelSpec)?> {
    return .parallel(.main) { try self.viewModelByName(name: name) }
  }

  func defaultArtboardViewModelAsync(artboardBy: ArtboardBy?) throws -> any Promise<(any HybridViewModelSpec)?> {
    return .parallel(.main) { try self.defaultArtboardViewModel(artboardBy: artboardBy) }
  }

  func getArtboardCountAsync() throws -> any Promise<Double> {
    return .parallel(.main) { self.artboardCount }
  }

  func getArtboardNamesAsync() throws -> any Promise<[String]> {
    return .parallel(.main) { self.artboardNames }
  }

  func updateReferencedAssets(referencedAssets: ReferencedAssetsType) {
    guard let assetsData = referencedAssets.data,
          let cache = referencedAssetCache,
          let loader = assetLoader,
          let _ = riveFile else {
      return
    }

    let dispatchGroup = DispatchGroup()
    var hasChanged = false

    for (key, assetData) in assetsData {
      guard let asset = cache[key] else { continue }
      if let riveFactory = cachedFactory {
        dispatchGroup.enter()
        loader.loadAsset(source: assetData, asset: asset, factory: riveFactory) {
          dispatchGroup.leave()
        }
      } else {
        RCTLogError("[RiveFile] no factory available for update")
      }
      hasChanged = true
    }

    if hasChanged {
      dispatchGroup.notify(queue: .main) { [weak self] in
        MainActor.assumeIsolated { self?.refreshAfterAssetChange() }
      }
    }
  }

  func getEnums() throws -> any Promise<[RiveEnumDefinition]> {
    return .async {
      throw NSError(
        domain: "RiveError",
        code: 1,
        userInfo: [NSLocalizedDescriptionKey: "getEnums requires the experimental iOS backend."]
      )
    }
  }

  func dispose() {
    weakViews.removeAll()
    referencedAssetCache = nil
    assetLoader = nil
    cachedFactory = nil
    riveFile = nil
  }

  deinit {
    dispose()
  }
}
