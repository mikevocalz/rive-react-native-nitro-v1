import NitroModules

/// Where a referenced asset's bytes come from, copied out of `ResolvedReferencedAsset`.
///
/// `ResolvedReferencedAsset` is not `Sendable`, because it can carry a preloaded
/// `HybridRiveImage`. This backend loads every asset from its source and never reads that
/// image, so the asset loaders take this copy of the fields they use instead.
struct ReferencedAssetSource: Sendable {
  let sourceUrl: String?
  let sourceAsset: String?
  let sourceAssetId: String?
  let path: String?
  let type: RiveAssetType?

  init(_ asset: ResolvedReferencedAsset) {
    sourceUrl = asset.sourceUrl
    sourceAsset = asset.sourceAsset
    sourceAssetId = asset.sourceAssetId
    path = asset.path
    type = asset.type
  }

  /// The asset without its preloaded image, for `DataSourceResolver`.
  var resolvedAsset: ResolvedReferencedAsset {
    return ResolvedReferencedAsset(
      sourceUrl: sourceUrl, sourceAsset: sourceAsset, sourceAssetId: sourceAssetId, path: path,
      image: nil, type: type)
  }
}
