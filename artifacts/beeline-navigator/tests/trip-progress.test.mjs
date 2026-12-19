import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUTE_RESTART_GAP_MS,
  clampSpeedForGauge,
  initialTripProgressState,
  speedBand,
  speedBandRange,
  speedToAngleDegrees,
  tripProgressPercent,
  updateTripProgress,
} from '../lib/trip-progress.ts';

test('speed bands match ESP32 boundaries (0-50, >50-100, >100) and clamp visual gauge at 140', () => {
  assert.equal(speedBand(0), 0);
  assert.equal(speedBand(50), 0);
  assert.equal(speedBand(50.1), 1);
  assert.equal(speedBand(100), 1);
  assert.equal(speedBand(100.1), 2);
  assert.equal(speedBand(180), 2);

  assert.deepEqual(speedBandRange(0), [0, 50]);
  assert.deepEqual(speedBandRange(1), [50, 100]);
  assert.deepEqual(speedBandRange(2), [100, 140]);

  assert.equal(clampSpeedForGauge(-5), 0);
  assert.equal(clampSpeedForGauge(70), 70);
  assert.equal(clampSpeedForGauge(185), 140);

  assert.equal(speedToAngleDegrees(0), 150);
  assert.equal(speedToAngleDegrees(70), 270);
  assert.equal(speedToAngleDegrees(140), 390);
  assert.equal(speedToAngleDegrees(200), 390);
});

test('trip progress matches ESP32 baseline, progression, arrival, reroute and restart gap rules', () => {
  let state = initialTripProgressState();
  assert.equal(tripProgressPercent(state, 0, false), null);

  // Start route with 10 km remaining -> 0%
  state = updateTripProgress(state, 10_000, true, 1_000);
  assert.equal(tripProgressPercent(state, 10_000, true), 0);

  // Progress to 4.2 km remaining -> 58%
  state = updateTripProgress(state, 4_200, true, 20_000);
  assert.equal(tripProgressPercent(state, 4_200, true), 58);

  // Small increase below reroute threshold (e.g., +300 m) keeps original baseline
  state = updateTripProgress(state, 4_500, true, 25_000);
  assert.equal(tripProgressPercent(state, 4_500, true), 55);

  // Large reroute increase (>= max(20%, 500m) -> >= 900m) resets baseline to 6000m -> 0%
  state = updateTripProgress(state, 6_000, true, 30_000);
  assert.equal(tripProgressPercent(state, 6_000, true), 0);

  // Arrival (0 m) -> 100%
  state = updateTripProgress(state, 0, true, 50_000);
  assert.equal(tripProgressPercent(state, 0, true), 100);

  // New route starting after 0 m resets baseline
  state = updateTripProgress(state, 2_000, true, 55_000);
  assert.equal(tripProgressPercent(state, 2_000, true), 0);

  // Brief gap (< 120s) preserves baseline once route returns
  state = updateTripProgress(state, 0, false, 60_000);
  assert.equal(tripProgressPercent(state, 0, false), null);
  state = updateTripProgress(state, 1_000, true, 60_000 + ROUTE_RESTART_GAP_MS - 1_000);
  assert.equal(tripProgressPercent(state, 1_000, true), 50);

  // Long gap (>= 120s) resets baseline when route resumes
  state = updateTripProgress(state, 0, false, 300_000);
  state = updateTripProgress(state, 1_000, true, 300_000 + ROUTE_RESTART_GAP_MS);
  assert.equal(tripProgressPercent(state, 1_000, true), 0);
});
