import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useColors } from '@/hooks/useColors';
import {
  SPEED_GRADUATIONS,
  SPEED_GREEN_LIMIT,
  SPEED_SCALE_MAX,
  SPEED_YELLOW_LIMIT,
  speedBand,
  speedBandRange,
  speedToAngleDegrees,
} from '@/lib/trip-progress';

type SpeedometerCardProps = {
  speedKmh: number | null;
  tripPercent: number | null;
};

const GAUGE_WIDTH = 228;
const GAUGE_HEIGHT = 158;
const CENTER_X = 114;
const CENTER_Y = 104;
const RADIUS = 86;

function polarPoint(angleDegrees: number, radius: number) {
  const radians = (angleDegrees * Math.PI) / 180;
  return {
    x: CENTER_X + Math.cos(radians) * radius,
    y: CENTER_Y + Math.sin(radians) * radius,
  };
}

function arcPath(fromKmh: number, toKmh: number, radius: number): string {
  const startDeg = speedToAngleDegrees(fromKmh);
  const endDeg = speedToAngleDegrees(toKmh);
  const start = polarPoint(startDeg, radius);
  const end = polarPoint(endDeg, radius);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function SpeedometerCard({ speedKmh, tripPercent }: SpeedometerCardProps) {
  const colors = useColors();
  const speedAvailable = speedKmh !== null && Number.isFinite(speedKmh) && speedKmh >= 0;
  const activeBand = speedAvailable ? speedBand(speedKmh) : null;
  const activeRange = activeBand !== null ? speedBandRange(activeBand) : null;
  const needleTip = speedAvailable ? polarPoint(speedToAngleDegrees(speedKmh), RADIUS - 24) : null;

  const progressAvailable = tripPercent !== null && Number.isFinite(tripPercent);
  const clampedPercent = progressAvailable ? Math.max(0, Math.min(100, Math.round(tripPercent))) : 0;
  const progressLabel = progressAvailable ? `${clampedPercent}%` : '--%';
  const labelOnProgress = progressAvailable && clampedPercent > 15;

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]} testID="speedometer-card">
      <Text style={[styles.headerLabel, { color: colors.mutedForeground }]}>VELOCIDADE</Text>

      <View style={styles.gaugeWrap}>
        <Svg width={GAUGE_WIDTH} height={GAUGE_HEIGHT} viewBox={`0 0 ${GAUGE_WIDTH} ${GAUGE_HEIGHT}`}>
          <Path
            d={arcPath(0, SPEED_SCALE_MAX, RADIUS)}
            fill="none"
            stroke={colors.gaugeIdleArc}
            strokeWidth={1.6}
          />

          {activeRange ? (
            <Path
              d={arcPath(activeRange[0], activeRange[1], RADIUS - 2)}
              fill="none"
              stroke={colors.primary}
              strokeWidth={5.5}
              strokeLinecap="butt"
            />
          ) : null}

          {SPEED_GRADUATIONS.map((value) => {
            const angle = speedToAngleDegrees(value);
            const special = value === SPEED_GREEN_LIMIT || value === SPEED_YELLOW_LIMIT;
            const color = special ? colors.primary : colors.gaugeMarker;
            const outer = polarPoint(angle, RADIUS - 7.5);
            const inner = polarPoint(angle, RADIUS - (special ? 18.5 : 14));
            const labelPos = polarPoint(angle, RADIUS - (special ? 40 : 27));

            return (
              <Line
                key={`tick-${value}`}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke={color}
                strokeWidth={special ? 2 : 1.5}
              />
            );
          })}

          {SPEED_GRADUATIONS.map((value) => {
            const angle = speedToAngleDegrees(value);
            const special = value === SPEED_GREEN_LIMIT || value === SPEED_YELLOW_LIMIT;
            const color = special ? colors.primary : colors.gaugeMarker;
            const labelPos = polarPoint(angle, RADIUS - (special ? 40 : 27));

            return (
              <SvgText
                key={`label-${value}`}
                x={labelPos.x}
                y={labelPos.y}
                fill={color}
                fontSize={special ? 12 : 11}
                fontWeight={special ? '700' : '600'}
                textAnchor="middle"
                dy="0.35em"
              >
                {String(value)}
              </SvgText>
            );
          })}

          {needleTip ? (
            <Line
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={needleTip.x}
              y2={needleTip.y}
              stroke={colors.gaugeNeedle}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          ) : null}

          <Rect
            x={CENTER_X - 31}
            y={CENTER_Y - 22}
            width={62}
            height={48}
            fill={colors.card}
          />

          <SvgText
            x={CENTER_X}
            y={CENTER_Y - 2}
            fill={colors.mutedForeground}
            fontSize={34}
            fontWeight="700"
            textAnchor="middle"
            dy="0.32em"
          >
            {speedAvailable ? String(Math.round(speedKmh)) : '--'}
          </SvgText>

          <SvgText
            x={CENTER_X}
            y={CENTER_Y + 23}
            fill={colors.mutedForeground}
            fontSize={11}
            fontWeight="600"
            textAnchor="middle"
            dy="0.32em"
          >
            km/h
          </SvgText>
        </Svg>
      </View>

      <View
        style={[styles.progressTrack, { backgroundColor: colors.progressIdle }]}
        accessibilityLabel={`Progresso da viagem: ${progressLabel}`}
        testID="trip-progress-bar"
      >
        {progressAvailable && clampedPercent > 0 ? (
          <View
            style={[
              styles.progressFill,
              {
                width: `${clampedPercent}%`,
                backgroundColor: colors.primary,
                paddingRight: labelOnProgress ? 5 : 0,
              },
            ]}
          >
            {labelOnProgress ? (
              <Text style={[styles.progressLabel, { color: colors.primaryForeground }]}>
                {progressLabel}
              </Text>
            ) : null}
          </View>
        ) : null}
        <View style={styles.progressRemainder}>
          {!labelOnProgress ? (
            <Text style={[styles.progressLabel, { color: colors.primary }]}>
              {progressLabel}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    paddingHorizontal: 19,
    paddingTop: 14,
    paddingBottom: 16,
    marginBottom: 18,
    overflow: 'hidden',
  },
  headerLabel: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1.25,
    textAlign: 'center',
  },
  gaugeWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    marginBottom: 8,
  },
  progressTrack: {
    height: 22,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  progressRemainder: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingLeft: 5,
  },
  progressLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.2,
  },
});
