export const SPEED_SCALE_MAX = 140;
export const SPEED_GREEN_LIMIT = 50;
export const SPEED_YELLOW_LIMIT = 100;
export const SPEED_GRADUATIONS = [0, 20, 40, 50, 60, 80, 100, 120, 140] as const;
export const SPEED_GAUGE_START_DEGREES = 150;
export const SPEED_GAUGE_SWEEP_DEGREES = 240;

export const ROUTE_RESTART_GAP_MS = 120_000;
export const ROUTE_REROUTE_MIN_INCREASE_METERS = 500;
export const ROUTE_REROUTE_INCREASE_PERCENT = 20;

export type SpeedBand = 0 | 1 | 2;

export function speedBand(kmh: number): SpeedBand {
  if (kmh > SPEED_YELLOW_LIMIT) return 2;
  if (kmh > SPEED_GREEN_LIMIT) return 1;
  return 0;
}

export function speedBandRange(band: SpeedBand): readonly [number, number] {
  if (band === 0) return [0, SPEED_GREEN_LIMIT];
  if (band === 1) return [SPEED_GREEN_LIMIT, SPEED_YELLOW_LIMIT];
  return [SPEED_YELLOW_LIMIT, SPEED_SCALE_MAX];
}

export function clampSpeedForGauge(kmh: number): number {
  if (!Number.isFinite(kmh) || kmh <= 0) return 0;
  return Math.min(kmh, SPEED_SCALE_MAX);
}

export function speedToAngleDegrees(kmh: number): number {
  return SPEED_GAUGE_START_DEGREES + (SPEED_GAUGE_SWEEP_DEGREES * clampSpeedForGauge(kmh)) / SPEED_SCALE_MAX;
}

export type TripProgressState = {
  baselineAvailable: boolean;
  startRemainingMeters: number;
  previousAvailable: boolean;
  previousRemainingMeters: number;
  unavailableTimerActive: boolean;
  unavailableSinceMs: number;
};

export function initialTripProgressState(): TripProgressState {
  return {
    baselineAvailable: false,
    startRemainingMeters: 0,
    previousAvailable: false,
    previousRemainingMeters: 0,
    unavailableTimerActive: false,
    unavailableSinceMs: 0,
  };
}

export function updateTripProgress(
  state: TripProgressState,
  meters: number,
  available: boolean,
  now = Date.now(),
): TripProgressState {
  if (!available) {
    if (!state.unavailableTimerActive) {
      return {
        ...state,
        unavailableTimerActive: true,
        unavailableSinceMs: now,
      };
    }
    return state;
  }

  const safeMeters = Math.max(0, Math.floor(meters));
  let resetBaseline =
    state.baselineAvailable &&
    state.unavailableTimerActive &&
    now - state.unavailableSinceMs >= ROUTE_RESTART_GAP_MS;

  if (state.baselineAvailable && state.previousAvailable) {
    if (state.previousRemainingMeters === 0 && safeMeters > 0) {
      resetBaseline = true;
    } else if (safeMeters > state.previousRemainingMeters) {
      const increase = safeMeters - state.previousRemainingMeters;
      const percentageThreshold = Math.floor(
        (state.previousRemainingMeters * ROUTE_REROUTE_INCREASE_PERCENT) / 100,
      );
      const threshold = Math.max(percentageThreshold, ROUTE_REROUTE_MIN_INCREASE_METERS);
      if (increase >= threshold) {
        resetBaseline = true;
      }
    }
  }

  const nextBaselineAvailable =
    !state.baselineAvailable || resetBaseline ? safeMeters > 0 : state.baselineAvailable;
  const nextStartRemainingMeters =
    !state.baselineAvailable || resetBaseline ? safeMeters : state.startRemainingMeters;

  return {
    baselineAvailable: nextBaselineAvailable,
    startRemainingMeters: nextStartRemainingMeters,
    previousAvailable: true,
    previousRemainingMeters: safeMeters,
    unavailableTimerActive: false,
    unavailableSinceMs: state.unavailableSinceMs,
  };
}

export function tripProgressPercent(
  state: TripProgressState,
  remainingMeters: number,
  routeAvailable: boolean,
): number | null {
  if (!routeAvailable || !state.baselineAvailable || state.startRemainingMeters === 0) {
    return null;
  }
  const safeMeters = Math.max(0, Math.floor(remainingMeters));
  if (safeMeters === 0) return 100;
  if (safeMeters >= state.startRemainingMeters) return 0;
  const progressed = state.startRemainingMeters - safeMeters;
  return Math.floor((progressed * 100) / state.startRemainingMeters);
}
