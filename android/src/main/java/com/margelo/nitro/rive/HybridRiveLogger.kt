package com.margelo.nitro.rive

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.invoke

@Keep
@DoNotStrip
class HybridRiveLogger : HybridRiveLoggerSpec() {
    companion object : HybridRiveLoggerSpec.Companion {
      override fun constructor(): HybridRiveLogger = HybridRiveLogger()
    }

    override fun setHandler(handler: Callback<(level: String, tag: String, message: String) -> Unit>) {
        RiveLog.handler = { level, tag, message -> handler(level, tag, message) }
    }

    override fun resetHandler() {
        RiveLog.handler = null
    }

    override fun setLogLevel(level: String) {
        val parsed = RiveLogLevel.fromString(level)
            ?: throw RuntimeException("Invalid log level '$level'. Use: debug, info, warn, error")
        RiveLog.minLevel = parsed
    }
}
