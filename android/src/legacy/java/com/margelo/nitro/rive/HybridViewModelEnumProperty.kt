package com.margelo.nitro.rive

import androidx.annotation.Keep
import app.rive.runtime.kotlin.core.ViewModelEnumProperty
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.Promise
import com.margelo.nitro.core.callAndForget

@Keep
@DoNotStrip
class HybridViewModelEnumProperty(private val viewModelEnum: ViewModelEnumProperty) :
  HybridViewModelEnumPropertySpec(),
  BaseHybridViewModelProperty<String> by BaseHybridViewModelPropertyImpl() {
  override fun dispose() {
    removeListeners()
    super<HybridViewModelEnumPropertySpec>.dispose()
  }

  override val memorySize: Long
    get() = VIEW_MODEL_HYBRID_MEMORY_SIZE

  override var value: String
    get() = viewModelEnum.value
    set(value) {
      viewModelEnum.value = value
    }

  override fun getValueAsync(): Promise<String> {
    return Promise.async { value }
  }

  override fun set(value: String) {
    viewModelEnum.value = value
  }

  override fun setValueAsync(value: String): Promise<Unit> {
    return Promise.async { set(value) }
  }

  override fun addListener(onChanged: Callback<(value: String) -> Unit>): Callback<() -> Unit> {
    val remover = addListenerInternal { onChanged.callAndForget(it) }
    ensureValueListenerJob(viewModelEnum.valueFlow)
    return remover.toListenerRemover()
  }
}
