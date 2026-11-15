#!/usr/bin/env bash
set -euo pipefail
app="$(cd "$(dirname "$0")/.." && pwd)"
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
kotlinc "$app/modules/beeline-android/android/src/main/java/expo/modules/beeline/ArrowMatcher.kt" \
  "$app/modules/beeline-android/android/src/main/java/expo/modules/beeline/ManeuverCatalog.kt" \
  "$app/tests/ArrowMatcherChecks.kt" -include-runtime -d "$temp/checks.jar"
java -jar "$temp/checks.jar"
