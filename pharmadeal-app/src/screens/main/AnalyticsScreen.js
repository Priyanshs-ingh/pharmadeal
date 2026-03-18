import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';

const PERIODS = ['7D', '30D', '90D'];

const DATA_BY_PERIOD = {
  '7D': {
    revenue: 28400,
    prev_revenue: 24600,
    orders: 47,
    avg_order: 604,
    fulfilled_pct: 94,
    daily_revenue: [4200, 3800, 5100, 2900, 4600, 3900, 3900],
    day_labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    top_medicines: [
      { name: 'Paracetamol 500mg', count: 234, pct: 100 },
      { name: 'Azithromycin 500mg', count: 180, pct: 77 },
      { name: 'Metformin 500mg', count: 142, pct: 61 },
      { name: 'Omeprazole 20mg', count: 98, pct: 42 },
      { name: 'Amoxicillin 250mg', count: 75, pct: 32 },
    ],
    status_breakdown: [
      { label: 'Delivered', pct: 62, color: colors.success },
      { label: 'Shipped', pct: 18, color: colors.primary },
      { label: 'Packed', pct: 10, color: '#6B4EFF' },
      { label: 'Pending', pct: 10, color: colors.accent },
    ],
    categories: [
      { name: 'Tablets', revenue: 14200, pct: 50, color: colors.primary },
      { name: 'Syrups', revenue: 6800, pct: 24, color: colors.accent },
      { name: 'Injections', revenue: 4500, pct: 16, color: '#6B4EFF' },
      { name: 'Capsules', revenue: 2900, pct: 10, color: colors.info },
    ],
  },
  '30D': {
    revenue: 125400,
    prev_revenue: 108200,
    orders: 198,
    avg_order: 634,
    fulfilled_pct: 92,
    daily_revenue: [3200, 4100, 5800, 3900, 4700, 6100, 5400],
    day_labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
    top_medicines: [
      { name: 'Paracetamol 500mg', count: 980, pct: 100 },
      { name: 'Azithromycin 500mg', count: 740, pct: 76 },
      { name: 'Metformin 500mg', count: 620, pct: 63 },
      { name: 'Omeprazole 20mg', count: 410, pct: 42 },
      { name: 'Amoxicillin 250mg', count: 320, pct: 33 },
    ],
    status_breakdown: [
      { label: 'Delivered', pct: 65, color: colors.success },
      { label: 'Shipped', pct: 15, color: colors.primary },
      { label: 'Packed', pct: 12, color: '#6B4EFF' },
      { label: 'Pending', pct: 8, color: colors.accent },
    ],
    categories: [
      { name: 'Tablets', revenue: 62000, pct: 49, color: colors.primary },
      { name: 'Syrups', revenue: 31000, pct: 25, color: colors.accent },
      { name: 'Injections', revenue: 19500, pct: 16, color: '#6B4EFF' },
      { name: 'Capsules', revenue: 12900, pct: 10, color: colors.info },
    ],
  },
  '90D': {
    revenue: 384200,
    prev_revenue: 320000,
    orders: 612,
    avg_order: 628,
    fulfilled_pct: 91,
    daily_revenue: [4500, 5200, 6100, 5800, 6400, 5900, 7100],
    day_labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'],
    top_medicines: [
      { name: 'Paracetamol 500mg', count: 2940, pct: 100 },
      { name: 'Azithromycin 500mg', count: 2200, pct: 75 },
      { name: 'Metformin 500mg', count: 1800, pct: 61 },
      { name: 'Omeprazole 20mg', count: 1240, pct: 42 },
      { name: 'Amoxicillin 250mg', count: 980, pct: 33 },
    ],
    status_breakdown: [
      { label: 'Delivered', pct: 68, color: colors.success },
      { label: 'Shipped', pct: 14, color: colors.primary },
      { label: 'Packed', pct: 10, color: '#6B4EFF' },
      { label: 'Pending', pct: 8, color: colors.accent },
    ],
    categories: [
      { name: 'Tablets', revenue: 192000, pct: 50, color: colors.primary },
      { name: 'Syrups', revenue: 96000, pct: 25, color: colors.accent },
      { name: 'Injections', revenue: 61000, pct: 16, color: '#6B4EFF' },
      { name: 'Capsules', revenue: 35200, pct: 9, color: colors.info },
    ],
  },
};

function formatRevenue(n) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function AnalyticsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState('30D');
  const data = DATA_BY_PERIOD[period];

  const revChange = (((data.revenue - data.prev_revenue) / data.prev_revenue) * 100).toFixed(1);
  const maxBar = Math.max(...data.daily_revenue);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Period picker */}
      <View style={styles.periodRow}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodLabel, period === p && styles.periodLabelActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Revenue card */}
        <View style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <View>
              <Text style={styles.revenueLabel}>Total Revenue</Text>
              <Text style={styles.revenueValue}>{formatRevenue(data.revenue)}</Text>
            </View>
            <View style={[styles.trendBadge, { backgroundColor: parseFloat(revChange) >= 0 ? '#E8F9F0' : '#FFE8E8' }]}>
              <Ionicons
                name={parseFloat(revChange) >= 0 ? 'trending-up' : 'trending-down'}
                size={14}
                color={parseFloat(revChange) >= 0 ? colors.success : colors.error}
              />
              <Text style={[styles.trendText, { color: parseFloat(revChange) >= 0 ? colors.success : colors.error }]}>
                {Math.abs(revChange)}%
              </Text>
            </View>
          </View>
          <Text style={styles.revenueSub}>vs. previous {period} period</Text>

          {/* Bar chart */}
          <View style={styles.chart}>
            {data.daily_revenue.map((val, i) => (
              <View key={i} style={styles.barWrap}>
                <View style={styles.barTrack}>
                  <View style={[
                    styles.bar,
                    { height: `${(val / maxBar) * 100}%`, backgroundColor: i === data.daily_revenue.length - 1 ? colors.primary : colors.primaryMuted },
                  ]} />
                </View>
                <Text style={styles.barLabel}>{data.day_labels[i]}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="receipt-outline" size={20} color={colors.primary} />
            <Text style={styles.statValue}>{data.orders}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="cash-outline" size={20} color={colors.accent} />
            <Text style={styles.statValue}>₹{data.avg_order}</Text>
            <Text style={styles.statLabel}>Avg Value</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
            <Text style={styles.statValue}>{data.fulfilled_pct}%</Text>
            <Text style={styles.statLabel}>Fulfilled</Text>
          </View>
        </View>

        {/* Top Medicines */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Top Medicines</Text>
          {data.top_medicines.map((med, i) => (
            <View key={i} style={styles.medRow}>
              <View style={styles.medRank}>
                <Text style={styles.medRankText}>{i + 1}</Text>
              </View>
              <View style={styles.medInfo}>
                <Text style={styles.medName} numberOfLines={1}>{med.name}</Text>
                <View style={styles.medBarTrack}>
                  <View style={[styles.medBar, { width: `${med.pct}%` }]} />
                </View>
              </View>
              <Text style={styles.medCount}>{med.count}</Text>
            </View>
          ))}
        </View>

        {/* Order Status Breakdown */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Order Status</Text>
          {/* Stacked bar */}
          <View style={styles.stackedBar}>
            {data.status_breakdown.map((s, i) => (
              <View
                key={i}
                style={[styles.stackSegment, { flex: s.pct, backgroundColor: s.color }]}
              />
            ))}
          </View>
          {/* Legend */}
          <View style={styles.legend}>
            {data.status_breakdown.map((s, i) => (
              <View key={i} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                <Text style={styles.legendLabel}>{s.label}</Text>
                <Text style={styles.legendPct}>{s.pct}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Revenue by Category */}
        <View style={[styles.sectionCard, { marginBottom: spacing['5xl'] }]}>
          <Text style={styles.sectionTitle}>Revenue by Category</Text>
          {data.categories.map((cat, i) => (
            <View key={i} style={styles.catRow}>
              <View style={[styles.catColorBar, { backgroundColor: cat.color }]} />
              <View style={styles.catInfo}>
                <View style={styles.catTopRow}>
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catRevenue}>{formatRevenue(cat.revenue)}</Text>
                </View>
                <View style={styles.catBarTrack}>
                  <View style={[styles.catBar, { width: `${cat.pct}%`, backgroundColor: cat.color + '40' }]} />
                  <View style={[styles.catBarFill, { width: `${cat.pct}%`, backgroundColor: cat.color }]} />
                </View>
              </View>
              <Text style={styles.catPct}>{cat.pct}%</Text>
            </View>
          ))}
        </View>
      </ScrollView>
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

  periodRow: {
    flexDirection: 'row', paddingHorizontal: spacing.xl, paddingVertical: spacing.base,
    backgroundColor: colors.cream, gap: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.sand,
  },
  periodBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.sm,
    borderRadius: radius.md, backgroundColor: 'transparent',
  },
  periodBtnActive: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.sand },
  periodLabel: { ...type.captionMedium, color: colors.bark },
  periodLabelActive: { color: colors.primary, fontFamily: 'DM_Sans-SemiBold' },

  scroll: { padding: spacing.xl, gap: spacing.base },

  // Revenue card
  revenueCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.xl,
  },
  revenueHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  revenueLabel: { ...type.caption, color: colors.bark },
  revenueValue: { fontSize: 36, fontFamily: 'Outfit-Bold', color: colors.midnight, letterSpacing: -1, marginTop: 2 },
  trendBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.md,
  },
  trendText: { ...type.captionMedium },
  revenueSub: { ...type.caption, color: colors.stone, marginBottom: spacing.xl },

  chart: { flexDirection: 'row', height: 80, alignItems: 'flex-end', gap: spacing.xs },
  barWrap: { flex: 1, alignItems: 'center', gap: spacing.xs },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 4, minHeight: 4 },
  barLabel: { ...type.small, color: colors.stone, fontSize: 9 },

  // Stats row
  statsRow: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, overflow: 'hidden',
  },
  statCard: {
    flex: 1, alignItems: 'center', padding: spacing.base, gap: spacing.xs,
    borderRightWidth: 1, borderRightColor: colors.cream,
  },
  statValue: { ...type.h3, color: colors.midnight },
  statLabel: { ...type.small, color: colors.bark },

  // Section cards
  sectionCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.xl, gap: spacing.md,
  },
  sectionTitle: { ...type.h3, color: colors.midnight },

  // Top medicines
  medRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  medRank: {
    width: 24, height: 24, borderRadius: 8, backgroundColor: colors.primaryMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  medRankText: { ...type.small, color: colors.primary, fontFamily: 'DM_Sans-Bold' },
  medInfo: { flex: 1, gap: spacing.xs },
  medName: { ...type.captionMedium, color: colors.charcoal },
  medBarTrack: {
    height: 6, backgroundColor: colors.cream, borderRadius: radius.full, overflow: 'hidden',
  },
  medBar: {
    height: '100%', backgroundColor: colors.primary + '40', borderRadius: radius.full,
    position: 'relative',
  },
  medCount: { ...type.captionMedium, color: colors.bark, width: 40, textAlign: 'right' },

  // Status breakdown
  stackedBar: {
    flexDirection: 'row', height: 12, borderRadius: radius.full, overflow: 'hidden', gap: 1,
  },
  stackSegment: { borderRadius: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minWidth: '45%' },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { ...type.caption, color: colors.bark, flex: 1 },
  legendPct: { ...type.captionMedium, color: colors.charcoal },

  // Categories
  catRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  catColorBar: { width: 4, height: 36, borderRadius: radius.full },
  catInfo: { flex: 1, gap: spacing.xs },
  catTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  catName: { ...type.captionMedium, color: colors.charcoal },
  catRevenue: { ...type.captionMedium, color: colors.bark },
  catBarTrack: { height: 6, backgroundColor: colors.cream, borderRadius: radius.full, overflow: 'hidden' },
  catBarFill: { position: 'absolute', top: 0, left: 0, height: '100%', borderRadius: radius.full },
  catBar: { height: '100%', borderRadius: radius.full },
  catPct: { ...type.captionMedium, color: colors.bark, width: 32, textAlign: 'right' },
});
