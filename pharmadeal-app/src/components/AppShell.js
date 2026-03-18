import React from 'react';
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { colors } from '../theme';

/**
 * Wraps the entire app in a centered container on web so it looks like
 * a phone preview instead of stretching across the whole browser.
 * On native, this is a transparent passthrough — fills full screen.
 */
export function AppShell({ children }) {
  const { width, height } = useWindowDimensions();

  // On native platforms, always fill full screen
  if (Platform.OS !== 'web') {
    return <View style={styles.native}>{children}</View>;
  }

  // On web with narrow viewport, fill the whole width
  if (width <= 520) {
    return <View style={styles.native}>{children}</View>;
  }

  // On web with wide viewport, constrain to phone-like preview
  const shellWidth = Math.min(420, width * 0.9);
  const shellHeight = Math.min(900, height * 0.95);

  return (
    <View style={styles.webOuter}>
      <View style={[styles.webInner, { width: shellWidth, maxHeight: shellHeight }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  native: {
    flex: 1,
  },
  webOuter: {
    flex: 1,
    backgroundColor: '#1A1612',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webInner: {
    maxWidth: '100%',
    height: '100%',
    overflow: 'hidden',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: colors.ivory,
  },
});
