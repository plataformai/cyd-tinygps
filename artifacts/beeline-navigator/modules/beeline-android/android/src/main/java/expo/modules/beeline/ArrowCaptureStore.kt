package expo.modules.beeline

import android.content.Context
import android.content.Intent
import android.content.ClipData
import android.app.AlarmManager
import android.app.PendingIntent
import androidx.core.content.FileProvider
import android.service.notification.StatusBarNotification
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/** Opt-in, on-device-only capture session for labeling real Maps arrow icons. */
object ArrowCaptureStore {
  private const val PREFS = "beeline_arrow_capture"
  private const val SESSION = "session"
  private const val SESSION_MS = 14L * 24 * 60 * 60 * 1000
  private const val MAX_SAMPLES = 120
  private const val MAX_JSON_CHARS = 200_000
  const val EXPIRE_ACTION = "expo.modules.beeline.EXPIRE_ARROW_CAPTURE"
  private val labels = setOf("straight", "slight_left", "left", "slight_right", "right", "uturn", "roundabout", "unknown")

  @Synchronized
  private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  @Synchronized
  private fun read(context: Context): JSONObject? {
    val text = prefs(context).getString(SESSION, null) ?: return null
    val session = try { JSONObject(text) } catch (_: Exception) { null } ?: run {
      clear(context)
      return null
    }
    if (System.currentTimeMillis() >= session.optLong("expiresAt")) {
      clear(context)
      return null
    }
    return session
  }

  @Synchronized
  private fun save(context: Context, session: JSONObject) {
    prefs(context).edit().putString(SESSION, session.toString()).apply()
  }

  @Synchronized
  fun isActive(context: Context): Boolean = read(context)?.optBoolean("active") == true

  @Synchronized
  fun start(context: Context): String {
    check(read(context) == null) { "Já existe uma coleta salva. Exporte ou apague antes de iniciar outra." }
    val now = System.currentTimeMillis()
    val session = JSONObject()
      .put("schemaVersion", 1)
      .put("startedAt", now)
      .put("expiresAt", now + SESSION_MS)
      .put("active", true)
      .put("limitReached", false)
      .put("samples", JSONArray())
    save(context, session)
    scheduleExpiry(context, now + SESSION_MS)
    return snapshot(context)
  }

  @Synchronized
  fun stop(context: Context): String {
    read(context)?.put("active", false)?.let { save(context, it) }
    return snapshot(context)
  }

  @Synchronized
  fun record(context: Context, sbn: StatusBarNotification, candidate: MapsArrowCandidate?) {
    if (candidate?.imageUri == null || candidate.mask.all { it == '0' }) return
    val session = read(context) ?: return
    if (!session.optBoolean("active")) return
    val samples = session.optJSONArray("samples") ?: JSONArray()
    val mask = candidate.mask
    val existing = (0 until samples.length()).mapNotNull { index ->
      samples.optJSONObject(index)?.takeIf { it.optString("mask") == mask }
    }.firstOrNull()
    val notification = sbn.notification
    val extras = notification.extras
    val now = System.currentTimeMillis()
    if (existing != null) {
      existing.put("count", existing.optInt("count") + 1)
        .put("lastSeen", now)
        .put("lastPostedAt", sbn.postTime)
        .put("lastText", extras.getCharSequence(android.app.Notification.EXTRA_TEXT)?.toString().orEmpty().take(240))
    } else {
      if (samples.length() >= MAX_SAMPLES) {
        session.put("active", false).put("limitReached", true)
        save(context, session)
        return
      }
      val sample = JSONObject()
        .put("id", mask)
        .put("mask", mask)
        .put("maskSize", 24)
        .put("imageUri", candidate.imageUri)
        .put("maneuver", candidate.maneuver ?: JSONObject.NULL)
        .put("label", JSONObject.NULL)
        .put("count", 1)
        .put("firstSeen", now)
        .put("lastSeen", now)
        .put("postedAt", sbn.postTime)
        .put("lastPostedAt", sbn.postTime)
        .put("title", extras.getCharSequence(android.app.Notification.EXTRA_TITLE)?.toString().orEmpty().take(120))
        .put("text", extras.getCharSequence(android.app.Notification.EXTRA_TEXT)?.toString().orEmpty().take(240))
        .put("bigText", extras.getCharSequence(android.app.Notification.EXTRA_BIG_TEXT)?.toString().orEmpty().take(240))
        .put("subText", extras.getCharSequence(android.app.Notification.EXTRA_SUB_TEXT)?.toString().orEmpty().take(240))
      samples.put(sample)
    }
    session.put("samples", samples)
    if (session.toString().length > MAX_JSON_CHARS) {
      session.put("active", false).put("limitReached", true)
    }
    save(context, session)
  }

  @Synchronized
  fun label(context: Context, id: String, label: String): String {
    require(label in labels) { "Rótulo inválido." }
    val session = read(context) ?: throw IllegalStateException("A coleta expirou ou não existe.")
    val samples = session.optJSONArray("samples") ?: JSONArray()
    val sample = (0 until samples.length()).mapNotNull { samples.optJSONObject(it) }
      .firstOrNull { it.optString("id") == id }
      ?: throw IllegalArgumentException("Amostra não encontrada.")
    sample.put("label", label)
    session.put("samples", samples)
    save(context, session)
    return snapshot(context)
  }

  @Synchronized
  fun snapshot(context: Context): String = read(context)?.toString()
    ?: JSONObject().put("active", false).put("expired", true).put("samples", JSONArray()).toString()

  @Synchronized
  fun clear(context: Context) {
    prefs(context).edit().remove(SESSION).apply()
    File(context.cacheDir, "arrow-capture-exports").deleteRecursively()
    val intent = Intent(context, ArrowCaptureExpiryReceiver::class.java).setAction(EXPIRE_ACTION)
    val pending = PendingIntent.getBroadcast(context, 7014, intent,
      PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE)
    if (pending != null) {
      context.getSystemService(AlarmManager::class.java)?.cancel(pending)
      pending.cancel()
    }
  }

  fun clearIfExpired(context: Context) {
    val session = prefs(context).getString(SESSION, null)?.let {
      try { JSONObject(it) } catch (_: Exception) { null }
    } ?: return
    if (System.currentTimeMillis() >= session.optLong("expiresAt")) clear(context)
  }

  fun restoreExpiry(context: Context) {
    val text = prefs(context).getString(SESSION, null) ?: return
    val session = try { JSONObject(text) } catch (_: Exception) { null } ?: return clear(context)
    val expiresAt = session.optLong("expiresAt")
    if (expiresAt <= System.currentTimeMillis()) clear(context)
    else scheduleExpiry(context, expiresAt)
  }

  fun shareExport(context: Context) {
    check(read(context) != null) { "Não há coleta salva para compartilhar." }
    val directory = File(context.cacheDir, "arrow-capture-exports")
    if (!directory.exists() && !directory.mkdirs()) {
      throw IllegalStateException("Não foi possível preparar o arquivo de exportação.")
    }
    directory.listFiles()?.forEach { it.delete() }
    val file = File(directory, "petitgps-setas-${System.currentTimeMillis()}.json")
    file.writeText(snapshot(context), Charsets.UTF_8)
    val uri = FileProvider.getUriForFile(context, "${context.packageName}.arrowcapture.files", file)
    val send = Intent(Intent.ACTION_SEND).apply {
      type = "application/json"
      putExtra(Intent.EXTRA_STREAM, uri)
      clipData = ClipData.newUri(context.contentResolver, "PetitGPS — amostras do Maps", uri)
      addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    context.startActivity(Intent.createChooser(send, "Compartilhar coleta de setas")
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }

  private fun scheduleExpiry(context: Context, expiresAt: Long) {
    val intent = Intent(context, ArrowCaptureExpiryReceiver::class.java).setAction(EXPIRE_ACTION)
    val pending = PendingIntent.getBroadcast(context, 7014, intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    context.getSystemService(AlarmManager::class.java)
      ?.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, expiresAt, pending)
  }
}
