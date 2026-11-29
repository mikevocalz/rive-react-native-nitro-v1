package com.margelo.nitro.rive

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callAndForget
import com.rive.RiveReactNativeView

@Keep
@DoNotStrip
class HybridViewModelTriggerProperty(
  private val owner: HybridViewModelInstance,
  private val path: String
) : HybridViewModelTriggerPropertySpec(),
  BaseHybridViewModelProperty<Unit> by BaseHybridViewModelPropertyImpl(owner) {
  private val instance get() = owner.viewModelInstance

  override fun trigger() {
    instance.fireTrigger(path)
    RiveReactNativeView.onViewModelChanged()
  }

  override fun addListener(onChanged: Callback<() -> Unit>): Callback<() -> Unit> {
    val remover = addListenerInternal { _ -> onChanged.callAndForget() }
    // drop=0: getTriggerFlow (replay=0) emits nothing on subscription, unlike number/boolean flows.
    ensureValueListenerJob(instance.getTriggerFlow(path), 0)
    return remover.toListenerRemover()
  }
}
