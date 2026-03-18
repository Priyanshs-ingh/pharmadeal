import { Platform, StyleSheet } from 'react-native';

/**
 * On React Native Web, shadow* props are deprecated in favor of boxShadow.
 * This patches StyleSheet.create to auto-convert shadow props on web.
 * Call once at app startup.
 */
export function patchShadowsForWeb() {
  if (Platform.OS !== 'web') return;

  const originalCreate = StyleSheet.create;

  StyleSheet.create = function (styles) {
    const patched = {};
    for (const key in styles) {
      const style = { ...styles[key] };

      if (
        style.shadowColor &&
        (style.shadowOffset || style.shadowOpacity !== undefined || style.shadowRadius !== undefined)
      ) {
        const color = style.shadowColor || '#000';
        const offsetX = style.shadowOffset?.width || 0;
        const offsetY = style.shadowOffset?.height || 0;
        const opacity = style.shadowOpacity ?? 0.2;
        const blur = style.shadowRadius || 0;

        // Parse hex color to rgb
        let r = 0, g = 0, b = 0;
        if (color.startsWith('#')) {
          const hex = color.replace('#', '');
          if (hex.length === 3) {
            r = parseInt(hex[0] + hex[0], 16);
            g = parseInt(hex[1] + hex[1], 16);
            b = parseInt(hex[2] + hex[2], 16);
          } else if (hex.length >= 6) {
            r = parseInt(hex.slice(0, 2), 16);
            g = parseInt(hex.slice(2, 4), 16);
            b = parseInt(hex.slice(4, 6), 16);
          }
        }

        style.boxShadow = `${offsetX}px ${offsetY}px ${blur}px rgba(${r}, ${g}, ${b}, ${opacity})`;

        delete style.shadowColor;
        delete style.shadowOffset;
        delete style.shadowOpacity;
        delete style.shadowRadius;
        delete style.elevation;
      }

      patched[key] = style;
    }

    return originalCreate.call(this, patched);
  };
}
