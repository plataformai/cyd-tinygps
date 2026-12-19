/**
 * PetitGPS night palette, shared by every screen regardless of phone theme.
 * Background and amber match the ESP32 RGB565 colors (0x2104 / 0xF6A8).
 */
const night = {
  text: '#dedede',
  tint: '#f7d742',
  background: '#212021',
  foreground: '#dedede',
  card: '#000000',
  cardForeground: '#dedede',
  primary: '#f7d742',
  primaryForeground: '#000000',
  secondary: '#252525',
  secondaryForeground: '#dedede',
  muted: '#252525',
  mutedForeground: '#9b9b9b',
  accent: '#f7d742',
  accentForeground: '#000000',
  destructive: '#ff9589',
  destructiveForeground: '#000000',
  border: '#424242',
  input: '#424242',
  gaugeIdleArc: '#7b6521',
  gaugeMarker: '#636563',
  gaugeNeedle: '#ffffff',
  progressIdle: '#424142',
  compassCircle: '#b59621',
};

export default {
  light: night,
  dark: night,
  radius: 18,
};
