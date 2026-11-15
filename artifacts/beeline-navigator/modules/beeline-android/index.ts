import { requireNativeModule, type EventSubscription } from 'expo';

export type MapsNotification = {
  packageName: string;
  title: string;
  text: string;
  bigText: string;
  subText: string;
  textLines?: string;
  postedAt: number;
  iconManeuver?: 'straight' | 'left' | 'right' | null;
};

export type ArrowCaptureLabel =
  | 'straight' | 'slight_left' | 'left' | 'slight_right' | 'right' | 'uturn' | 'roundabout' | 'unknown';
export type ArrowCaptureSample = {
  id: string;
  mask: string;
  maskSize: 24;
  imageUri: string;
  maneuver: 'straight' | 'left' | 'right' | null;
  label: ArrowCaptureLabel | null;
  count: number;
  firstSeen: number;
  lastSeen: number;
  postedAt: number;
  lastPostedAt?: number;
  title: string;
  text: string;
  bigText: string;
  subText: string;
};
export type ArrowCapture = {
  schemaVersion?: number;
  startedAt?: number;
  expiresAt?: number;
  active: boolean;
  expired?: boolean;
  limitReached?: boolean;
  samples: ArrowCaptureSample[];
};

type BeeLineNativeModule = {
  isNotificationAccessEnabled(): Promise<boolean>;
  openNotificationAccessSettings(): Promise<void>;
  getLatestNotification(): Promise<MapsNotification | null>;
  getRouteSummary(): Promise<{ remainingMeters: number | null; validUntil: number }>;
  scanAndConnect(): Promise<void>;
  writeCommand(command: string): Promise<void>;
  disconnect(): Promise<void>;
  getArrowCapture(): Promise<string>;
  startArrowCapture(): Promise<string>;
  stopArrowCapture(): Promise<string>;
  labelArrowCaptureSample(id: string, label: ArrowCaptureLabel): Promise<string>;
  clearArrowCapture(): Promise<void>;
  shareArrowCapture(): Promise<void>;
  addListener(eventName: 'onConnectionStateChange', listener: (event: ConnectionEvent) => void): EventSubscription;
  addListener(eventName: 'onMapsNotification', listener: (event: MapsNotification) => void): EventSubscription;
};

export type ConnectionEvent = { state: string; message: string };
let nativeModule: BeeLineNativeModule | undefined;
try {
  nativeModule = requireNativeModule<BeeLineNativeModule>('BeeLineAndroid');
} catch {
  // Web, Expo Go, and non-custom Android builds do not include this native module.
}

function requireAndroidModule(): BeeLineNativeModule {
  if (!nativeModule) {
    throw new Error('A integração PetitGPS requer uma build nativa Android; ela não funciona no preview web ou Expo Go.');
  }
  return nativeModule;
}

export const BeeLineAndroid = {
  available: Boolean(nativeModule),
  isNotificationAccessEnabled: () => requireAndroidModule().isNotificationAccessEnabled(),
  openNotificationAccessSettings: () => requireAndroidModule().openNotificationAccessSettings(),
  getLatestNotification: () => requireAndroidModule().getLatestNotification(),
  getRouteSummary: () => requireAndroidModule().getRouteSummary(),
  getArrowCapture: async () => JSON.parse(await requireAndroidModule().getArrowCapture()) as ArrowCapture,
  startArrowCapture: async () => JSON.parse(await requireAndroidModule().startArrowCapture()) as ArrowCapture,
  stopArrowCapture: async () => JSON.parse(await requireAndroidModule().stopArrowCapture()) as ArrowCapture,
  labelArrowCaptureSample: async (id: string, label: ArrowCaptureLabel) =>
    JSON.parse(await requireAndroidModule().labelArrowCaptureSample(id, label)) as ArrowCapture,
  clearArrowCapture: () => requireAndroidModule().clearArrowCapture(),
  shareArrowCapture: () => requireAndroidModule().shareArrowCapture(),
  scanAndConnect: () => requireAndroidModule().scanAndConnect(),
  writeCommand: (command: string) => requireAndroidModule().writeCommand(command),
  disconnect: () => requireAndroidModule().disconnect(),
  addConnectionListener: (listener: (event: ConnectionEvent) => void) => {
    requireAndroidModule();
    return nativeModule!.addListener('onConnectionStateChange', listener);
  },
  addMapsNotificationListener: (listener: (event: MapsNotification) => void) => {
    return requireAndroidModule().addListener('onMapsNotification', listener);
  },
};
