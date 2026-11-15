package expo.modules.beeline

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class ArrowCaptureExpiryReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    if (intent?.action == ArrowCaptureStore.EXPIRE_ACTION)
      ArrowCaptureStore.clearIfExpired(context.applicationContext)
  }
}

class ArrowCaptureBootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    if (intent?.action == Intent.ACTION_BOOT_COMPLETED)
      ArrowCaptureStore.restoreExpiry(context.applicationContext)
  }
}
