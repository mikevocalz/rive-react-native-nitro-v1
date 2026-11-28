package com.margelo.nitro.rive

import androidx.annotation.Keep
import app.rive.runtime.kotlin.core.ViewModelTriggerProperty
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callAndForget

@Keep
@DoNotStrip
class HybridViewModelTriggerProperty(private val viewModelTrigger: ViewModelTriggerProperty) :
  HybridViewModelTriggerPropertySpec(),
  BaseHybridViewModelProperty<ViewModelTriggerProperty.TriggerUnit> by BaseHybridViewModelPropertyImpl() {
  override fun dispose() {
    removeListeners()
    super<HybridViewModelTriggerPropertySpec>.dispose()
  }

  override val memorySize: Long
    get() = VIEW_MODEL_HYBRID_MEMORY_SIZE

  override fun trigger() {
    viewModelTrigger.trigger()
  }

  override fun addListener(onChanged: Callback<() -> Unit>): Callback<() -> Unit> {
    val remover = addListenerInternal { _ -> onChanged.callAndForget() }
    // We drop the first value as a trigger has no initial value
    ensureValueListenerJob(viewModelTrigger.valueFlow, 1)
    return remover.toListenerRemover()
  }
}
