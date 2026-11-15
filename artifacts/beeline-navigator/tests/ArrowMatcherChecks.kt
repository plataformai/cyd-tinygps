import expo.modules.beeline.ArrowMatcher
import expo.modules.beeline.ManeuverCatalog

fun main() {
  val masks = listOf(
    "depart" to "000000000000000000001800003c00007e0000ff0001ff8003dbc00399c0011880001800001800001800001800000000001800001800000000001800001800000000000000000000",
    "left" to "00000000000000000000800001c00003c0000780000f00001fffe03ffff01ffff80f001c07801c03c01c01c01c00801c00001c00001c00001c00001c00001c000000000000000000",
    "right" to "0000000000000000000001000003800003c00001e00000f007fff80ffffc1ffff83800f03801e03803c0380380380100380000380000380000380000380000000000000000000000",
  )
  check(ManeuverCatalog.ids.size == 20)
  check(ManeuverCatalog.samples.size == 11)
  for ((name, mask) in masks + ManeuverCatalog.samples) {
    check(ArrowMatcher.recognize(mask) == name)
    check(ArrowMatcher.recognize(mask.uppercase()) == name)
    check(ArrowMatcher.recognize("1" + mask.drop(1)) == name)
    check(ArrowMatcher.recognize("ff" + mask.drop(2)) == null)
  }
  for (mask in listOf("", "0".repeat(144), "f".repeat(144), "z".repeat(144))) {
    check(ArrowMatcher.recognize(mask) == null)
  }
  val depart = ManeuverCatalog.samples.first { it.first == "depart" }.second
  val straight = ManeuverCatalog.samples.first { it.first == "straight" }.second
  val halfway = depart.toCharArray()
  var changed = 0
  for (i in depart.indices) {
    var value = Character.digit(depart[i], 16)
    val delta = value xor Character.digit(straight[i], 16)
    for (bit in 0..3) {
      if ((delta and (1 shl bit)) != 0 && changed < 2) {
        value = value xor (1 shl bit)
        changed++
      }
    }
    halfway[i] = Character.forDigit(value, 16)
  }
  check(changed == 2)
  check(ArrowMatcher.recognize(String(halfway)) == null) // Equal distance: never guess.
  println("Arrow matcher: 11 real templates, 20 IDs, tolerance and unknown masks passed")
}
