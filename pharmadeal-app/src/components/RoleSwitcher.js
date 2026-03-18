import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, type, radius, spacing } from '../theme';
import { useAuth } from '../context/AuthContext';

export function RoleSwitcher() {
  const { activeRole, switchRole } = useAuth();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => switchRole('retailer')}
        style={[styles.tab, activeRole === 'retailer' && styles.tabActive]}
        activeOpacity={0.7}
      >
        <Ionicons
          name="storefront-outline"
          size={16}
          color={activeRole === 'retailer' ? colors.white : colors.bark}
        />
        <Text style={[styles.tabText, activeRole === 'retailer' && styles.tabTextActive]}>
          Buy
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => switchRole('distributor')}
        style={[styles.tab, activeRole === 'distributor' && styles.tabActive]}
        activeOpacity={0.7}
      >
        <Ionicons
          name="cube-outline"
          size={16}
          color={activeRole === 'distributor' ? colors.white : colors.bark}
        />
        <Text style={[styles.tabText, activeRole === 'distributor' && styles.tabTextActive]}>
          Sell
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.cream,
    borderRadius: radius.full,
    padding: 3,
    gap: 2,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    gap: spacing.xs,
  },
  tabActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    ...type.captionMedium,
    color: colors.bark,
  },
  tabTextActive: {
    color: colors.white,
  },
});
