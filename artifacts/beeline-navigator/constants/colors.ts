/**
 * PetitGPS night palette, shared by every screen regardless of phone theme.
 * Background and amber match the ESP32 RGB565 colors (0x2104 / 0xF6A8).
 */
const night = {
  text: '#f7d742',
  tint: '#f7d742',
  background: '#212021',
  foreground: '#f7d742',
  card: '#000000',
  cardForeground: '#f7d742',
  primary: '#f7d742',
  primaryForeground: '#000000',
  secondary: '#252525',
  secondaryForeground: '#f7d742',
  muted: '#252525',
  mutedForeground: '#c9b86c',
  accent: '#f7d742',
  accentForeground: '#000000',
  destructive: '#ff9589',
  destructiveForeground: '#000000',
  border: '#424242',
  input: '#424242',
};

export default {
  light: night,
  dark: night,
  radius: 18,
};
