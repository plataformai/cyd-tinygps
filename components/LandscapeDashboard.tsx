import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Polygon, Text as SvgText } from 'react-native-svg';
import { SpeedometerGauge, TripProgressBar } from '@/components/SpeedometerCard';
import { useColors } from '@/hooks/useColors';
import { courseLabel, formatRemainingDistance } from '@/lib/heading';
import maneuverPreviews from '@/lib/maneuver-previews.json';
import type { Turn } from '@/lib/navigation';

type LandscapeDashboardProps = {
  speedKmh: number | null;
  heading: number | null;
  lastValidHeading: number | null;
  remainingMeters: number | null;
  tripPercent: number | null;
  liveTurn: Turn | null;
  onExitLandscape: () => void;
};

const COMPASS_SIZE = 112;
const COMPASS_CENTER = COMPASS_SIZE / 2;
const COMPASS_DISK_RADIUS = 32;
const COMPASS_LABEL_RADIUS = 45;
const CARDINALS = ['N', 'E', 'S', 'W'] as const;

function turnIcon(maneuver: Turn['maneuver']) {
  const icons: Partial<Record<Turn['maneuver'], keyof typeof MaterialCommunityIcons.glyphMap>> = {
    straight: 'arrow-up',
    slight_left: 'arrow-top-left',
    left: 'arrow-left',
    slight_right: 'arrow-top-right',
    right: 'arrow-right',
    uturn: 'keyboard-return',
    text: 'text-box-outline',
  };
  return icons[maneuver] ?? 'help-circle-outline';
}

export function LandscapeDashboard({
  speedKmh,
  heading,
  lastValidHeading,
  remainingMeters,
  tripPercent,
  liveTurn,
  onExitLandscape,
}: LandscapeDashboardProps) {
  const colors = useColors();
  const { width, height } = useWindowDimensions();
  const needsManualRotation = height > width;
  const activeHeading = heading !== null && Number.isFinite(heading) ? heading : null;
  const displayedHeading = activeHeading ?? lastValidHeading;
  const showingRememberedOnly = activeHeading === null && lastValidHeading !== null;
  const previewUri = liveTurn ? (maneuverPreviews as Record<string, string>)[liveTurn.maneuver] : undefined;

  const dashboardContent = (
    <View
      style={[
        styles.board,
        { backgroundColor: colors.background },
        needsManualRotation
          ? {
              width: height,
              height: width,
              transform: [{ rotate: '90deg' }],
            }
          : styles.boardFull,
      ]}
      testID="landscape-dashboard"
    >
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a tela vertical do PetitGPS"
          onPress={onExitLandscape}
          style={({ pressed }) => [styles.brandButton, { opacity: pressed ? 0.72 : 1 }]}
          testID="brand-landscape-toggle"
        >
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.brandMark}
            accessibilityLabel="PetitGPS"
          />
          <Text style={[styles.brandName, { color: colors.foreground }]}>PetitGPS</Text>
        </Pressable>
      </View>

      <View style={styles.panelsRow}>
        {/* Left column: Speedometer (wider) */}
        <View style={[styles.speedColumn, { backgroundColor: colors.card }]} testID="landscape-speedometer">
          <SpeedometerGauge
            speedKmh={speedKmh}
            width="100%"
            height="100%"
            maskColor={colors.card}
          />
        </View>

        {/* Center column: Compass (narrower) */}
        <View style={[styles.compassColumn, { backgroundColor: colors.card }]} testID="landscape-compass">
          <Svg width={COMPASS_SIZE} height={COMPASS_SIZE} viewBox={`0 0 ${COMPASS_SIZE} ${COMPASS_SIZE}`}>
            <Circle
              cx={COMPASS_CENTER}
              cy={COMPASS_CENTER}
              r={COMPASS_DISK_RADIUS}
              fill={colors.compassCircle}
            />
            <Polygon
              points={`${COMPASS_CENTER},${COMPASS_CENTER - 16} ${COMPASS_CENTER - 9},${COMPASS_CENTER + 12} ${COMPASS_CENTER},${COMPASS_CENTER + 7} ${COMPASS_CENTER + 9},${COMPASS_CENTER + 12}`}
              fill={colors.card}
            />
            {displayedHeading !== null
              ? CARDINALS.map((label, index) => {
                  const angleRad = ((index * 90 - displayedHeading) * Math.PI) / 180;
                  const x = COMPASS_CENTER + Math.sin(angleRad) * COMPASS_LABEL_RADIUS;
                  const y = COMPASS_CENTER - Math.cos(angleRad) * COMPASS_LABEL_RADIUS;
                  return (
                    <SvgText
                      key={label}
                      x={x}
                      y={y}
                      fill={colors.foreground}
                      fontSize={11}
                      fontWeight="700"
                      textAnchor="middle"
                      dy="0.35em"
                    >
                      {label}
                    </SvgText>
                  );
                })
              : null}
          </Svg>

          <Text
            style={[
              styles.compassHeading,
              { color: displayedHeading !== null ? colors.foreground : colors.mutedForeground },
            ]}
          >
            {courseLabel(displayedHeading)}
          </Text>
          {showingRememberedOnly ? (
            <Text style={[styles.lastCourseLabel, { color: colors.mutedForeground }]}>
              ULTIMO RUMO
            </Text>
          ) : null}

          <View style={styles.destinationBlock}>
            <Text style={[styles.destinationEyebrow, { color: colors.mutedForeground }]}>
              DESTINO
            </Text>
            <Text
              style={[
                styles.destinationValue,
                { color: remainingMeters !== null ? colors.foreground : colors.mutedForeground },
              ]}
            >
              {formatRemainingDistance(remainingMeters)}
            </Text>
          </View>
        </View>

        {/* Right column: Direction (wider) */}
        <View style={[styles.directionColumn, { backgroundColor: colors.card }]} testID="landscape-direction">
          <Text style={[styles.directionHeader, { color: colors.mutedForeground }]}>
            {liveTurn?.maneuver === 'text' ? 'ORIENTAÇÃO DO MAPS' : 'PRÓXIMA DIREÇÃO'}
          </Text>

          {!liveTurn ? (
            <View style={styles.directionWaiting}>
              <Text style={[styles.waitingTitle, { color: colors.mutedForeground }]}>Aguardando</Text>
              <Text style={[styles.waitingTitle, { color: colors.mutedForeground }]}>instrução</Text>
              <Text style={[styles.waitingSub, { color: colors.mutedForeground }]}>do Google Maps</Text>
            </View>
          ) : liveTurn.maneuver === 'text' ? (
            <View style={styles.directionBody}>
              <Text
                style={[styles.guidanceText, { color: colors.foreground }]}
                numberOfLines={4}
              >
                {liveTurn.road || liveTurn.label}
              </Text>
              <Text
                style={[
                  styles.directionDistance,
                  { color: liveTurn.distanceMeters !== null ? colors.foreground : colors.mutedForeground },
                ]}
              >
                {liveTurn.distanceMeters !== null ? `${liveTurn.distanceMeters} m` : '-- m'}
              </Text>
            </View>
          ) : (
            <View style={styles.directionBody}>
              {liveTurn.maneuver === 'merge' ? (
                <View style={styles.mergeBlock}>
                  <Text style={[styles.mergeText, { color: colors.primary }]}>SIGA NA</Text>
                  <Text style={[styles.mergeText, { color: colors.primary }]}>CONVERGÊNCIA</Text>
                </View>
              ) : previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.maneuverImage} resizeMode="contain" />
              ) : (
                <MaterialCommunityIcons
                  name={turnIcon(liveTurn.maneuver)}
                  size={68}
                  color={colors.primary}
                />
              )}
              <Text
                style={[
                  styles.directionDistance,
                  { color: liveTurn.distanceMeters !== null ? colors.foreground : colors.mutedForeground },
                ]}
              >
                {liveTurn.distanceMeters !== null ? `${liveTurn.distanceMeters} m` : '-- m'}
              </Text>
              {liveTurn.road ? (
                <Text
                  style={[styles.directionRoad, { color: colors.mutedForeground }]}
                  numberOfLines={2}
                >
                  {liveTurn.road}
                </Text>
              ) : null}
            </View>
          )}
        </View>
      </View>

      <View style={styles.progressFooter}>
        <TripProgressBar tripPercent={tripPercent} height={24} />
      </View>
    </View>
  );

  if (needsManualRotation) {
    return (
      <View style={[styles.rotatedHost, { backgroundColor: colors.background }]}>
        {dashboardContent}
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {dashboardContent}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  rotatedHost: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  board: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  boardFull: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 8,
  },
  brandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 36,
    paddingRight: 10,
  },
  brandMark: {
    width: 28,
    height: 28,
    borderRadius: 10,
  },
  brandName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  panelsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 0,
  },
  speedColumn: {
    flex: 1.35,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassColumn: {
    flex: 0.85,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionColumn: {
    flex: 1.35,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compassHeading: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginTop: 2,
    textAlign: 'center',
  },
  lastCourseLabel: {
    fontSize: 8,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.7,
    marginTop: 2,
    textAlign: 'center',
  },
  destinationBlock: {
    alignItems: 'center',
    marginTop: 10,
  },
  destinationEyebrow: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1,
  },
  destinationValue: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    marginTop: 2,
  },
  directionHeader: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  directionWaiting: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingTitle: {
    fontSize: 18,
    lineHeight: 23,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  waitingSub: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    marginTop: 6,
    textAlign: 'center',
  },
  directionBody: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  maneuverImage: {
    width: 74,
    height: 74,
  },
  mergeBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  mergeText: {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  guidanceText: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  directionDistance: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  directionRoad: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  progressFooter: {
    marginTop: 10,
  },
});
