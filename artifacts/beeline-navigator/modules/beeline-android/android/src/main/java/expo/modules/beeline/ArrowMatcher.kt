package expo.modules.beeline

/** Device-collected masks only. Unknown icons must never become guessed turns. */
object ArrowMatcher {
  private val templates = mapOf(
    "straight" to "000000000000000000001800003c00007e0000ff0001ff8003dbc00399c0011880001800001800001800001800000000001800001800000000001800001800000000000000000000",
    "left" to "00000000000000000000800001c00003c0000780000f00001fffe03ffff01ffff80f001c07801c03c01c01c01c00801c00001c00001c00001c00001c00001c000000000000000000",
    "right" to "0000000000000000000001000003800003c00001e00000f007fff80ffffc1ffff83800f03801e03803c0380380380100380000380000380000380000380000000000000000000000",
  )

  fun recognize(mask: String): String? {
    if (mask.length != 144 || mask.any { Character.digit(it, 16) < 0 }) return null
    // At most six changed pixels, matching the collection's deduplication bound.
    val matches = templates.filterValues { template ->
      mask.indices.sumOf {
        Integer.bitCount(Character.digit(mask[it], 16) xor Character.digit(template[it], 16))
      } <= 6
    }
    return matches.keys.singleOrNull()
  }
}
