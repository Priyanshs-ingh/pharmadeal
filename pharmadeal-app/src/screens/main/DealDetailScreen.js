import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Animated, FlatList, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Button } from '../../components/Button';
import { DealCard } from '../../components/DealCard';
import { api } from '../../services/api';

export default function DealDetailScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [deal, setDeal] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  const dealId = route?.params?.dealId;

  const fetchDeal = async () => {
    try {
      setLoading(true);
      const res = await api.getDealDetail(dealId);
      const d = res.data;
      setDeal(d);
      setQty(d.min_order_qty || 1);
      if (d.similar_deals) setSimilar(d.similar_deals);
    } catch (e) {
      console.warn('Failed to fetch deal:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dealId) fetchDeal();
  }, [dealId]);

  if (loading || !deal) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const headerBg = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: ['transparent', colors.ivory],
    extrapolate: 'clamp',
  });

  const total = (parseFloat(deal.deal_price) * qty).toFixed(0);
  const savings = ((parseFloat(deal.mrp) - parseFloat(deal.deal_price)) * qty).toFixed(0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Floating header */}
      <Animated.View style={[styles.floatingHeader, { backgroundColor: headerBg, paddingTop: insets.top + spacing.sm }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => setIsFav(!isFav)}>
            <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={22} color={isFav ? colors.error : colors.charcoal} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Ionicons name="share-outline" size={22} color={colors.charcoal} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Hero section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIcon}>
            <Ionicons name="medical" size={56} color={colors.primaryLight} />
          </View>
          <View style={styles.discountTag}>
            <Text style={styles.discountTagText}>{Math.round(parseFloat(deal.discount_pct))}% OFF</Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <View style={styles.mfgRow}>
            <Text style={styles.manufacturer}>{deal.manufacturer}</Text>
            <View style={styles.formBadge}>
              <Text style={styles.formBadgeText}>{deal.dosage_form}</Text>
            </View>
          </View>

          <Text style={styles.medicineName}>{deal.medicine_name}</Text>
          <Text style={styles.genericName}>{deal.generic_name} · {deal.strength}</Text>

          {/* Price area */}
          <View style={styles.priceCard}>
            <View style={styles.priceMain}>
              <Text style={styles.dealPrice}>₹{parseFloat(deal.deal_price).toFixed(0)}</Text>
              <Text style={styles.pricePer}>/{deal.pack_size}</Text>
            </View>
            <Text style={styles.mrpPrice}>MRP ₹{parseFloat(deal.mrp).toFixed(0)}</Text>
            <View style={styles.savingsRow}>
              <Ionicons name="arrow-down-circle" size={16} color={colors.success} />
              <Text style={styles.savingsText}>You save ₹{(parseFloat(deal.mrp) - parseFloat(deal.deal_price)).toFixed(0)} per pack</Text>
            </View>
          </View>

          {/* Details grid */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Ionicons name="cube-outline" size={18} color={colors.bark} />
              <Text style={styles.detailLabel}>Pack Size</Text>
              <Text style={styles.detailValue}>{deal.pack_size}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="layers-outline" size={18} color={colors.bark} />
              <Text style={styles.detailLabel}>Stock</Text>
              <Text style={styles.detailValue}>{deal.available_stock} units</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="cart-outline" size={18} color={colors.bark} />
              <Text style={styles.detailLabel}>Min Order</Text>
              <Text style={styles.detailValue}>{deal.min_order_qty} pcs</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="calendar-outline" size={18} color={colors.bark} />
              <Text style={styles.detailLabel}>Expiry</Text>
              <Text style={styles.detailValue}>{new Date(deal.expiry_date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</Text>
            </View>
          </View>

          {/* Batch */}
          <View style={styles.batchRow}>
            <Ionicons name="barcode-outline" size={16} color={colors.stone} />
            <Text style={styles.batchText}>Batch: {deal.batch_number}</Text>
          </View>

          {/* Description */}
          {deal.description && (
            <View style={styles.descSection}>
              <Text style={styles.descTitle}>About this deal</Text>
              <Text style={styles.descText}>{deal.description}</Text>
            </View>
          )}

          {/* Distributor */}
          <TouchableOpacity style={styles.distributorCard}>
            <View style={styles.distAvatar}>
              <Ionicons name="business" size={22} color={colors.primary} />
            </View>
            <View style={styles.distInfo}>
              <Text style={styles.distName}>{deal.distributor_name}</Text>
              <View style={styles.distMeta}>
                <Ionicons name="location-outline" size={12} color={colors.stone} />
                <Text style={styles.distCity}>{deal.distributor_city}</Text>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={10} color={colors.success} />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.stone} />
          </TouchableOpacity>

          {/* Similar deals */}
          <View style={styles.similarSection}>
            <Text style={styles.similarTitle}>Similar Deals</Text>
            <FlatList
              data={similar}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <DealCard deal={item} compact onPress={() => {}} />
              )}
              keyExtractor={(item) => item.id}
            />
          </View>
        </View>
      </Animated.ScrollView>

      {/* Bottom buy bar */}
      <View style={[styles.buyBar, { paddingBottom: insets.bottom + spacing.base }]}>
        <View style={styles.qtyControl}>
          <TouchableOpacity
            onPress={() => qty > deal.min_order_qty && setQty(qty - 1)}
            style={styles.qtyBtn}
          >
            <Ionicons name="remove" size={18} color={colors.charcoal} />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{qty}</Text>
          <TouchableOpacity
            onPress={() => qty < deal.available_stock && setQty(qty + 1)}
            style={styles.qtyBtn}
          >
            <Ionicons name="add" size={18} color={colors.charcoal} />
          </TouchableOpacity>
        </View>

        <View style={styles.buyRight}>
          <View style={styles.totalArea}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>₹{total}</Text>
          </View>
          <TouchableOpacity style={styles.addToCartBtn} activeOpacity={0.85}>
            <Ionicons name="cart" size={18} color={colors.white} />
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  // Hero
  heroSection: {
    height: 220,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: 32,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 5,
  },
  discountTag: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.xl,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  discountTagText: {
    ...type.bodySemiBold,
    color: colors.white,
  },
  // Info
  infoSection: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: 120,
  },
  mfgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  manufacturer: {
    ...type.label,
    color: colors.primary,
    fontSize: 11,
  },
  formBadge: {
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  formBadgeText: {
    ...type.small,
    color: colors.bark,
  },
  medicineName: {
    ...type.h1,
    color: colors.midnight,
    marginBottom: 4,
  },
  genericName: {
    ...type.body,
    color: colors.bark,
    marginBottom: spacing.xl,
  },
  // Price card
  priceCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.sand,
    marginBottom: spacing.xl,
  },
  priceMain: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  dealPrice: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -1,
  },
  pricePer: {
    ...type.body,
    color: colors.bark,
    marginLeft: spacing.xs,
  },
  mrpPrice: {
    ...type.body,
    color: colors.stone,
    textDecorationLine: 'line-through',
    marginBottom: spacing.sm,
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#E8F9F0',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    alignSelf: 'flex-start',
  },
  savingsText: {
    ...type.captionMedium,
    color: colors.success,
  },
  // Details grid
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  detailItem: {
    width: '47%',
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  detailLabel: {
    ...type.small,
    color: colors.stone,
  },
  detailValue: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  batchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  batchText: {
    ...type.caption,
    color: colors.stone,
  },
  // Description
  descSection: {
    marginBottom: spacing.xl,
  },
  descTitle: {
    ...type.bodySemiBold,
    color: colors.charcoal,
    marginBottom: spacing.sm,
  },
  descText: {
    ...type.body,
    color: colors.bark,
    lineHeight: 23,
  },
  // Distributor
  distributorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.sand,
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  distAvatar: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  distInfo: {
    flex: 1,
  },
  distName: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  distMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 2,
  },
  distCity: {
    ...type.small,
    color: colors.stone,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#E8F9F0',
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radius.sm,
    marginLeft: spacing.sm,
  },
  verifiedText: {
    ...type.small,
    color: colors.success,
    fontSize: 9,
  },
  // Similar
  similarSection: {
    marginBottom: spacing.xl,
  },
  similarTitle: {
    ...type.h3,
    color: colors.midnight,
    marginBottom: spacing.base,
  },
  // Buy bar
  buyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    paddingBottom: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.sand,
    gap: spacing.base,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  qtyBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    ...type.bodySemiBold,
    color: colors.charcoal,
    width: 32,
    textAlign: 'center',
  },
  buyRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  totalArea: {
    flex: 1,
  },
  totalLabel: {
    ...type.small,
    color: colors.stone,
  },
  totalAmount: {
    ...type.h3,
    color: colors.midnight,
  },
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    gap: spacing.sm,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addToCartText: {
    ...type.buttonSmall,
    color: colors.white,
  },
});
