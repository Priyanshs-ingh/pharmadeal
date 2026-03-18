import { Platform } from 'react-native';

/**
 * Cross-platform shadow that works on iOS, Android, and Web.
 * On web, uses boxShadow. On native, uses shadow* props + elevation.
 */
export function shadow(color, offsetX, offsetY, opacity, blurRadius, elevation = 3) {
  if (Platform.OS === 'web') {
    const r = parseInt(color.slice(1, 3), 16) || 0;
    const g = parseInt(color.slice(3, 5), 16) || 0;
    const b = parseInt(color.slice(5, 7), 16) || 0;
    return {
      boxShadow: `${offsetX}px ${offsetY}px ${blurRadius}px rgba(${r}, ${g}, ${b}, ${opacity})`,
    };
  }
  return {
    shadowColor: color,
    shadowOffset: { width: offsetX, height: offsetY },
    shadowOpacity: opacity,
    shadowRadius: blurRadius,
    elevation,
  };
}

// Common presets
export const shadows = {
  sm: shadow('#000000', 0, 1, 0.06, 4, 2),
  md: shadow('#000000', 0, 4, 0.08, 12, 3),
  lg: shadow('#000000', 0, 8, 0.12, 20, 5),
  primary: shadow('#0D6B4B', 0, 4, 0.3, 8, 5),
  primaryLg: shadow('#0D6B4B', 0, 6, 0.35, 12, 8),
  card: shadow('#0D6B4B', 0, 4, 0.08, 12, 3),
  soft: shadow('#000000', 0, 2, 0.06, 6, 2),
};
