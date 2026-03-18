import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, type, radius, spacing } from '../theme';

export function DealCard({ deal, onPress, onFavourite, isFavourite, compact, style }) {
  const discount = parseFloat(deal.discount_pct || deal.discountPct || 0);
  const mrp = parseFloat(deal.mrp || 0);
  const dealPrice = parseFloat(deal.deal_price || deal.dealPrice || 0);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.card, compact && styles.cardCompact, style]}
    >
      {/* Discount badge */}
      {discount > 0 && (
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{Math.round(discount)}% OFF</Text>
        </View>
      )}

      {/* Favourite */}
      {onFavourite && (
        <TouchableOpacity onPress={onFavourite} style={styles.favBtn}>
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavourite ? colors.error : colors.stone}
          />
        </TouchableOpacity>
      )}

      {/* Medicine icon placeholder */}
      <View style={styles.imageArea}>
        <View style={styles.pillIcon}>
          <Ionicons name="medical" size={28} color={colors.primaryLight} />
        </View>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.medicineName} numberOfLines={2}>
          {deal.medicine_name || deal.medicineName || 'Medicine'}
        </Text>

        {deal.pack_size && (
          <Text style={styles.packSize}>{deal.pack_size || deal.packSize}</Text>
        )}

        <View style={styles.priceRow}>
          <Text style={styles.dealPrice}>₹{dealPrice.toFixed(0)}</Text>
          {mrp > dealPrice && (
            <Text style={styles.mrp}>₹{mrp.toFixed(0)}</Text>
          )}
        </View>

        {deal.available_stock !== undefined && (
          <View style={styles.stockRow}>
            <View style={[
              styles.stockDot,
              { backgroundColor: deal.available_stock > 10 ? colors.success : deal.available_stock > 0 ? colors.warning : colors.error }
            ]} />
            <Text style={styles.stockText}>
              {deal.available_stock > 0 ? `${deal.available_stock} in stock` : 'Out of stock'}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.sand,
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
    width: 170,
    marginRight: spacing.md,
  },
  cardCompact: {
    width: 150,
    padding: spacing.md,
  },
  discountBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    zIndex: 2,
  },
  discountText: {
    ...type.small,
    color: colors.white,
    fontWeight: '700',
  },
  favBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.ivory,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  imageArea: {
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  pillIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  medicineName: {
    ...type.captionMedium,
    color: colors.charcoal,
    marginBottom: spacing.xs,
  },
  packSize: {
    ...type.small,
    color: colors.stone,
    marginBottom: spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  dealPrice: {
    ...type.h3,
    color: colors.primary,
  },
  mrp: {
    ...type.caption,
    color: colors.stone,
    textDecorationLine: 'line-through',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.xs,
  },
  stockText: {
    ...type.small,
    color: colors.bark,
  },
});
