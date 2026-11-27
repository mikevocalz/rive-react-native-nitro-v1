package com.margelo.nitro.rive

import com.margelo.nitro.core.Callback

/**
 * Wraps a native remover lambda as the `() => void` callback that listener
 * specs return to JS.
 */
internal fun (() -> Unit).toListenerRemover(): Callback<() -> Unit> {
  val remove = this
  return Callback.Arity0 { remove() }
}
