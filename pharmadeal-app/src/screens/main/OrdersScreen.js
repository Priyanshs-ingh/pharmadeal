import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

const STATUS_CONFIG = {
  placed: { color: colors.accent, icon: 'time', label: 'Placed' },
  confirmed: { color: colors.info, icon: 'checkmark-circle', label: 'Confirmed' },
  packed: { color: '#6B4EFF', icon: 'cube', label: 'Packed' },
  shipped: { color: colors.primary, icon: 'airplane', label: 'Shipped' },
  delivered: { color: colors.success, icon: 'checkmark-done-circle', label: 'Delivered' },
  cancelled: { color: colors.error, icon: 'close-circle', label: 'Cancelled' },
  rejected: { color: colors.error, icon: 'close-circle', label: 'Rejected' },
};

const TABS = ['All', 'Active', 'Completed'];

export default function OrdersScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('All');
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.getBoughtFrom();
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

  const filtered = activeTab === 'All' ? orders
    : activeTab === 'Active' ? orders.filter(o => ['placed', 'confirmed', 'packed', 'shipped'].includes(o.status))
    : orders.filter(o => ['delivered', 'cancelled', 'rejected'].includes(o.status));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <Text style={styles.headerTitle}>Orders</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => {
          const config = STATUS_CONFIG[item.status];
          return (
            <TouchableOpacity style={styles.orderCard} activeOpacity={0.7}>
              {/* Status line */}
              <View style={[styles.statusLine, { backgroundColor: config.color }]} />

              <View style={styles.orderContent}>
                <View style={styles.orderTop}>
                  <Text style={styles.orderId}>{item.id}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: config.color + '15' }]}>
                    <Ionicons name={config.icon} size={12} color={config.color} />
                    <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                  </View>
                </View>

                <Text style={styles.orderDistributor}>{item.distributor}</Text>
                <Text style={styles.orderMeta}>{item.items} items · {item.date}</Text>

                <View style={styles.orderBottom}>
                  <Text style={styles.orderTotal}>₹{item.total}</Text>
                  <View style={[
                    styles.paymentBadge,
                    { backgroundColor: item.payment === 'Paid' ? '#E8F9F0' : item.payment === 'Refunded' ? '#FFF0ED' : colors.cream }
                  ]}>
                    <Text style={[
                      styles.paymentText,
                      { color: item.payment === 'Paid' ? colors.success : item.payment === 'Refunded' ? colors.error : colors.bark }
                    ]}>
                      {item.payment}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ivory },
  header: {
    paddingHorizontal: spacing.xl, paddingBottom: spacing.md,
  },
  headerTitle: { ...type.h1, color: colors.midnight },
  tabRow: {
    flexDirection: 'row', marginHorizontal: spacing.xl, marginBottom: spacing.base,
    backgroundColor: colors.cream, borderRadius: radius.full, padding: 3,
  },
  tab: {
    flex: 1, paddingVertical: spacing.sm + 2, alignItems: 'center', borderRadius: radius.full,
  },
  tabActive: { backgroundColor: colors.white, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  tabText: { ...type.captionMedium, color: colors.bark },
  tabTextActive: { color: colors.charcoal },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing['4xl'], gap: spacing.md },
  orderCard: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.lg,
    overflow: 'hidden', borderWidth: 1, borderColor: colors.sand,
  },
  statusLine: { width: 4 },
  orderContent: { flex: 1, padding: spacing.base },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  orderId: { ...type.bodySemiBold, color: colors.charcoal },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm,
  },
  statusText: { ...type.small, fontWeight: '600' },
  orderDistributor: { ...type.bodyMedium, color: colors.bark, marginBottom: 2 },
  orderMeta: { ...type.small, color: colors.stone, marginBottom: spacing.md },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderTotal: { ...type.h3, color: colors.midnight },
  paymentBadge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm },
  paymentText: { ...type.small, fontWeight: '600' },
});
