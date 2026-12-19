package expo.modules.beeline

/** Device-collected masks only. Unknown icons must never become guessed turns. */
object ArrowMatcher {
  private val templates = ManeuverCatalog.samples

  fun recognize(mask: String): String? {
    if (mask.length != 144 || mask.any { Character.digit(it, 16) < 0 }) return null
    // Departure and solid straight differ by just four pixels. Pick the
    // nearest confirmed template, not the first template inside a tolerance.
    // Ties between semantic categories must remain unknown.
    val distances = templates.map { (maneuver, template) ->
      maneuver to mask.indices.sumOf {
        Integer.bitCount(Character.digit(mask[it], 16) xor Character.digit(template[it], 16))
      }
    }
    val best = distances.minOfOrNull { it.second } ?: return null
    if (best > 6) return null
    return distances.filter { it.second == best }.map { it.first }.distinct().singleOrNull()
  }
}
