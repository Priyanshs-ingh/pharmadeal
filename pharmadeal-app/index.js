import { Platform, StyleSheet } from 'react-native';

// Patch shadow* → boxShadow for React Native Web BEFORE any component loads
if (Platform.OS === 'web') {
  const originalCreate = StyleSheet.create;
  StyleSheet.create = function (styles) {
    const patched = {};
    for (const key in styles) {
      const style = { ...styles[key] };
      if (style.shadowColor) {
        const color = style.shadowColor || '#000';
        const ox = style.shadowOffset?.width || 0;
        const oy = style.shadowOffset?.height || 0;
        const op = style.shadowOpacity ?? 0.2;
        const bl = style.shadowRadius || 0;
        let r = 0, g = 0, b = 0;
        if (color.startsWith('#')) {
          const h = color.replace('#', '');
          r = parseInt(h.slice(0, 2), 16) || 0;
          g = parseInt(h.slice(2, 4), 16) || 0;
          b = parseInt(h.slice(4, 6), 16) || 0;
        }
        style.boxShadow = `${ox}px ${oy}px ${bl}px rgba(${r},${g},${b},${op})`;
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

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
