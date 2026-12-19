import colors from '@/constants/colors';

/** Keep the firmware's night theme even when the phone uses light mode. */
export function useColors() {
  return { ...colors.dark, radius: colors.radius };
}
