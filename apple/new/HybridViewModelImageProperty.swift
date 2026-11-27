import Foundation
import RiveRuntime
import NitroModules

// `@unchecked Sendable`: its stored properties are set at init and never mutated.
final class HybridViewModelImageProperty: HybridViewModelImagePropertySpec, @unchecked Sendable {
  private typealias Write = @MainActor @Sendable () async -> Void

  // Every image write runs to completion in call order, so a clear cannot overtake a pending decode.
  private static let writes: AsyncStream<Write>.Continuation = {
    let (stream, continuation) = AsyncStream.makeStream(of: Write.self)
    Task { @MainActor in
      for await write in stream { await write() }
    }
    return continuation
  }()

  private let instance: ViewModelInstance?
  private let prop: ImageProperty?
  private let worker: Worker?
  init(instance: ViewModelInstance, path: String, worker: Worker) throws {
    self.instance = instance
    self.prop = ImageProperty(path: path)
    self.worker = worker
    try super.init()
  }

  override init() throws {
    self.instance = nil
    self.prop = nil
    self.worker = nil
    try super.init()
  }

  func set(image: (any HybridRiveImageSpec)?) throws {
    try setValueAsync(image: image).addOnRejectedListener { error in
      RCTLogError("HybridViewModelImageProperty: Failed to decode/set image: \(error)")
    }
  }

  func setValueAsync(image: (any HybridRiveImageSpec)?) throws -> any Promise<Void> {
    guard let instance = instance, let prop = prop, let worker = worker else {
      throw RuntimeError("ImageProperty not properly initialized")
    }
    var data: Data?
    if let image = image {
      guard let hybridImage = image as? HybridRiveImage else {
        throw RuntimeError("Invalid image type - expected HybridRiveImage")
      }
      data = hybridImage.rawData
    }

    // The write completes from the serial main-actor queue above, after any write queued
    // before it, so the Promise is resolved there instead of by a Promise helper.
    let promise = Promise_void.pending()
    Self.writes.yield { [data] in
      do {
        var decoded: Image?
        if let data = data {
          decoded = try await worker.decodeImage(from: data)
        }
        instance.setValue(of: prop, to: decoded)
        promise.resolve()
      } catch {
        promise.reject(error: error)
      }
    }
    return promise
  }

  func addListener(onChanged: any Callback<(), Void>) throws -> any Callback<(), Void> {
    // TODO: image property listener not yet available in concurrency API
    return .native {}
  }

  func removeListeners() throws {}

  func dispose() throws {}

  deinit {}
}
