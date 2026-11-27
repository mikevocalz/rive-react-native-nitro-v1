/// Carries one `blockingAsync` result from the main actor to the thread waiting for it.
///
/// `@unchecked Sendable`: the main actor writes `result` once before signalling the
/// semaphore, and the waiting thread reads it only after the wait returns.
final class BlockingResultSlot<T>: @unchecked Sendable {
  var result: Result<T, any Error>?
}
