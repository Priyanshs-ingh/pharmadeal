import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ScrollView, StatusBar, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

const STATUS_COLORS = {
  placed: colors.accent,
  confirmed: colors.info,
  packed: '#6B4EFF',
  shipped: colors.primary,
  delivered: colors.success,
  rejected: colors.error,
  cancelled: colors.error,
};

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'placed', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

function OrderCard({ order, isPending }) {
  const statusColor = STATUS_COLORS[order.status] || colors.stone;
  return (
    <TouchableOpacity style={styles.orderCard} activeOpacity={0.7}>
      <View style={[styles.orderAccent, { backgroundColor: statusColor }]} />
      <View style={styles.orderBody}>
        <View style={styles.orderTop}>
          <View style={styles.orderLeft}>
            <Text style={styles.orderName}>{order.retailer_name}</Text>
            <Text style={styles.orderMeta}>
              <Ionicons name="location-outline" size={11} color={colors.stone} />
              {' '}{order.city} · {order.items} items · {order.created_at}
            </Text>
          </View>
          <View style={styles.orderRight}>
            <Text style={styles.orderAmount}>₹{order.total_amount}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + '18' }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {order.status === 'placed' ? 'Pending' : order.status}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.orderId}>#{order.id}</Text>

        {isPending && (
          <View style={styles.pendingActions}>
            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={() => Alert.alert('Order Accepted', `Order ${order.id} confirmed`)}
            >
              <Ionicons name="checkmark" size={14} color={colors.white} />
              <Text style={styles.acceptText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.rejectBtn}
              onPress={() => Alert.alert('Order Rejected', `Order ${order.id} rejected`)}
            >
              <Ionicons name="close" size={14} color={colors.error} />
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      <View style={styles.chevron}>
        <Ionicons name="chevron-forward" size={16} color={colors.stone} />
      </View>
    </TouchableOpacity>
  );
}

export default function DistributorOrdersScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('all');
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.getDistributorOrders();
      setOrders(res.data || []);
    } catch (e) {
      console.warn('Failed to fetch orders:', e);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

  const filtered = activeTab === 'all'
    ? orders
    : orders.filter(o => o.status === activeTab);

  const counts = TABS.reduce((acc, tab) => {
    acc[tab.key] = tab.key === 'all'
      ? orders.length
      : orders.filter(o => o.status === tab.key).length;
    return acc;
  }, {});

  const totalRevenue = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Orders</Text>
        <TouchableOpacity style={styles.filterBtn}>
          <Ionicons name="options-outline" size={20} color={colors.charcoal} />
        </TouchableOpacity>
      </View>

      {/* Summary strip */}
      <View style={styles.summaryStrip}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{orders.length}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.accent }]}>
            {counts['placed']}
          </Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.success }]}>
            ₹{(totalRevenue / 1000).toFixed(1)}K
          </Text>
          <Text style={styles.summaryLabel}>Delivered</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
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
        </ScrollView>
      </View>

      {/* Orders list */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            isPending={item.status === 'placed'}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="receipt-outline" size={36} color={colors.stone} />
            </View>
            <Text style={styles.emptyTitle}>No orders here</Text>
            <Text style={styles.emptyText}>Orders matching this filter will appear here</Text>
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
  filterBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...type.h3, color: colors.midnight },

  summaryStrip: {
    flexDirection: 'row', marginHorizontal: spacing.xl, marginTop: spacing.base,
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base,
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: spacing.xs },
  summaryDivider: { width: 1, backgroundColor: colors.sand },
  summaryValue: { ...type.h2, color: colors.midnight },
  summaryLabel: { ...type.small, color: colors.bark },

  tabsContainer: { marginTop: spacing.base },
  tabsScroll: { paddingHorizontal: spacing.xl, gap: spacing.sm },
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

  list: { padding: spacing.xl, gap: spacing.md, paddingBottom: spacing['5xl'] },

  orderCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand,
    flexDirection: 'row', overflow: 'hidden',
  },
  orderAccent: { width: 4 },
  orderBody: { flex: 1, padding: spacing.base },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderLeft: { flex: 1, marginRight: spacing.md },
  orderName: { ...type.bodySemiBold, color: colors.charcoal },
  orderMeta: { ...type.caption, color: colors.bark, marginTop: 2 },
  orderRight: { alignItems: 'flex-end', gap: spacing.xs },
  orderAmount: { ...type.bodySemiBold, color: colors.midnight },
  statusBadge: {
    paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm,
  },
  statusText: { ...type.small, fontFamily: 'DM_Sans-SemiBold', textTransform: 'capitalize' },
  orderId: { ...type.caption, color: colors.stone, marginTop: spacing.sm },

  pendingActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  acceptBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, backgroundColor: colors.success, borderRadius: radius.md,
    paddingVertical: spacing.sm,
  },
  acceptText: { ...type.captionMedium, color: colors.white },
  rejectBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, borderRadius: radius.md, paddingVertical: spacing.sm,
    borderWidth: 1.5, borderColor: colors.error,
  },
  rejectText: { ...type.captionMedium, color: colors.error },

  chevron: { justifyContent: 'center', paddingRight: spacing.base },

  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md },
  emptyIcon: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { ...type.h3, color: colors.charcoal },
  emptyText: { ...type.body, color: colors.bark, textAlign: 'center', paddingHorizontal: spacing['2xl'] },
});
