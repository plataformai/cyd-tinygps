import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Image,
  Linking,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useColors } from '@/hooks/useColors';
import { BeeLineAndroid } from '@/modules/beeline-android';
import { makeNavigationCommand, parseMapsInstruction, type Turn } from '@/lib/navigation';
import { makeSpeedCommand } from '@/lib/speed';
import { gpsCourse, makeHeadingCommand, courseLabel, formatRemainingDistance } from '@/lib/heading';
import { SPEED_TASK_NAME } from '@/lib/speed-task';
import {
  initialTripProgressState,
  tripProgressPercent,
  updateTripProgress,
} from '@/lib/trip-progress';
import { ArrowCapturePanel } from '@/components/ArrowCapturePanel';
import { LandscapeDashboard } from '@/components/LandscapeDashboard';
import { ManeuverCatalogPanel } from '@/components/ManeuverCatalogPanel';
import { SpeedometerCard } from '@/components/SpeedometerCard';
import { type Maneuver, maneuvers } from '@/lib/maneuvers';
import maneuverPreviews from '@/lib/maneuver-previews.json';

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

function KeepAwakeWhileActive() {
  useKeepAwake('petitgps-foreground');
  return null;
}

export default function HomeScreen() {
  const colors = useColors();
  const [appIsActive, setAppIsActive] = useState(AppState.currentState === 'active');
  const [connectionState, setConnectionState] = useState('disconnected');
  const [connectionMessage, setConnectionMessage] = useState('Desconectado');
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [liveTurn, setLiveTurn] = useState<Turn | null>(null);
  const [notificationStatus, setNotificationStatus] = useState('Ainda não recebi uma notificação do Google Maps.');
  const [mapsReadState, setMapsReadState] = useState<'waiting' | 'disabled' | 'missing' | 'unsupported' | 'ready' | 'error'>('waiting');
  const [operationError, setOperationError] = useState('');
  const [speedKmh, setSpeedKmh] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [lastValidHeading, setLastValidHeading] = useState<number | null>(null);
  const [landscapeMode, setLandscapeMode] = useState(false);
  const [remainingMeters, setRemainingMeters] = useState<number | null>(null);
  const [tripPercent, setTripPercent] = useState<number | null>(null);
  const [speedTracking, setSpeedTracking] = useState(false);
  const [speedError, setSpeedError] = useState('');
  const [iconTesting, setIconTesting] = useState(false);
  const iconTestingRef = useRef(false);
  const lastNotificationRef = useRef('');
  const sentInstructionRef = useRef('');
  const lastSpeedFixAtRef = useRef(0);
  const lastCourseFixAtRef = useRef(0);
  const backgroundSpeedTaskRef = useRef(false);
  const tripProgressRef = useRef(initialTripProgressState());
  const isConnected = connectionState === 'connected';
  const notificationNotParsed = mapsReadState === 'unsupported';
  const notificationNotReceived = mapsReadState === 'missing';

  const applyRouteRemaining = useCallback((meters: number | null, now = Date.now()) => {
    const available = meters !== null && Number.isFinite(meters) && meters >= 0;
    const nextMeters = available ? meters : null;
    setRemainingMeters(nextMeters);
    tripProgressRef.current = updateTripProgress(
      tripProgressRef.current,
      nextMeters ?? 0,
      available,
      now,
    );
    setTripPercent(tripProgressPercent(tripProgressRef.current, nextMeters ?? 0, available));
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!BeeLineAndroid.available) return;
    try {
      const enabled = await BeeLineAndroid.isNotificationAccessEnabled();
      setNotificationEnabled(enabled);
      const now = Date.now();
      const route = enabled ? await BeeLineAndroid.getRouteSummary() : null;
      applyRouteRemaining(route && route.validUntil > now ? route.remainingMeters : null, now);
      if (!enabled) {
        lastNotificationRef.current = '';
        setMapsReadState('disabled');
        setLiveTurn(null);
        setNotificationStatus('Ative o acesso às notificações para receber instruções.');
        return;
      }
      const notification = await BeeLineAndroid.getLatestNotification();
      if (!notification) {
        lastNotificationRef.current = '';
        setMapsReadState('missing');
        setLiveTurn(null);
        setNotificationStatus('Nenhuma notificação do Maps recebida. Com uma rota ativa, confira a central de notificações do celular.');
        return;
      }
      const key = JSON.stringify([
        notification.postedAt, notification.title, notification.text,
        notification.bigText, notification.subText, notification.textLines,
        notification.iconManeuver,
      ]);
      if (key === lastNotificationRef.current) return;
      lastNotificationRef.current = key;
      const parsed = parseMapsInstruction(notification);
      setMapsReadState(parsed ? 'ready' : 'unsupported');
      setLiveTurn(parsed);
      setNotificationStatus(iconTestingRef.current ? 'TESTE DE BANCADA: envio automático de manobras pausado.' : parsed
        ? `Instrução recebida do Maps às ${new Date(notification.postedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
        : 'O Maps publicou uma notificação sem manobra compatível.');
    } catch (error) {
      applyRouteRemaining(null);
      setMapsReadState('error');
      setOperationError(error instanceof Error ? error.message : 'Falha ao ler notificações do Android.');
    }
  }, [applyRouteRemaining]);

  useEffect(() => {
    const subscription = BeeLineAndroid.available
      ? BeeLineAndroid.addConnectionListener((event) => {
          setConnectionState(event.state);
          setConnectionMessage(event.message);
          if (event.state !== 'connected') sentInstructionRef.current = '';
          if (event.state !== 'connected') {
            iconTestingRef.current = false;
            setIconTesting(false);
          }
          if (event.state === 'error') setOperationError(event.message);
          else setOperationError('');
        })
      : undefined;
    const mapsSubscription = BeeLineAndroid.available
      ? BeeLineAndroid.addMapsNotificationListener(() => void refreshNotifications())
      : undefined;
    void refreshNotifications();
    const interval = setInterval(() => void refreshNotifications(), 1500);
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      const isActive = state === 'active';
      setAppIsActive(isActive);
      if (isActive) void refreshNotifications();
    });
    return () => {
      clearInterval(interval);
      appStateSubscription.remove();
      subscription?.remove();
      mapsSubscription?.remove();
    };
  }, [refreshNotifications]);

  useEffect(() => {
    if (!isConnected || !liveTurn || !BeeLineAndroid.available || iconTestingRef.current) return;
    const key = `${liveTurn.maneuver}:${liveTurn.distanceMeters}:${liveTurn.road}`;
    if (sentInstructionRef.current === key) return;
    sentInstructionRef.current = key;
    Promise.resolve().then(() => BeeLineAndroid.writeCommand(makeNavigationCommand(liveTurn)))
      .then(() => setNotificationStatus('Instrução do Maps enviada ao ESP32.'))
      .catch((error: unknown) => {
        sentInstructionRef.current = '';
        setOperationError(error instanceof Error ? error.message : 'Falha ao enviar instrução BLE.');
      });
  }, [isConnected, liveTurn, iconTesting]);

  const changeIconTesting = async (enabled: boolean) => {
    if (enabled) {
      if (!isConnected) throw new Error('Conecte a ESP32 antes de testar.');
      iconTestingRef.current = true;
      setIconTesting(true);
      setNotificationStatus('TESTE DE BANCADA: envio automático de manobras pausado.');
    } else {
      // Keep automatic forwarding paused until real guidance or a neutral
      // waiting screen replaces the last test on the physical display.
      if (isConnected) {
        await BeeLineAndroid.writeCommand(makeNavigationCommand(liveTurn ?? {
          maneuver: 'text', label: 'Aguardando Maps', distanceMeters: null, road: 'Aguardando orientacao do Maps',
        }));
      }
      sentInstructionRef.current = '';
      iconTestingRef.current = false;
      setIconTesting(false);
    }
  };

  const sendIconTest = async (id: Maneuver) => {
    if (!isConnected || !iconTestingRef.current) throw new Error('Ative o teste com a ESP32 conectada.');
    await BeeLineAndroid.writeCommand(makeNavigationCommand({
      maneuver: id, label: maneuvers[id].label, distanceMeters: 350, road: 'TESTE DE BANCADA',
    }));
  };

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const lock = landscapeMode
      ? ScreenOrientation.OrientationLock.LANDSCAPE_LEFT
      : ScreenOrientation.OrientationLock.PORTRAIT_UP;
    void ScreenOrientation.lockAsync(lock).catch(() => undefined);
  }, [landscapeMode]);

  useEffect(() => {
    let mounted = true;
    if (Platform.OS !== 'android' || !BeeLineAndroid.available) return () => { mounted = false; };
    Location.hasStartedLocationUpdatesAsync(SPEED_TASK_NAME)
      .then((started) => {
        if (!mounted) return;
        backgroundSpeedTaskRef.current = started;
        if (started) setSpeedTracking(true);
      })
      .catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    let subscription: Location.LocationSubscription | undefined;
    if (!speedTracking) {
      return () => {
        mounted = false;
      };
    }

    const staleCheck = setInterval(() => {
      if (Date.now() - lastSpeedFixAtRef.current > 10_000) setSpeedKmh(null);
      if (Date.now() - lastCourseFixAtRef.current > 5000) setHeading(null);
    }, 1000);

    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 1000, distanceInterval: 0 },
      (location) => {
        const fresh = Date.now() - location.timestamp <= 10_000;
        const metersPerSecond = location.coords.speed;
        const valid = fresh && metersPerSecond !== null && metersPerSecond >= 0;
        const nextSpeed = valid ? metersPerSecond * 3.6 : null;
        const course = gpsCourse(location);
        lastSpeedFixAtRef.current = valid ? location.timestamp : 0;
        setSpeedKmh(nextSpeed);
        setHeading(course);
        if (course !== null) setLastValidHeading(course);
        lastCourseFixAtRef.current = course === null ? 0 : location.timestamp;
        if (BeeLineAndroid.available && isConnected && !backgroundSpeedTaskRef.current) {
          void BeeLineAndroid.writeCommand(makeSpeedCommand(nextSpeed, location.timestamp)).catch(() => undefined);
          void BeeLineAndroid.writeCommand(makeHeadingCommand(course, location.timestamp)).catch(() => undefined);
        }
      },
    ).then((watcher) => {
      if (mounted) subscription = watcher;
      else watcher.remove();
    }).catch((error: unknown) => {
      setSpeedError(error instanceof Error ? error.message : 'Não foi possível ler a velocidade do GPS.');
      setSpeedTracking(false);
    });

    return () => {
      mounted = false;
      clearInterval(staleCheck);
      subscription?.remove();
    };
  }, [speedTracking, isConnected]);

  const toggleSpeedTracking = async () => {
    setSpeedError('');
    try {
      if (speedTracking) {
        if (Platform.OS === 'android' && BeeLineAndroid.available) {
          if (await Location.hasStartedLocationUpdatesAsync(SPEED_TASK_NAME)) {
            await Location.stopLocationUpdatesAsync(SPEED_TASK_NAME);
          }
        }
        backgroundSpeedTaskRef.current = false;
        setSpeedTracking(false);
        setSpeedKmh(null);
        setHeading(null);
        lastSpeedFixAtRef.current = 0;
        lastCourseFixAtRef.current = 0;
        if (BeeLineAndroid.available && isConnected) {
          await Promise.all([
            BeeLineAndroid.writeCommand(makeSpeedCommand(null)),
            BeeLineAndroid.writeCommand(makeHeadingCommand(null)),
          ]).catch(() => undefined);
        }
        return;
      }

      const foreground = await Location.requestForegroundPermissionsAsync();
      if (!foreground.granted) {
        setSpeedError('Permita o acesso à localização durante o uso para ler a velocidade.');
        if (Platform.OS !== 'web' && !foreground.canAskAgain) {
          Alert.alert(
            'Localização bloqueada',
            'Habilite a permissão de localização nas configurações do PetitGPS.',
            [
              { text: 'Agora não', style: 'cancel' },
              { text: 'Abrir configurações', onPress: () => Linking.openSettings().catch(() => undefined) },
            ],
          );
        }
        return;
      }

      let backgroundStarted = false;
      if (Platform.OS === 'android' && BeeLineAndroid.available) {
        const background = await Location.requestBackgroundPermissionsAsync().catch(() => ({ granted: false }));
        let notificationsGranted = true;
        if (background.granted && Number(Platform.Version) >= 33) {
          const notificationPermission = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          notificationsGranted = notificationPermission === PermissionsAndroid.RESULTS.GRANTED;
        }
        if (background.granted && notificationsGranted) {
          const alreadyStarted = await Location.hasStartedLocationUpdatesAsync(SPEED_TASK_NAME);
          if (!alreadyStarted) {
            await Location.startLocationUpdatesAsync(SPEED_TASK_NAME, {
              accuracy: Location.Accuracy.High,
              timeInterval: 1000,
              distanceInterval: 0,
              foregroundService: {
                notificationTitle: 'PetitGPS atualizando GPS',
                notificationBody: 'Velocidade e rumo GPS atualizados pelo PetitGPS.',
                killServiceOnDestroy: false,
              },
            });
          }
          backgroundStarted = true;
        }
      }

      backgroundSpeedTaskRef.current = backgroundStarted;
      setSpeedTracking(true);
    } catch (error) {
      setSpeedError(error instanceof Error ? error.message : 'Não foi possível iniciar a captura de velocidade.');
    }
  };

  const showNotificationSteps = async () => {
    if (!BeeLineAndroid.available) {
      Alert.alert('Build Android necessária', 'O acesso às notificações requer o app Android nativo. Expo Go e o preview web não incluem esse serviço.');
      return;
    }
    if (notificationEnabled) {
      Alert.alert('Acesso ativo', 'PetitGPS pode ler o texto das notificações publicadas pelo Maps. O Android não expõe dados internos da rota.');
      return;
    }
    Alert.alert(
      'Permita o acesso às notificações',
      'O Android solicitará autorização especial para o PetitGPS. O listener lê apenas o texto publicado nas notificações do Google Maps; não acessa dados privados nem a rota interna.',
      [
        { text: 'Agora não', style: 'cancel' },
        {
          text: 'Abrir ajustes',
          onPress: async () => {
            try {
              await BeeLineAndroid.openNotificationAccessSettings();
            } catch (error) {
              setOperationError(error instanceof Error ? error.message : 'Não foi possível abrir os ajustes.');
            }
          },
        },
      ],
    );
  };

  const connectDevice = async () => {
    if (!BeeLineAndroid.available) {
      Alert.alert('Build Android necessária', 'A conexão BLE requer uma build nativa Android com o módulo do PetitGPS. Não funciona no preview web ou Expo Go.');
      return;
    }
    setOperationError('');
    try {
      const permissions = Number(Platform.Version) >= 31
        ? [PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN, PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT]
        : [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
      const result = await PermissionsAndroid.requestMultiple(permissions);
      if (permissions.some((permission) => result[permission] !== PermissionsAndroid.RESULTS.GRANTED)) {
        setOperationError('Permissão Bluetooth negada. Conceda a permissão e tente novamente.');
        Alert.alert('Permissão necessária', 'Permita Bluetooth (e localização em Android 11 ou anterior) nas permissões do app.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Abrir ajustes', onPress: () => Linking.openSettings().catch(() => undefined) },
        ]);
        return;
      }
      await Haptics.selectionAsync();
      await BeeLineAndroid.scanAndConnect();
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Falha ao conectar ao ESP32.';
      setOperationError(detail);
    }
  };

  if (landscapeMode) {
    return (
      <>
        {Platform.OS === 'android' && appIsActive ? <KeepAwakeWhileActive /> : null}
        <LandscapeDashboard
          speedKmh={speedKmh}
          heading={heading}
          lastValidHeading={lastValidHeading}
          remainingMeters={remainingMeters}
          tripPercent={tripPercent}
          liveTurn={liveTurn}
          onExitLandscape={() => setLandscapeMode(false)}
        />
      </>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {Platform.OS === 'android' && appIsActive ? <KeepAwakeWhileActive /> : null}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        style={Platform.OS === 'web' ? styles.webScroll : undefined}
      >
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir painel horizontal do PetitGPS"
            onPress={() => setLandscapeMode(true)}
            style={({ pressed }) => [styles.brand, { opacity: pressed ? 0.72 : 1 }]}
            testID="brand-landscape-toggle"
          >
            <Image
              source={require('@/assets/images/icon.png')}
              style={styles.brandMark}
              accessibilityLabel="PetitGPS"
            />
            <View>
              <Text style={[styles.brandName, { color: '#ffffff' }]}>PetitGPS</Text>
              <Text style={[styles.brandCaption, { color: '#9e9e9e' }]}>NAVEGADOR ESP32</Text>
            </View>
          </Pressable>
          <View
            style={[
              styles.previewPill,
              { backgroundColor: isConnected ? colors.accent : colors.secondary },
            ]}
          >
            <View
              accessibilityLabel={isConnected ? 'PetitGPS ESP32 conectado' : 'PetitGPS ESP32 desconectado'}
              style={[
                styles.statusDot,
                {
                  backgroundColor: isConnected
                    ? colors.accentForeground
                    : connectionState === 'searching' || connectionState === 'connecting'
                      ? colors.primary
                      : colors.mutedForeground,
                },
              ]}
              testID="ble-status-indicator"
            />
            <Text
              style={[
                styles.previewText,
                { color: isConnected ? colors.accentForeground : colors.mutedForeground },
              ]}
            >
              {BeeLineAndroid.available ? 'ANDROID' : 'BUILD NATIVA'}
            </Text>
          </View>
        </View>

        <SpeedometerCard speedKmh={speedKmh} tripPercent={tripPercent} />

        <View style={styles.turnHeader}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PRÓXIMA INSTRUÇÃO</Text>
          <View style={[styles.examplePill, { borderColor: colors.border }]}>
            <Text style={[styles.exampleText, { color: colors.mutedForeground }]}>{liveTurn ? 'MAPS' : 'AGUARDANDO'}</Text>
          </View>
        </View>

        <View style={[styles.turnCard, { backgroundColor: colors.card }]}>
          {liveTurn ? (
            <>
              <View style={styles.turnTopLine}>
                <View style={styles.turnInstruction}>
                  {(maneuverPreviews as Record<string, string>)[liveTurn.maneuver]
                    ? <Image source={{ uri: (maneuverPreviews as Record<string, string>)[liveTurn.maneuver] }} style={{ width: 48, height: 48 }} />
                    : <MaterialCommunityIcons name={turnIcon(liveTurn.maneuver)} size={40} color={colors.primary} />}
                  <Text style={[styles.turnLabel, { color: colors.cardForeground }]}>{liveTurn.label}</Text>
                </View>
                {liveTurn.maneuver !== 'text' && <View style={styles.distanceBlock}>
                  <Text style={[styles.distance, { color: colors.cardForeground }]}>{liveTurn.distanceMeters ?? '—'}</Text>
                  <Text style={[styles.distanceUnit, { color: colors.mutedForeground }]}>METROS</Text>
                </View>}
              </View>
              <View style={[styles.roadRow, { borderTopColor: colors.border }]}>
                <Feather name={liveTurn.maneuver === 'text' ? 'info' : 'corner-up-right'} size={15} color={colors.primary} />
                <Text style={[styles.roadText, { color: colors.cardForeground }]}>{liveTurn.road || 'Via não informada'}</Text>
              </View>
              {liveTurn.maneuver === 'text' && (
                <>
                  {liveTurn.distanceMeters !== null && (
                    <View style={styles.textDistanceBlock}>
                      <Text style={[styles.textDistance, { color: colors.cardForeground }]}>
                        {liveTurn.distanceMeters} m
                      </Text>
                      <Text style={[styles.distanceUnit, { color: colors.mutedForeground }]}>
                        ATÉ A ORIENTAÇÃO
                      </Text>
                    </View>
                  )}
                  <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
                    O Maps informou uma orientação textual, sem manobra identificada.
                  </Text>
                </>
              )}
            </>
          ) : (
            <View style={styles.emptyInstruction}>
              <MaterialCommunityIcons name="map-marker-path" size={34} color={colors.primary} />
              <Text style={[styles.turnLabel, { color: colors.cardForeground }]}>
                {notificationNotParsed
                  ? 'Notificação do Maps não reconhecida'
                  : notificationNotReceived
                    ? 'Aguardando instrução do Maps'
                    : 'Inicie uma rota no Google Maps'}
              </Text>
              <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
                {notificationNotParsed
                  ? 'O Android entregou uma notificação, mas o app não identificou a manobra.'
                  : notificationNotReceived
                    ? 'Com uma rota ativa, confira se o Maps publicou uma notificação na central do celular.'
                    : 'A próxima manobra compatível aparecerá aqui.'}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.telemetryRow}>
          <View style={styles.telemetryCell} testID="telemetry-speed">
            <Text style={[styles.telemetryLabel, { color: colors.mutedForeground }]}>VELOCIDADE</Text>
            <Text style={[styles.telemetryValue, { color: colors.foreground }]}>
              {speedKmh === null ? '—' : Math.round(speedKmh)}
              <Text style={styles.telemetryUnit}> km/h</Text>
            </Text>
          </View>
          <View style={styles.telemetryCell}>
            <Text style={[styles.telemetryLabel, { color: colors.mutedForeground }]}>RUMO GPS</Text>
            <Text style={[styles.telemetryValue, { color: colors.foreground }]}>{courseLabel(heading)}</Text>
          </View>
          <View style={styles.telemetryDestination}>
            <Text style={[styles.telemetryLabel, { color: colors.mutedForeground }]}>RESTANTE AO DESTINO</Text>
            <Text style={[styles.telemetryValue, { color: colors.foreground }]}>{formatRemainingDistance(remainingMeters)}</Text>
          </View>
        </View>
        <Text style={[styles.demoNote, { color: colors.mutedForeground }]}>
          {notificationStatus}
        </Text>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PREPARAÇÃO</Text>
          <Text style={[styles.progressText, { color: colors.mutedForeground }]}>{notificationEnabled ? '1 DE 2 · ATIVO' : '1 DE 2'}</Text>
        </View>

        <View style={[styles.connectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.connectionTop}>
            <View style={[styles.bluetoothIcon, { backgroundColor: colors.accent }]}>
              <Feather name="bluetooth" size={19} color={colors.accentForeground} />
            </View>
            <View style={styles.connectionCopy}>
              <Text style={[styles.cardEyebrow, { color: colors.mutedForeground }]}>DISPOSITIVO</Text>
              <Text style={[styles.connectionTitle, { color: colors.foreground }]}>{connectionMessage}</Text>
            </View>
            <View style={[styles.offlinePill, { backgroundColor: isConnected ? colors.accent : colors.secondary }]}>
              <Text style={[styles.offlineText, { color: isConnected ? colors.accentForeground : colors.mutedForeground }]}>
                {isConnected ? 'ONLINE' : connectionState === 'searching' || connectionState === 'connecting' ? 'BUSCANDO' : 'OFFLINE'}
              </Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
            {BeeLineAndroid.available
              ? 'BLE ativo. Mantenha a placa ligada e próxima do telefone.'
              : 'O preview web não acessa Bluetooth. Use uma build nativa Android, não o Expo Go.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={connectionState === 'searching' || connectionState === 'connecting'}
            onPress={() => {
              if (isConnected) {
                void BeeLineAndroid.disconnect();
              } else {
                void connectDevice();
              }
            }}
            style={({ pressed }) => [
              styles.primaryAction,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.75 : 1 },
            ]}
            testID="ble-connect"
          >
            <Feather name={isConnected ? 'bluetooth' : 'search'} size={16} color={colors.secondaryForeground} />
            <Text style={[styles.primaryActionText, { color: colors.secondaryForeground }]}>
              {isConnected ? 'Desconectar ESP32' : connectionState === 'searching' || connectionState === 'connecting' ? 'Procurando PetitGPS…' : 'Conectar PetitGPS-ESP32'}
            </Text>
          </Pressable>
          {operationError ? (
            <Text accessibilityRole="alert" style={[styles.errorText, { color: colors.destructive }]}>{operationError}</Text>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={showNotificationSteps}
          style={({ pressed }) => [
            styles.setupRow,
            { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.72 : 1 },
          ]}
          testID="notification-access"
        >
          <View style={[styles.setupIcon, { backgroundColor: colors.accent }]}>
            <Feather name="bell" size={18} color={colors.accentForeground} />
          </View>
          <View style={styles.setupCopy}>
            <Text style={[styles.setupTitle, { color: colors.foreground }]}>Acesso ao Google Maps</Text>
            <Text style={[styles.setupDetail, { color: colors.mutedForeground }]}>
              {notificationEnabled ? 'Acesso às notificações autorizado' : 'Autorize o listener nas configurações Android'}
            </Text>
          </View>
          <Feather name={notificationEnabled ? 'check' : 'chevron-right'} size={19} color={colors.mutedForeground} />
        </Pressable>

        <View style={[styles.speedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.speedReadout}>
            <View style={[styles.speedIcon, { backgroundColor: colors.accent }]}>
              <Feather name="compass" size={19} color={colors.accentForeground} />
            </View>
            <Text style={[styles.cardEyebrow, styles.speedTitle, { color: colors.mutedForeground }]}>
              GPS · VELOCIDADE E RUMO
            </Text>
          </View>
          <Text style={[styles.speedStatus, { color: speedError ? colors.destructive : colors.mutedForeground }]}>
            {speedError || (speedTracking
              ? isConnected
                ? 'GPS ativo; transmissão contínua para a placa.'
                : 'GPS ativo; velocidade e rumo exibidos no app. Conecte a ESP32 para transmiti-los.'
              : isConnected
                ? 'Ative para enviar velocidade e rumo enquanto navega.'
                : 'Ative para exibir velocidade e rumo no app; a ESP32 é opcional.')}
          </Text>
          <Text style={[styles.setupDetail, { color: colors.mutedForeground }]}>
            O rumo exige deslocamento a partir de 5,4 km/h e precisão GPS de até 35 m. Parado ou sem leitura confiável, aparece —.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void toggleSpeedTracking()}
            style={({ pressed }) => [
              styles.speedAction,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.76 : 1 },
            ]}
            testID="speed-tracking-toggle"
          >
            <Feather name={speedTracking ? 'pause' : 'map-pin'} size={15} color={colors.secondaryForeground} />
            <Text style={[styles.primaryActionText, { color: colors.secondaryForeground }]}>
              {speedTracking ? 'Parar GPS' : 'Ativar GPS: velocidade e rumo'}
            </Text>
          </Pressable>
        </View>

        {iconTesting && (
          <Pressable
            accessibilityRole="button"
            onPress={() => void changeIconTesting(false).catch(error => setOperationError(String(error)))}
            style={[styles.connectionCard, { backgroundColor: colors.accent, borderColor: colors.border }]}
          >
            <Text style={[styles.cardEyebrow, { color: colors.accentForeground }]}>TESTE DE BANCADA ATIVO</Text>
            <Text style={[styles.footerText, { color: colors.accentForeground }]}>Manobras automáticas pausadas. Toque aqui para encerrar.</Text>
          </Pressable>
        )}
        <ArrowCapturePanel />
        <ManeuverCatalogPanel connected={isConnected} testing={iconTesting} onTestingChange={changeIconTesting} onSend={sendIconTest} />

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Feather name="shield" size={14} color={colors.mutedForeground} />
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            O app recebe somente o conteúdo que o Android publica nas notificações do Maps. Algumas instruções podem não incluir manobra, distância ou via.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  telemetryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 14 },
  telemetryCell: { flex: 1, minWidth: 0 },
  telemetryDestination: { flex: 1.4, minWidth: 0 },
  telemetryLabel: { fontSize: 9, fontFamily: 'Inter_600SemiBold', lineHeight: 13 },
  telemetryUnit: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  telemetryValue: { fontSize: 17, fontFamily: 'Inter_600SemiBold', marginTop: 4 },
  safe: { flex: 1 },
  webScroll: { flex: 1, paddingTop: 67, paddingBottom: 34 },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 12, paddingBottom: 34 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 25 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 40, height: 40, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 20, lineHeight: 22, fontFamily: 'Inter_700Bold', letterSpacing: -0.8 },
  brandCaption: { fontSize: 9, lineHeight: 13, letterSpacing: 1.4, fontFamily: 'Inter_600SemiBold' },
  previewPill: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 30, paddingHorizontal: 11, paddingVertical: 7 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  previewText: { fontSize: 10, fontFamily: 'Inter_700Bold', letterSpacing: 0.9 },
  connectionCard: { borderWidth: 1, borderRadius: 20, padding: 16, marginBottom: 9 },
  connectionTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  bluetoothIcon: { width: 39, height: 39, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  connectionCopy: { flex: 1, gap: 3 },
  cardEyebrow: { fontSize: 9, fontFamily: 'Inter_600SemiBold', letterSpacing: 1 },
  connectionTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  offlinePill: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  offlineText: { fontSize: 9, fontFamily: 'Inter_700Bold', letterSpacing: 0.8 },
  divider: { height: 1, marginVertical: 13 },
  helperText: { fontSize: 12, lineHeight: 18, fontFamily: 'Inter_400Regular' },
  primaryAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 13, minHeight: 46, paddingHorizontal: 14, marginTop: 14 },
  primaryActionText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  errorText: { fontSize: 11, lineHeight: 16, fontFamily: 'Inter_500Medium', marginTop: 10 },
  turnHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionLabel: { fontSize: 10, fontFamily: 'Inter_700Bold', letterSpacing: 1.25 },
  examplePill: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4 },
  exampleText: { fontSize: 9, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  turnCard: { borderRadius: 22, padding: 19, paddingBottom: 0, overflow: 'hidden' },
  turnTopLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 98 },
  turnInstruction: { flex: 1, gap: 9, paddingRight: 8 },
  emptyInstruction: { minHeight: 158, alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 22 },
  emptyHint: { fontSize: 11, lineHeight: 16, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  turnLabel: { fontSize: 17, lineHeight: 22, fontFamily: 'Inter_600SemiBold' },
  distanceBlock: { alignItems: 'flex-end', justifyContent: 'center' },
  distance: { fontSize: 44, lineHeight: 49, letterSpacing: -2, fontFamily: 'Inter_700Bold' },
  distanceUnit: { fontSize: 9, letterSpacing: 1.2, fontFamily: 'Inter_600SemiBold', marginTop: 1 },
  textDistanceBlock: { alignItems: 'flex-start', marginTop: 8, marginLeft: 18 },
  textDistance: { fontSize: 28, lineHeight: 34, letterSpacing: -1, fontFamily: 'Inter_700Bold' },
  roadRow: { minHeight: 52, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 17 },
  roadText: { flex: 1, fontSize: 12, fontFamily: 'Inter_500Medium' },
  demoNote: { fontSize: 11, lineHeight: 16, marginTop: 8, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 },
  progressText: { fontSize: 10, fontFamily: 'Inter_500Medium', letterSpacing: 0.7 },
  setupRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 17, padding: 13, gap: 11 },
  setupIcon: { width: 37, height: 37, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  setupCopy: { flex: 1, gap: 3 },
  setupTitle: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  setupDetail: { fontSize: 11, lineHeight: 15, fontFamily: 'Inter_400Regular' },
  speedCard: { borderWidth: 1, borderRadius: 17, padding: 14, marginTop: 8 },
  speedReadout: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  speedIcon: { width: 37, height: 37, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  speedTitle: { flex: 1 },
  speedStatus: { fontSize: 11, lineHeight: 16, fontFamily: 'Inter_400Regular', marginTop: 6 },
  speedAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, minHeight: 42, paddingHorizontal: 12, marginTop: 11 },
  footer: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderTopWidth: 1, paddingTop: 14, marginTop: 20 },
  footerText: { flex: 1, fontSize: 10, lineHeight: 15, fontFamily: 'Inter_400Regular' },
});
