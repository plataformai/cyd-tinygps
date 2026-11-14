import expo.modules.beeline.ArrowMatcher

fun main() {
  val masks = listOf(
    "straight" to "000000000000000000001800003c00007e0000ff0001ff8003dbc00399c0011880001800001800001800001800000000001800001800000000001800001800000000000000000000",
    "left" to "00000000000000000000800001c00003c0000780000f00001fffe03ffff01ffff80f001c07801c03c01c01c01c00801c00001c00001c00001c00001c00001c000000000000000000",
    "right" to "0000000000000000000001000003800003c00001e00000f007fff80ffffc1ffff83800f03801e03803c0380380380100380000380000380000380000380000000000000000000000",
  )
  for ((name, mask) in masks) {
    check(ArrowMatcher.recognize(mask) == name)
    check(ArrowMatcher.recognize("1" + mask.drop(1)) == name)
    check(ArrowMatcher.recognize("ff" + mask.drop(2)) == null)
  }
  for (mask in listOf("", "0".repeat(144), "f".repeat(144), "z".repeat(144))) {
    check(ArrowMatcher.recognize(mask) == null)
  }
  println("Arrow matcher: real templates, tolerance and unknown masks passed")
}
