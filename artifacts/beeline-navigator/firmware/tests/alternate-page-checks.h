static void runAlternatePageChecks() {
  using namespace Layout;
  display.setRotation(1);
  touchCalibrationActive = false;
  orientationCheckActive = false;
  touchControllerReady = true;
  touchController.pressed = false;
  touchWasDown = false;
  dayMode = false;
  speedAvailable = false;
  currentSpeedKmh = 0;
  hasNavigationInstruction = false;
  routeAvailable = false;
  remainingMeters = 0;
  tripProgressBaselineAvailable = false;
  tripStartRemainingMeters = 0;
  previousRouteProgressAvailable = false;
  previousRouteRemainingMeters = 0;
  routeUnavailableTimerActive = false;
  screenDirty = speedPanelDirty = sidePanelDirty = tripProgressDirty = false;

  assert(isScreenSwitchHit(302, 100));
  assert(isScreenSwitchHit(301, 100));
  for (bool alternate : {false, true}) {
    alternateScreenActive = alternate;
    for (int16_t x : {0, 40, 80, 160, 240, 319}) {
      assert(isScreenSwitchHit(x, 0));
      assert(isScreenSwitchHit(x, 100));
      assert(isScreenSwitchHit(x, PANEL_TOP - 1));
      for (int16_t y : {static_cast<int>(PANEL_TOP), 207, 212, 216, 233, 239}) {
        assert(!isScreenSwitchHit(x, y));
      }
    }
  }
  alternateScreenActive = false;
  assert(!isScreenSwitchHit(-1, 100));
  assert(!isScreenSwitchHit(320, 100));
  assert(!isScreenSwitchHit(100, -1));
  assert(!isScreenSwitchHit(310, Layout::PANEL_TOP));
  assert(isThemeButtonHit(297, Layout::THEME_BUTTON_CENTER_Y));
  int16_t mappedX, mappedY;
  assert(touchCalibration.map(4160, 1406, 320, 240, mappedX, mappedY));
  assert(mappedX >= 302 && mappedY < Layout::PANEL_TOP);

  // A central touch switches once per press and is disabled during diagnostics.
  fakeNow = 100000;
  lastTouchPollMs = fakeNow - TOUCH_POLL_INTERVAL_MS;
  touchController.point = {2000, 1406, 700};
  touchController.pressed = true;
  pollTouchInput();
  assert(alternateScreenActive && screenDirty);
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();
  assert(alternateScreenActive);
  touchController.pressed = false;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();
  touchController.pressed = true;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();
  assert(!alternateScreenActive);
  touchController.pressed = false;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();

  const uint8_t savedCalibrationPoint = touchCalibrationPoint;
  touchCalibrationPoint = 0;
  touchCalibrationActive = true;
  alternateScreenActive = false;
  touchController.pressed = true;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();
  assert(!alternateScreenActive && touchCalibrationPoint == 1);
  touchCalibrationActive = false;
  touchCalibrationPoint = savedCalibrationPoint;
  touchController.pressed = false;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();

  touchController.pressed = true;
  orientationCheckActive = true;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();
  assert(!alternateScreenActive);
  orientationCheckActive = false;
  touchController.pressed = false;
  fakeNow += TOUCH_POLL_INTERVAL_MS;
  pollTouchInput();

  // The theme icon toggles the shared palette on both pages, not the page.
  for (bool alternate : {false, true}) {
    alternateScreenActive = alternate;
    dayMode = false;
    touchController.point = {3974, 3625, 700};
    touchController.pressed = true;
    fakeNow += TOUCH_POLL_INTERVAL_MS;
    pollTouchInput();
    assert(dayMode && alternateScreenActive == alternate);
    fakeNow += TOUCH_POLL_INTERVAL_MS;
    pollTouchInput();
    assert(dayMode && alternateScreenActive == alternate);
    touchController.pressed = false;
    fakeNow += TOUCH_POLL_INTERVAL_MS;
    pollTouchInput();
    touchController.pressed = true;
    fakeNow += TOUCH_POLL_INTERVAL_MS;
    pollTouchInput();
    assert(!dayMode && alternateScreenActive == alternate);
    touchController.pressed = false;
    fakeNow += TOUCH_POLL_INTERVAL_MS;
    pollTouchInput();
  }

  // Exercise real calibrated samples across both footers, not just hit-testing.
  for (bool alternate : {false, true}) {
    alternateScreenActive = alternate;
    for (int16_t rawX : {300, 2000}) {
      touchController.point = {rawX, 3700, 700};
      touchController.pressed = true;
      fakeNow += TOUCH_POLL_INTERVAL_MS;
      pollTouchInput();
      assert(alternateScreenActive == alternate && !dayMode);
      touchController.pressed = false;
      fakeNow += TOUCH_POLL_INTERVAL_MS;
      pollTouchInput();
    }
  }
  alternateScreenActive = true;

  // Render the real alternate page at 320×240 using the production drawing code.
  hasNavigationInstruction = true;
  currentInstruction = {"slight_right", "R. Exemplo", 250, true};
  speedAvailable = true;
  currentSpeedKmh = 35;
  routeAvailable = true;
  remainingMeters = 4200;
  tripProgressBaselineAvailable = true;
  tripStartRemainingMeters = 10000;
  display.rectangles.clear();
  display.lines.clear();
  display.textSamples.clear();
  display.bitmaps.clear();
  display.circles.clear();
  display.verticalLines.clear();
  const int fullDrawsBefore = display.fullDraws;
  drawCurrentScreen();
  assert(display.fullDraws == fullDrawsBefore + 1);
  assert(std::none_of(display.verticalLines.begin(), display.verticalLines.end(),
      [](const auto& line) { return line.x == 160; }));
  assert(std::any_of(display.verticalLines.begin(), display.verticalLines.end(),
      [](const auto& line) { return line.x == 319; }));
  uint8_t percent = 0;
  assert(tripProgressPercent(percent) && percent == 58);
  const auto hasText = [](const std::string& value) {
    return std::any_of(display.textSamples.begin(), display.textSamples.end(),
        [&](const auto& sample) { return sample.value == value; });
  };
  assert(hasText("35") && hasText("km/h") && hasText("58%"));
  assert(!hasText("INICIO") && !hasText("DESTINO"));
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) {
        return sample.value == "35" && sample.x == ALT_GAUGE_CENTER_X &&
               sample.y == ALT_GAUGE_CENTER_Y - 2 &&
               sample.color == COLOR_MUTED;
      }));
  assert(!hasText("VIAGEM") && !hasText("VIAGEM 58%"));
  assert(hasText("250 m") && hasText("R. Exemplo"));
  assert(!hasText("4,2 km") && !hasText("ULTIMO RUMO"));
  assert(std::any_of(display.bitmaps.begin(), display.bitmaps.end(),
      [](const auto& bitmap) {
        return bitmap.x == 192 && bitmap.y == 35 && bitmap.width == 96 &&
               bitmap.height == 96;
      }));
  const int16_t expectedProgressWidth = ALT_PROGRESS_WIDTH * 58 / 100;
  const int16_t expectedLabelWidth = display.textWidth("58%", 1);
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [&](const auto& sample) {
        return sample.value == "58%" && sample.color == COLOR_BLACK &&
               sample.x == ALT_PROGRESS_X + expectedProgressWidth -
                               expectedLabelWidth / 2 - ALT_PROGRESS_LABEL_PADDING &&
               sample.font == 1 &&
               sample.y == ALT_PROGRESS_Y + ALT_PROGRESS_HEIGHT / 2;
      }));
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) {
        return sample.value == "50" && sample.color == highlightColor();
      }));
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) {
        return sample.value == "100" && sample.color == highlightColor();
      }));
  for (const char* marker : {"0", "20", "40", "60", "80", "120", "140"}) {
    assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
        [&](const auto& sample) {
          return sample.value == marker && sample.color == COLOR_GAUGE_MARKER;
        }));
  }
  assert(ALT_GAUGE_RADIUS > 66 && ALT_GAUGE_CENTER_Y == 98 &&
         ALT_PAGE_BOTTOM == 194);
  assert(ALT_PROGRESS_Y == 216 &&
         ALT_PROGRESS_Y + ALT_PROGRESS_HEIGHT <= DISPLAY_LANDSCAPE_HEIGHT);
  assert(COLOR_GAUGE_MARKER < 0x7BEF);
  assert(ALT_ACTIVE_ARC_THICKNESS == 4);
  assert(std::any_of(display.rectangles.begin(), display.rectangles.end(),
      [](const auto& rect) {
        return rect.x == ALT_PROGRESS_X && rect.y == ALT_PROGRESS_Y &&
               rect.width == ALT_PROGRESS_WIDTH * 58 / 100 &&
               rect.height == ALT_PROGRESS_HEIGHT && rect.color == highlightColor();
      }));
  assert(std::any_of(display.rectangles.begin(), display.rectangles.end(),
      [](const auto& rect) {
        return rect.x == ALT_PROGRESS_X && rect.y == ALT_PROGRESS_Y &&
               rect.width == ALT_PROGRESS_WIDTH &&
               rect.height == ALT_PROGRESS_HEIGHT &&
               rect.color == COLOR_PROGRESS_IDLE;
      }));
  assert(std::none_of(display.circles.begin(), display.circles.end(),
      [](const auto& circle) { return circle.x == 280 && circle.y == 60; }));

  hasNavigationInstruction = false;
  display.textSamples.clear();
  drawAlternativeInstruction();
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) { return sample.value == "Aguardando"; }));
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) { return sample.value == "do app Android"; }));
  hasNavigationInstruction = true;

  for (const float speed : {0.0f, 50.0f, 50.01f, 100.0f, 100.01f, 140.0f}) {
    currentSpeedKmh = speed;
    display.lines.clear();
    drawSpeedometer();
    const int8_t expectedBand = speed <= 50 ? 0 : speed <= 100 ? 1 : 2;
    assert(speedBand(speed) == expectedBand);
    assert(std::any_of(display.lines.begin(), display.lines.end(),
        [](const auto& line) { return line.color == activeSpeedBandColor(); }));
    assert(std::count_if(display.lines.begin(), display.lines.end(),
        [](const auto& line) { return line.color == activeSpeedBandColor(); }) > 50);
    assert(std::any_of(display.lines.begin(), display.lines.end(),
        [](const auto& line) {
          return line.x0 == ALT_GAUGE_CENTER_X && line.y0 == ALT_GAUGE_CENTER_Y &&
                 line.color == mainTextColor();
        }));
  }
  speedAvailable = false;
  display.textSamples.clear();
  drawSpeedometer();
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) { return sample.value == "--"; }));
  routeAvailable = false;
  display.textSamples.clear();
  display.rectangles.clear();
  drawTripProgress();
  assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
      [](const auto& sample) {
        return sample.value == "--%" && sample.color == highlightColor() &&
               sample.y == ALT_PROGRESS_Y + ALT_PROGRESS_HEIGHT / 2;
      }));
  assert(std::none_of(display.rectangles.begin(), display.rectangles.end(),
      [](const auto& rect) {
        return rect.x == ALT_PROGRESS_X && rect.y == ALT_PROGRESS_Y &&
               rect.color == highlightColor();
      }));

  // Low progress sits just past the fill in gray; above 15% it sits near the
  // fill's right edge and uses black text for contrast.
  routeAvailable = true;
  tripProgressBaselineAvailable = true;
  tripStartRemainingMeters = 10000;
  for (const uint32_t remaining : {9200u, 8500u, 8400u}) {
    remainingMeters = remaining;
    display.textSamples.clear();
    drawTripProgress();
    assert(tripProgressPercent(percent));
    const String label = String(percent) + "%";
    const bool onFill = percent > 15;
    const int16_t fillWidth = ALT_PROGRESS_WIDTH * percent / 100;
    const uint8_t labelFont = 1;
    const int16_t labelWidth = display.textWidth(label, labelFont);
    const int16_t expectedX = onFill
        ? ALT_PROGRESS_X + fillWidth - labelWidth / 2 - ALT_PROGRESS_LABEL_PADDING
        : ALT_PROGRESS_X + fillWidth + labelWidth / 2 +
              ALT_PROGRESS_LABEL_PADDING;
    assert(std::any_of(display.textSamples.begin(), display.textSamples.end(),
        [&](const auto& sample) {
          return sample.value == label.value &&
                 sample.color == (onFill ? COLOR_BLACK : highlightColor()) &&
                 sample.x == expectedX && sample.font == labelFont;
        }));
  }

  // Progress starts at the first positive route distance, reaches 100% at zero,
  // and restarts on arrival, a long absence, or a significant reroute.
  alternateScreenActive = false;
  tripProgressBaselineAvailable = false;
  previousRouteProgressAvailable = false;
  routeUnavailableTimerActive = false;
  write(R"({"type":"route","valid":true,"remainingMeters":0,"ttlMs":30000})");
  tick();
  assert(!tripProgressBaselineAvailable && !tripProgressPercent(percent));
  write(R"({"type":"route","valid":true,"remainingMeters":10000,"ttlMs":30000})");
  tick();
  assert(tripProgressBaselineAvailable && tripStartRemainingMeters == 10000);
  assert(tripProgressPercent(percent) && percent == 0);
  write(R"({"type":"route","valid":true,"remainingMeters":7500,"ttlMs":30000})");
  tick();
  assert(tripProgressPercent(percent) && percent == 25);
  write(R"({"type":"route","valid":true,"remainingMeters":0,"ttlMs":30000})");
  tick();
  assert(tripProgressPercent(percent) && percent == 100);
  write(R"({"type":"route","valid":true,"remainingMeters":6000,"ttlMs":30000})");
  tick();
  assert(tripStartRemainingMeters == 6000 && tripProgressPercent(percent) && percent == 0);
  write(R"({"type":"route","valid":true,"remainingMeters":5500,"ttlMs":30000})");
  tick();
  assert(tripProgressPercent(percent) && percent == 8);
  write(R"({"type":"route","valid":true,"remainingMeters":6900,"ttlMs":30000})");
  tick();
  assert(tripStartRemainingMeters == 6900 && tripProgressPercent(percent) && percent == 0);
  write(R"({"type":"route","valid":false,"remainingMeters":null})");
  tick();
  write(R"({"type":"route","valid":true,"remainingMeters":6800,"ttlMs":30000})");
  tick(500);
  assert(tripStartRemainingMeters == 6900 && tripProgressPercent(percent) && percent == 1);
  write(R"({"type":"route","valid":false,"remainingMeters":null})");
  tick();
  tick(ROUTE_RESTART_GAP_MS);
  write(R"({"type":"route","valid":true,"remainingMeters":8000,"ttlMs":30000})");
  tick();
  assert(tripStartRemainingMeters == 8000 && tripProgressPercent(percent) && percent == 0);
  alternateScreenActive = false;
  std::cout << "PASS: alternate page, edge switching, 0–140 gauge and route-progress lifecycle\n";
}
