package expo.modules.beeline

import android.app.Notification
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Rect
import android.util.Base64
import android.util.Log
import java.io.ByteArrayOutputStream

data class MapsArrowCandidate(val mask: String, val maneuver: String?, val imageUri: String?)

object MapsArrowRecognizer {
  fun capture(context: Context, notification: Notification, includeImage: Boolean): MapsArrowCandidate? {
    return try {
      val drawable = notification.getLargeIcon()?.loadDrawable(context) ?: return null
      val bitmap = Bitmap.createBitmap(24, 24, Bitmap.Config.ARGB_8888)
      val bounds = Rect(drawable.bounds)
      try {
        drawable.setBounds(0, 0, 24, 24)
        drawable.draw(Canvas(bitmap))
        val pixels = IntArray(576)
        bitmap.getPixels(pixels, 0, 24, 0, 0, 24, 24)
        val mask = pixels.toList().chunked(4).joinToString("") { group ->
          var value = 0
          for (color in group) {
            val alpha = color ushr 24 and 255
            val bright = maxOf(color shr 16 and 255, color shr 8 and 255, color and 255)
            value = (value shl 1) or (if (alpha * bright / 255 > 96) 1 else 0)
          }
          value.toString(16)
        }
        val imageUri = if (includeImage) {
          val preview = Bitmap.createBitmap(48, 48, Bitmap.Config.ARGB_8888)
          try {
            drawable.setBounds(0, 0, 48, 48)
            drawable.draw(Canvas(preview))
            val output = ByteArrayOutputStream()
            preview.compress(Bitmap.CompressFormat.PNG, 100, output)
            "data:image/png;base64," + Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP)
          } finally {
            drawable.bounds = bounds
            preview.recycle()
          }
        } else null
        MapsArrowCandidate(mask, ArrowMatcher.recognize(mask), imageUri)
      } finally {
        drawable.bounds = bounds
        bitmap.recycle()
      }
    } catch (error: Exception) {
      Log.w("PetitGPSArrows", "Não foi possível reconhecer a seta do Maps", error)
      null
    }
  }

  fun recognize(context: Context, notification: Notification): String? =
    capture(context, notification, false)?.maneuver
}
