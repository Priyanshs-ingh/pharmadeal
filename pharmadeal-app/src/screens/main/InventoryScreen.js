import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, TextInput, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'low', label: 'Low Stock' },
  { key: 'out', label: 'Out of Stock' },
];

function getStockStatus(stock, threshold) {
  if (stock === 0) return 'out';
  if (stock <= threshold) return 'low';
  return 'ok';
}

function getStockColor(status) {
  if (status === 'out') return colors.error;
  if (status === 'low') return colors.warning;
  return colors.success;
}

function isExpiringSOon(expiry) {
  const expiryDate = new Date(expiry);
  const today = new Date();
  const daysUntil = (expiryDate - today) / (1000 * 60 * 60 * 24);
  return daysUntil <= 90 && daysUntil > 0;
}

function isExpired(expiry) {
  return new Date(expiry) < new Date();
}

function InventoryCard({ item }) {
  const status = getStockStatus(item.stock, item.threshold);
  const stockColor = getStockColor(status);
  const stockPct = Math.min((item.stock / (item.threshold * 4)) * 100, 100);
  const expiringSoon = isExpiringSOon(item.expiry);
  const expired = isExpired(item.expiry);

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.cardLeft}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          <Text style={styles.medicineName}>{item.name}</Text>
          <Text style={styles.batchText}>Batch: {item.batch}</Text>
        </View>
        <View style={styles.cardRight}>
          <TouchableOpacity
            style={[styles.restockBtn, status === 'ok' && styles.restockBtnMuted]}
            onPress={() => Alert.alert('Restock', `Add stock for ${item.name}`)}
          >
            <Ionicons name="add" size={14} color={status === 'ok' ? colors.bark : colors.white} />
            <Text style={[styles.restockText, status === 'ok' && styles.restockTextMuted]}>Restock</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stock level */}
      <View style={styles.stockSection}>
        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Stock</Text>
          <Text style={[styles.stockValue, { color: stockColor }]}>
            {item.stock} {item.unit}
          </Text>
        </View>
        <View style={styles.stockBarTrack}>
          <View style={[styles.stockBar, {
            width: `${stockPct}%`,
            backgroundColor: stockColor,
          }]} />
        </View>
        {status !== 'ok' && (
          <Text style={[styles.stockWarning, { color: stockColor }]}>
            {status === 'out' ? 'Out of stock — restock immediately' : `Low stock — threshold: ${item.threshold} ${item.unit}`}
          </Text>
        )}
      </View>

      {/* Expiry */}
      <View style={[styles.expiryRow, (expiringSoon || expired) && styles.expiryRowWarn]}>
        <Ionicons
          name="calendar-outline"
          size={13}
          color={expired ? colors.error : expiringSoon ? colors.warning : colors.stone}
        />
        <Text style={[
          styles.expiryText,
          expired && { color: colors.error },
          expiringSoon && !expired && { color: colors.warning },
        ]}>
          {expired ? 'Expired: ' : expiringSoon ? 'Expiring soon: ' : 'Expires: '}{item.expiry}
        </Text>
      </View>
    </View>
  );
}

export default function InventoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [inventory, setInventory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInventory = useCallback(async () => {
    try {
      const res = await api.getInventory();
      setInventory(res.data || []);
    } catch (e) {
      console.warn('Failed to fetch inventory:', e);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchInventory();
    setRefreshing(false);
  }, [fetchInventory]);

  const filtered = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    const status = getStockStatus(item.stock, item.threshold);
    if (activeTab === 'low') return status === 'low';
    if (activeTab === 'out') return status === 'out';
    return true;
  });

  const counts = {
    all: inventory.length,
    low: inventory.filter(i => getStockStatus(i.stock, i.threshold) === 'low').length,
    out: inventory.filter(i => getStockStatus(i.stock, i.threshold) === 'out').length,
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inventory</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => Alert.alert('Add Item', 'Coming soon')}
        >
          <Ionicons name="add" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={colors.stone} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search medicines, categories..."
          placeholderTextColor={colors.stone}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color={colors.stone} />
          </TouchableOpacity>
        )}
      </View>

      {/* Summary strip */}
      <View style={styles.summaryStrip}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{counts.all}</Text>
          <Text style={styles.summaryLabel}>Total Items</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.warning }]}>{counts.low}</Text>
          <Text style={styles.summaryLabel}>Low Stock</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.error }]}>{counts.out}</Text>
          <Text style={styles.summaryLabel}>Out of Stock</Text>
        </View>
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
            {counts[tab.key] > 0 && tab.key !== 'all' && (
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
        renderItem={({ item }) => <InventoryCard item={item} />}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="cube-outline" size={36} color={colors.stone} />
            </View>
            <Text style={styles.emptyTitle}>No items found</Text>
            <Text style={styles.emptyText}>Try adjusting your search or filter</Text>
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
  addBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.primaryMuted, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...type.h3, color: colors.midnight },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    marginHorizontal: spacing.xl, marginTop: spacing.base,
    backgroundColor: colors.white, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.sand, paddingHorizontal: spacing.base, height: 46,
  },
  searchInput: { flex: 1, ...type.body, color: colors.charcoal },

  summaryStrip: {
    flexDirection: 'row', marginHorizontal: spacing.xl, marginTop: spacing.base,
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base,
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: spacing.xs },
  summaryDivider: { width: 1, backgroundColor: colors.sand },
  summaryValue: { ...type.h2, color: colors.midnight },
  summaryLabel: { ...type.small, color: colors.bark },

  tabsWrap: {
    flexDirection: 'row', paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base, gap: spacing.sm,
  },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, backgroundColor: colors.cream,
    borderWidth: 1, borderColor: colors.sand, flex: 1, justifyContent: 'center',
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabLabel: { ...type.captionMedium, color: colors.bark },
  tabLabelActive: { color: colors.white },
  tabBadge: {
    backgroundColor: colors.sand, borderRadius: radius.full, paddingHorizontal: 5, paddingVertical: 1,
  },
  tabBadgeActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  tabBadgeText: { ...type.small, color: colors.bark, fontSize: 10 },
  tabBadgeTextActive: { color: colors.white },

  list: { padding: spacing.xl, gap: spacing.md, paddingBottom: spacing['5xl'] },

  card: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base, gap: spacing.base,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLeft: { flex: 1, gap: spacing.xs },
  cardRight: {},
  categoryBadge: {
    backgroundColor: colors.primaryMuted, paddingHorizontal: spacing.sm, paddingVertical: 2,
    borderRadius: radius.sm, alignSelf: 'flex-start',
  },
  categoryText: { ...type.small, color: colors.primary, fontFamily: 'DM_Sans-SemiBold' },
  medicineName: { ...type.bodySemiBold, color: colors.charcoal },
  batchText: { ...type.caption, color: colors.stone },

  restockBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: colors.primary, paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, borderRadius: radius.md,
  },
  restockBtnMuted: { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.sand },
  restockText: { ...type.caption, color: colors.white, fontFamily: 'DM_Sans-Medium' },
  restockTextMuted: { color: colors.bark },

  stockSection: { gap: spacing.xs },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stockLabel: { ...type.caption, color: colors.bark },
  stockValue: { ...type.captionMedium },
  stockBarTrack: {
    height: 6, backgroundColor: colors.cream, borderRadius: radius.full, overflow: 'hidden',
  },
  stockBar: { height: '100%', borderRadius: radius.full },
  stockWarning: { ...type.small },

  expiryRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: colors.cream, padding: spacing.sm, borderRadius: radius.md,
  },
  expiryRowWarn: { backgroundColor: '#FFF8F0' },
  expiryText: { ...type.caption, color: colors.stone },

  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md },
  emptyIcon: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { ...type.h3, color: colors.charcoal },
  emptyText: { ...type.body, color: colors.bark, textAlign: 'center' },
});
