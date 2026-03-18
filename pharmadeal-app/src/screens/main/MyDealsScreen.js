import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
  { key: 'expired', label: 'Expired' },
];

const STATUS_CONFIG = {
  active: { color: colors.success, bg: '#E8F9F0', label: 'Active' },
  paused: { color: colors.warning, bg: '#FFF4E5', label: 'Paused' },
  expired: { color: colors.stone, bg: colors.cream, label: 'Expired' },
};

const STATUS_BAR_COLOR = {
  active: colors.success,
  paused: colors.warning,
  expired: colors.stone,
};

function DealCard({ deal, onEdit, onToggle, onDelete }) {
  const statusCfg = STATUS_CONFIG[deal.status] || STATUS_CONFIG.active;
  const stockLow = deal.available_stock > 0 && deal.available_stock <= 10;
  const stockOut = deal.available_stock === 0;

  return (
    <View style={styles.dealCard}>
      <View style={[styles.dealAccentBar, { backgroundColor: STATUS_BAR_COLOR[deal.status] }]} />
      <View style={styles.dealBody}>
        {/* Top row */}
        <View style={styles.dealTopRow}>
          <View style={styles.dealTitleWrap}>
            <Text style={styles.dealName} numberOfLines={1}>{deal.medicine_name}</Text>
            <Text style={styles.dealPack}>{deal.pack_size}</Text>
          </View>
          <TouchableOpacity
            style={styles.moreBtn}
            onPress={() => Alert.alert(
              deal.medicine_name,
              'Choose an action',
              [
                { text: 'Edit Deal', onPress: onEdit },
                { text: deal.status === 'paused' ? 'Resume Deal' : 'Pause Deal', onPress: onToggle },
                { text: 'Delete Deal', style: 'destructive', onPress: onDelete },
                { text: 'Cancel', style: 'cancel' },
              ]
            )}
          >
            <Ionicons name="ellipsis-vertical" size={18} color={colors.stone} />
          </TouchableOpacity>
        </View>

        {/* Pricing row */}
        <View style={styles.dealPriceRow}>
          <Text style={styles.dealPrice}>₹{deal.deal_price}</Text>
          <Text style={styles.dealMrp}>₹{deal.mrp}</Text>
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{deal.discount_pct}% off</Text>
          </View>
        </View>

        {/* Bottom row */}
        <View style={styles.dealBottomRow}>
          {/* Stock */}
          <View style={styles.stockWrap}>
            {stockOut ? (
              <>
                <Ionicons name="alert-circle" size={13} color={colors.error} />
                <Text style={[styles.stockText, { color: colors.error }]}>Out of stock</Text>
              </>
            ) : stockLow ? (
              <>
                <Ionicons name="warning" size={13} color={colors.warning} />
                <Text style={[styles.stockText, { color: colors.warning }]}>{deal.available_stock} left</Text>
              </>
            ) : (
              <>
                <Ionicons name="cube-outline" size={13} color={colors.bark} />
                <Text style={styles.stockText}>{deal.available_stock} units</Text>
              </>
            )}
          </View>

          {/* Status */}
          <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
            <View style={[styles.statusDot, { backgroundColor: statusCfg.color }]} />
            <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function MyDealsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('all');
  const [deals, setDeals] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDeals = useCallback(async () => {
    try {
      const res = await api.getMyDeals();
      setDeals(res.data || []);
    } catch (e) {
      console.warn('Failed to fetch deals:', e);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDeals();
    setRefreshing(false);
  }, [fetchDeals]);

  const filtered = activeTab === 'all'
    ? deals
    : deals.filter(d => d.status === activeTab);

  const counts = TABS.reduce((acc, tab) => {
    acc[tab.key] = tab.key === 'all'
      ? deals.length
      : deals.filter(d => d.status === tab.key).length;
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Deals</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Filter tabs */}
      <View style={styles.tabsWrap}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            {counts[tab.key] > 0 && (
              <View style={[styles.tabBadge, activeTab === tab.key && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, activeTab === tab.key && styles.tabBadgeTextActive]}>
                  {counts[tab.key]}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <DealCard
            deal={item}
            onEdit={() => {}}
            onToggle={() => Alert.alert('Deal', `Deal ${item.status === 'paused' ? 'resumed' : 'paused'}`)}
            onDelete={() => Alert.alert('Delete', 'Deal deleted')}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="pricetag-outline" size={36} color={colors.stone} />
            </View>
            <Text style={styles.emptyTitle}>No {activeTab !== 'all' ? activeTab : ''} deals</Text>
            <Text style={styles.emptyText}>
              {activeTab === 'all' ? 'Create your first deal to get started' : `You have no ${activeTab} deals`}
            </Text>
          </View>
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + spacing.xl }]}
        onPress={() => navigation.navigate('CreateDeal')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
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

  tabsWrap: {
    flexDirection: 'row', paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base, gap: spacing.sm,
  },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, backgroundColor: colors.cream,
    borderWidth: 1, borderColor: colors.sand,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabLabel: { ...type.captionMedium, color: colors.bark },
  tabLabelActive: { color: colors.white },
  tabBadge: {
    backgroundColor: colors.sand, borderRadius: radius.full,
    paddingHorizontal: 5, paddingVertical: 1,
  },
  tabBadgeActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  tabBadgeText: { ...type.small, color: colors.bark, fontSize: 10 },
  tabBadgeTextActive: { color: colors.white },

  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing['5xl'], gap: spacing.md },

  dealCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand,
    flexDirection: 'row', overflow: 'hidden',
  },
  dealAccentBar: { width: 4 },
  dealBody: { flex: 1, padding: spacing.base },
  dealTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  dealTitleWrap: { flex: 1, marginRight: spacing.sm },
  dealName: { ...type.bodySemiBold, color: colors.charcoal },
  dealPack: { ...type.caption, color: colors.bark, marginTop: 1 },
  moreBtn: { padding: spacing.xs },

  dealPriceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  dealPrice: { fontSize: 20, fontFamily: 'Outfit-Bold', color: colors.primary, letterSpacing: -0.5 },
  dealMrp: { ...type.caption, color: colors.stone, textDecorationLine: 'line-through' },
  discountBadge: {
    backgroundColor: colors.accentMuted, paddingHorizontal: spacing.sm, paddingVertical: 2,
    borderRadius: radius.sm,
  },
  discountText: { ...type.small, color: colors.accent, fontFamily: 'DM_Sans-Bold' },

  dealBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stockWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stockText: { ...type.caption, color: colors.bark },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...type.small, fontFamily: 'DM_Sans-SemiBold' },

  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md },
  emptyIcon: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { ...type.h3, color: colors.charcoal },
  emptyText: { ...type.body, color: colors.bark, textAlign: 'center', paddingHorizontal: spacing['2xl'] },

  fab: {
    position: 'absolute', right: spacing.xl,
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
});
