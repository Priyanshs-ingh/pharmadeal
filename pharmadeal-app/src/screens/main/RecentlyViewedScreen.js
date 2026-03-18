import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Alert, SectionList, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

function DealRow({ item, navigation }) {
  return (
    <TouchableOpacity
      style={styles.dealRow}
      onPress={() => navigation.navigate('DealDetail', { dealId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.dealLeft}>
        <View style={styles.dealIcon}>
          <Ionicons name="medical" size={16} color={colors.primary} />
        </View>
        <View style={styles.dealInfo}>
          <Text style={styles.dealName} numberOfLines={1}>{item.medicine_name}</Text>
          <Text style={styles.dealPack}>{item.pack_size}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.dealPrice}>₹{item.deal_price}</Text>
            <Text style={styles.dealMrp}>₹{item.mrp}</Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount_pct}% off</Text>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.dealRight}>
        <Text style={styles.viewedTime}>{item.viewed}</Text>
        <TouchableOpacity style={styles.viewLink} onPress={() => navigation.navigate('DealDetail', { dealId: item.id })}>
          <Text style={styles.viewLinkText}>View Deal</Text>
          <Ionicons name="arrow-forward" size={12} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default function RecentlyViewedScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [sections, setSections] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecentlyViewed = useCallback(async () => {
    try {
      const res = await api.getRecentlyViewed();
      const data = res.data || [];
      // If API returns flat array, group by date; if already sectioned, use as-is
      if (Array.isArray(data) && data.length > 0 && data[0].title && data[0].data) {
        setSections(data);
      } else {
        // Wrap flat array into a single section
        setSections(data.length > 0 ? [{ title: 'Recently Viewed', data }] : []);
      }
    } catch (e) {
      console.warn('Failed to fetch recently viewed:', e);
    }
  }, []);

  useEffect(() => {
    fetchRecentlyViewed();
  }, [fetchRecentlyViewed]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchRecentlyViewed();
    setRefreshing(false);
  }, [fetchRecentlyViewed]);

  const totalItems = sections.reduce((sum, s) => sum + s.data.length, 0);

  const handleClearAll = () => {
    Alert.alert(
      'Clear History',
      'Remove all recently viewed deals?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: () => setSections([]) },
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
        <Text style={styles.headerTitle}>Recently Viewed</Text>
        {totalItems > 0 ? (
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      {sections.length === 0 || totalItems === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="time-outline" size={40} color={colors.stone} />
          </View>
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.emptyText}>Deals you view will appear here for quick access</Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('SearchTab')}
          >
            <Text style={styles.browseBtnText}>Browse Deals</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionHeader}>{section.title}</Text>
          )}
          renderItem={({ item }) => <DealRow item={item} navigation={navigation} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          SectionSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}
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
  clearText: { ...type.captionMedium, color: colors.error },

  list: { paddingVertical: spacing.base, paddingBottom: spacing['5xl'] },
  sectionHeader: {
    ...type.label, color: colors.bark, fontSize: 10,
    paddingHorizontal: spacing.xl, paddingVertical: spacing.sm,
    backgroundColor: colors.ivory,
  },

  dealRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  dealLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  dealIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primaryMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  dealInfo: { flex: 1, gap: spacing.xs },
  dealName: { ...type.bodySemiBold, color: colors.charcoal },
  dealPack: { ...type.small, color: colors.bark },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dealPrice: { ...type.captionMedium, color: colors.primary, fontSize: 15, fontFamily: 'Outfit-SemiBold' },
  dealMrp: { ...type.small, color: colors.stone, textDecorationLine: 'line-through' },
  discountBadge: {
    backgroundColor: colors.accentMuted, paddingHorizontal: spacing.xs, paddingVertical: 1,
    borderRadius: radius.sm,
  },
  discountText: { ...type.small, color: colors.accent, fontFamily: 'DM_Sans-Bold', fontSize: 10 },

  dealRight: { alignItems: 'flex-end', gap: spacing.sm, marginLeft: spacing.md },
  viewedTime: { ...type.small, color: colors.stone },
  viewLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  viewLinkText: { ...type.small, color: colors.primary, fontFamily: 'DM_Sans-SemiBold' },

  separator: { height: 1, backgroundColor: colors.cream },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.xl },
  emptyIconWrap: {
    width: 80, height: 80, borderRadius: 26, backgroundColor: colors.cream,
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
