import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, RefreshControl, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { RoleSwitcher } from '../../components/RoleSwitcher';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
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

export default function DistributorHome({ navigation }) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ today_orders: 0, pending_orders: 0, revenue_this_month: 0, active_deals: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ordersRes, inventoryRes] = await Promise.all([
        api.getDistributorStats().catch(() => ({ data: {} })),
        api.getDistributorOrders({ limit: 5 }).catch(() => ({ data: [] })),
        api.getInventory().catch(() => ({ data: [] })),
      ]);
      setStats(statsRes.data || { today_orders: 0, pending_orders: 0, revenue_this_month: 0, active_deals: 0 });
      const orders = Array.isArray(ordersRes.data) ? ordersRes.data : (ordersRes.data?.orders || []);
      setRecentOrders(orders.slice(0, 5));
      const inventory = Array.isArray(inventoryRes.data) ? inventoryRes.data : [];
      setLowStock(inventory.filter(item => item.available_stock <= (item.threshold || 10)));
    } catch (e) {}
  };

  React.useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await fetchDashboardData(); setRefreshing(false); }} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
          <View>
            <Text style={styles.greeting}>Dashboard</Text>
            <Text style={styles.businessName}>{user?.business_name || 'Your Business'}</Text>
          </View>
          <RoleSwitcher />
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <View style={styles.statTop}>
              <View style={styles.statIconWrap}>
                <Ionicons name="receipt-outline" size={18} color={colors.white} />
              </View>
              <Text style={styles.statTrend}>↑ 12%</Text>
            </View>
            <Text style={styles.statValue}>{stats.today_orders}</Text>
            <Text style={styles.statLabel}>Today's Orders</Text>
          </View>

          <View style={[styles.statCard, styles.statCardAccent]}>
            <View style={styles.statTop}>
              <View style={[styles.statIconWrap, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                <Ionicons name="time-outline" size={18} color={colors.white} />
              </View>
              <Text style={styles.statTrend}>{stats.pending_orders} new</Text>
            </View>
            <Text style={styles.statValue}>{stats.pending_orders}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Ionicons name="cash-outline" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.midnight }]}>
              ₹{(stats.revenue_this_month / 1000).toFixed(1)}K
            </Text>
            <Text style={[styles.statLabel, { color: colors.bark }]}>Revenue</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Ionicons name="pricetag-outline" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.midnight }]}>{stats.active_deals}</Text>
            <Text style={[styles.statLabel, { color: colors.bark }]}>Active Deals</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('CreateDeal')}>
              <View style={[styles.actionIcon, { backgroundColor: colors.primaryMuted }]}>
                <Ionicons name="add-circle" size={24} color={colors.primary} />
              </View>
              <Text style={styles.actionLabel}>New Deal</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('MyDeals')}>
              <View style={[styles.actionIcon, { backgroundColor: colors.accentMuted }]}>
                <Ionicons name="list" size={24} color={colors.accent} />
              </View>
              <Text style={styles.actionLabel}>My Deals</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Inventory')}>
              <View style={[styles.actionIcon, { backgroundColor: '#EDE8FF' }]}>
                <Ionicons name="cube" size={24} color="#6B4EFF" />
              </View>
              <Text style={styles.actionLabel}>Inventory</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Analytics')}>
              <View style={[styles.actionIcon, { backgroundColor: '#E0F5ED' }]}>
                <Ionicons name="bar-chart" size={24} color={colors.success} />
              </View>
              <Text style={styles.actionLabel}>Analytics</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Orders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>View all</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {recentOrders.map((order) => (
            <TouchableOpacity key={order.id} style={styles.orderCard} activeOpacity={0.7}>
              <View style={styles.orderLeft}>
                <View style={[styles.orderDot, { backgroundColor: STATUS_COLORS[order.status] }]} />
                <View>
                  <Text style={styles.orderName}>{order.retailer_name}</Text>
                  <Text style={styles.orderMeta}>{order.items || order.item_count || ''} items · {order.created_at ? new Date(order.created_at).toLocaleDateString() : ''}</Text>
                </View>
              </View>
              <View style={styles.orderRight}>
                <Text style={styles.orderAmount}>₹{order.total_amount}</Text>
                <View style={[styles.orderStatus, { backgroundColor: STATUS_COLORS[order.status] + '18' }]}>
                  <Text style={[styles.orderStatusText, { color: STATUS_COLORS[order.status] }]}>
                    {order.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Low stock alerts */}
        {lowStock.length > 0 && (
          <View style={[styles.section, styles.sectionLast]}>
            <View style={styles.alertHeader}>
              <Ionicons name="warning" size={18} color={colors.warning} />
              <Text style={styles.alertTitle}>Low Stock Alert</Text>
            </View>
            {lowStock.map((item) => (
              <View key={item.id} style={styles.alertCard}>
                <View style={styles.alertLeft}>
                  <Text style={styles.alertMedicine}>{item.medicine_name}</Text>
                  <Text style={styles.alertStock}>{item.available_stock} units remaining</Text>
                </View>
                <TouchableOpacity style={styles.alertBtn}>
                  <Text style={styles.alertBtnText}>Restock</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB for creating deal */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateDeal')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  greeting: {
    ...type.label,
    color: colors.primary,
    fontSize: 10,
  },
  businessName: {
    ...type.h2,
    color: colors.midnight,
    marginTop: 2,
  },
  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  statCardPrimary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statCardAccent: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statTrend: {
    ...type.small,
    color: 'rgba(255,255,255,0.8)',
  },
  statValue: {
    ...type.h1,
    color: colors.white,
    marginBottom: 2,
  },
  statLabel: {
    ...type.small,
    color: 'rgba(255,255,255,0.75)',
  },
  // Actions
  section: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  sectionTitle: {
    ...type.h3,
    color: colors.midnight,
    marginBottom: spacing.base,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    ...type.captionMedium,
    color: colors.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.sand,
    gap: spacing.sm,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    ...type.small,
    color: colors.charcoal,
    textAlign: 'center',
  },
  // Orders
  orderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  orderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  orderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  orderName: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  orderMeta: {
    ...type.small,
    color: colors.stone,
    marginTop: 2,
  },
  orderRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  orderAmount: {
    ...type.bodySemiBold,
    color: colors.midnight,
  },
  orderStatus: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  orderStatusText: {
    ...type.small,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  // Low stock
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  alertTitle: {
    ...type.h3,
    color: colors.warning,
  },
  alertCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF8F0',
    borderRadius: radius.md,
    padding: spacing.base,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.warning + '25',
  },
  alertLeft: {
    flex: 1,
  },
  alertMedicine: {
    ...type.bodyMedium,
    color: colors.charcoal,
  },
  alertStock: {
    ...type.caption,
    color: colors.warning,
    marginTop: 2,
  },
  alertBtn: {
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  alertBtnText: {
    ...type.captionMedium,
    color: colors.white,
  },
  sectionLast: {
    paddingBottom: spacing['5xl'],
  },
  // FAB
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
});
