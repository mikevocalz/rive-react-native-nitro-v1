/// A value moved from one thread to another that the compiler cannot prove safe to move:
/// Rive's Objective-C objects (`RiveFileAsset`, `RiveFactory`, decoded assets) carry no
/// Sendable annotation.
///
/// `@unchecked Sendable`: the sender stops using the value once it is wrapped, so only the
/// receiving thread touches it, which is the handoff the legacy asset loader made in 0.5.20.
struct RiveHandoff<Value>: @unchecked Sendable {
  let value: Value

  init(_ value: Value) {
    self.value = value
  }
}
