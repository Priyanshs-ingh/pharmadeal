import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

function FavouriteCard({ deal, onRemove, onOrder }) {
  return (
    <View style={styles.card}>
      {/* Discount badge */}
      <View style={styles.discountBadge}>
        <Text style={styles.discountText}>{deal.discount_pct}% OFF</Text>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardLeft}>
          <Text style={styles.medicineName}>{deal.medicine_name}</Text>
          <Text style={styles.packSize}>{deal.pack_size}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.dealPrice}>₹{deal.deal_price}</Text>
            <Text style={styles.mrp}>₹{deal.mrp}</Text>
          </View>

          <View style={styles.distributorRow}>
            <Ionicons name="storefront-outline" size={12} color={colors.bark} />
            <Text style={styles.distributorName}>{deal.distributor_name}</Text>
            <Text style={styles.city}>· {deal.city}</Text>
          </View>

          <View style={styles.stockRow}>
            <Ionicons name="cube-outline" size={12} color={colors.stone} />
            <Text style={styles.stockText}>{deal.available_stock} units available</Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={onRemove}
          activeOpacity={0.7}
        >
          <Ionicons name="heart" size={16} color={colors.error} />
          <Text style={styles.removeBtnText}>Remove</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.orderBtn}
          onPress={onOrder}
          activeOpacity={0.85}
        >
          <Ionicons name="bag-add-outline" size={16} color={colors.white} />
          <Text style={styles.orderBtnText}>Order Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function FavouritesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [favourites, setFavourites] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavourites = useCallback(async () => {
    try {
      const res = await api.getFavourites();
      setFavourites(res.data || []);
    } catch (e) {
      console.warn('Failed to fetch favourites:', e);
    }
  }, []);

  useEffect(() => {
    fetchFavourites();
  }, [fetchFavourites]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchFavourites();
    setRefreshing(false);
  }, [fetchFavourites]);

  const handleRemove = (id) => {
    Alert.alert(
      'Remove Favourite',
      'Remove this deal from your favourites?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: async () => {
          try {
            await api.removeFavourite(id);
            setFavourites(prev => prev.filter(f => f.id !== id));
          } catch (e) {
            console.warn('Failed to remove favourite:', e);
          }
        }},
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Favourites</Text>
        <View style={[styles.countBadge, favourites.length === 0 && { opacity: 0 }]}>
          <Text style={styles.countText}>{favourites.length}</Text>
        </View>
      </View>

      {favourites.length > 0 && (
        <View style={styles.savedCount}>
          <Ionicons name="heart" size={14} color={colors.error} />
          <Text style={styles.savedCountText}>Saved {favourites.length} deal{favourites.length !== 1 ? 's' : ''}</Text>
        </View>
      )}

      <FlatList
        data={favourites}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <FavouriteCard
            deal={item}
            onRemove={() => handleRemove(item.id)}
            onOrder={() => navigation.navigate('DealDetail', { dealId: item.id })}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="heart-outline" size={40} color={colors.stone} />
            </View>
            <Text style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptyText}>Save deals you love by tapping the heart icon</Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => navigation.navigate('SearchTab')}
            >
              <Text style={styles.browseBtnText}>Browse Deals</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ivory },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.sand,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...type.h3, color: colors.midnight },
  countBadge: {
    backgroundColor: colors.error, width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  countText: { ...type.captionMedium, color: colors.white },

  savedCount: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
  },
  savedCountText: { ...type.captionMedium, color: colors.bark },

  list: { padding: spacing.xl, gap: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing['5xl'] },

  card: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, overflow: 'hidden',
    position: 'relative',
  },
  discountBadge: {
    position: 'absolute', top: spacing.base, right: spacing.base,
    backgroundColor: colors.accent, paddingHorizontal: spacing.sm, paddingVertical: 3,
    borderRadius: radius.sm, zIndex: 1,
  },
  discountText: { ...type.small, color: colors.white, fontFamily: 'DM_Sans-Bold' },

  cardContent: { padding: spacing.base, paddingRight: spacing['4xl'] },
  cardLeft: { gap: spacing.sm },
  medicineName: { ...type.bodySemiBold, color: colors.charcoal, fontSize: 16 },
  packSize: { ...type.caption, color: colors.bark },

  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  dealPrice: { fontSize: 24, fontFamily: 'Outfit-Bold', color: colors.primary, letterSpacing: -0.5 },
  mrp: { ...type.caption, color: colors.stone, textDecorationLine: 'line-through' },

  distributorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  distributorName: { ...type.caption, color: colors.bark },
  city: { ...type.caption, color: colors.stone },

  stockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stockText: { ...type.caption, color: colors.stone },

  cardActions: {
    flexDirection: 'row', gap: spacing.md, padding: spacing.base,
    paddingTop: 0, borderTopWidth: 1, borderTopColor: colors.cream, paddingTop: spacing.md,
  },
  removeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, paddingVertical: spacing.md, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.error + '40', backgroundColor: '#FFF5F5',
  },
  removeBtnText: { ...type.captionMedium, color: colors.error },
  orderBtn: {
    flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, paddingVertical: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  orderBtnText: { ...type.captionMedium, color: colors.white },

  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md, paddingHorizontal: spacing.xl },
  emptyIconWrap: {
    width: 80, height: 80, borderRadius: 26, backgroundColor: '#FFF5F5',
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { ...type.h3, color: colors.charcoal },
  emptyText: { ...type.body, color: colors.bark, textAlign: 'center' },
  browseBtn: {
    backgroundColor: colors.primary, borderRadius: radius.lg,
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md, marginTop: spacing.md,
  },
  browseBtnText: { ...type.button, color: colors.white },
});
