import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity,
  StatusBar, Animated, RefreshControl, useWindowDimensions, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { DealCard } from '../../components/DealCard';
import { RoleSwitcher } from '../../components/RoleSwitcher';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const CATEGORY_ICONS = {
  tablets: 'tablet-landscape',
  syrups: 'flask',
  injections: 'fitness',
  drops: 'water',
  ointments: 'bandage',
  capsules: 'ellipse',
  surgical: 'cut',
  all: 'grid',
};

const BANNER_COLORS = [colors.primary, colors.accent, '#6B4EFF', colors.success];

export default function RetailerHome({ navigation }) {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [deals, setDeals] = useState([]);
  const [activeBanner, setActiveBanner] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;
  const bannerRef = useRef(null);

  const bannerWidth = width - 48;
  const categoryItemWidth = (width - 48 - 36) / 4;

  const fetchHomeData = async () => {
    try {
      const [bannersRes, dealsRes, catsRes] = await Promise.all([
        api.getHomeBanners().catch(() => ({ data: [] })),
        api.getTopDeals().catch(() => ({ data: [] })),
        api.getCategories().catch(() => ({ data: [] })),
      ]);
      const rawBanners = bannersRes.data?.banners || bannersRes.data || [];
      const bannerData = rawBanners.map((b, i) => ({
        ...b,
        color: BANNER_COLORS[i % BANNER_COLORS.length],
      }));
      setBanners(bannerData);
      const rawDeals = dealsRes.data?.items || dealsRes.data || [];
      setDeals(rawDeals);
      const rawCats = catsRes.data?.categories || catsRes.data || [];
      const catData = rawCats.map(c => ({
        ...c,
        icon: CATEGORY_ICONS[c.slug] || 'grid',
      }));
      setCategories(catData);
    } catch (e) {}
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  // Auto-scroll banners
  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      const next = (activeBanner + 1) % banners.length;
      bannerRef.current?.scrollToIndex({ index: next, animated: true });
      setActiveBanner(next);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeBanner, banners.length]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHomeData();
    setRefreshing(false);
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Sticky header */}
      <Animated.View style={[styles.stickyHeader, { opacity: headerOpacity, paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.stickyInner}>
          <Text style={styles.stickyTitle}>PharmaDeal</Text>
          <RoleSwitcher />
        </View>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Top bar */}
        <View style={[styles.topBar, { paddingTop: insets.top + spacing.base }]}>
          <View>
            <Text style={styles.greeting}>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'} 👋</Text>
            <Text style={styles.userName}>{user?.full_name || 'Pharma Professional'}</Text>
          </View>
          <View style={styles.topRight}>
            <RoleSwitcher />
          </View>
        </View>

        {/* Search bar */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Search')}
          style={styles.searchBar}
          activeOpacity={0.8}
        >
          <Ionicons name="search" size={20} color={colors.stone} />
          <Text style={styles.searchPlaceholder}>Search medicines, brands, generics...</Text>
          <View style={styles.searchFilter}>
            <Ionicons name="options-outline" size={18} color={colors.primary} />
          </View>
        </TouchableOpacity>

        {/* Banners carousel */}
        <View style={styles.bannerSection}>
          <FlatList
            ref={bannerRef}
            data={banners}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / bannerWidth);
              setActiveBanner(index);
            }}
            renderItem={({ item }) => (
              <TouchableOpacity activeOpacity={0.9} style={[styles.bannerCard, { width: bannerWidth }]}>
                <View style={[styles.bannerInner, { backgroundColor: item.color }]}>
                  {/* Decorative circles */}
                  <View style={[styles.bannerCircle, styles.bannerCircle1]} />
                  <View style={[styles.bannerCircle, styles.bannerCircle2]} />
                  <View style={styles.bannerContent}>
                    <View style={styles.bannerBadge}>
                      <Text style={styles.bannerBadgeText}>DEAL</Text>
                    </View>
                    <Text style={styles.bannerTitle}>{item.title}</Text>
                    <Text style={styles.bannerSub}>{item.subtitle}</Text>
                    <View style={styles.bannerCta}>
                      <Text style={styles.bannerCtaText}>Browse deals</Text>
                      <Ionicons name="arrow-forward" size={14} color={colors.white} />
                    </View>
                  </View>
                  <View style={styles.bannerIconArea}>
                    <Ionicons name="medical" size={50} color="rgba(255,255,255,0.2)" />
                  </View>
                </View>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
          />
          {/* Dots */}
          <View style={styles.bannerDots}>
            {banners.map((_, i) => (
              <View key={i} style={[styles.bannerDot, activeBanner === i && styles.bannerDotActive]} />
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
          </View>
          <View style={styles.categoriesGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryItem, { width: categoryItemWidth }]}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Search', { category: cat.slug })}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons name={cat.icon} size={22} color={colors.primary} />
                </View>
                <Text style={styles.categoryName} numberOfLines={1}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Top Deals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Top Deals</Text>
              <Text style={styles.sectionSub}>Best discounts right now</Text>
            </View>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={deals}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dealsRow}
            renderItem={({ item }) => (
              <DealCard
                deal={item}
                onPress={() => navigation.navigate('DealDetail', { dealId: item.id })}
                onFavourite={() => {}}
              />
            )}
            keyExtractor={(item) => item.id}
          />
        </View>

        {/* Quick Stats strip - populated from API data */}
        {deals.length > 0 && (
          <View style={styles.statsStrip}>
            <View style={styles.statCard}>
              <Ionicons name="flash" size={18} color={colors.accent} />
              <Text style={styles.statValue}>{deals.length}+</Text>
              <Text style={styles.statLabel}>Active Deals</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Ionicons name="people" size={18} color={colors.primary} />
              <Text style={styles.statValue}>{categories.length}+</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Ionicons name="shield-checkmark" size={18} color={colors.success} />
              <Text style={styles.statValue}>100%</Text>
              <Text style={styles.statLabel}>Verified</Text>
            </View>
          </View>
        )}

        {/* Expiring Soon */}
        <View style={[styles.section, styles.sectionLast]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Short Expiry Deals</Text>
              <Text style={styles.sectionSub}>Extra discounts on short-expiry stock</Text>
            </View>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={deals.slice(0, 3)}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dealsRow}
            renderItem={({ item }) => (
              <DealCard
                deal={{ ...item, discount_pct: String(Number(item.discount_pct) + 5) }}
                onPress={() => navigation.navigate('DealDetail', { dealId: item.id })}
                compact
              />
            )}
            keyExtractor={(item) => `se-${item.id}`}
          />
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: colors.ivory,
    borderBottomWidth: 1,
    borderBottomColor: colors.sand,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  stickyInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stickyTitle: {
    ...type.h3,
    color: colors.primary,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.base,
  },
  greeting: {
    ...type.caption,
    color: colors.bark,
  },
  userName: {
    ...type.h2,
    color: colors.midnight,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.base,
    height: 50,
    borderWidth: 1.5,
    borderColor: colors.sand,
    gap: spacing.md,
  },
  searchPlaceholder: {
    ...type.body,
    color: colors.stone,
    flex: 1,
  },
  searchFilter: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Banners
  bannerSection: {
    marginBottom: spacing.xl,
  },
  bannerCard: {
    marginHorizontal: spacing.xl,
  },
  bannerInner: {
    borderRadius: radius.xl,
    height: 160,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  bannerCircle1: {
    width: 200,
    height: 200,
    top: -60,
    right: -40,
  },
  bannerCircle2: {
    width: 120,
    height: 120,
    bottom: -30,
    left: -20,
  },
  bannerContent: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  bannerBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
  },
  bannerBadgeText: {
    ...type.small,
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 1,
  },
  bannerTitle: {
    ...type.h1,
    color: colors.white,
    marginBottom: 4,
  },
  bannerSub: {
    ...type.body,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: spacing.md,
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bannerCtaText: {
    ...type.captionMedium,
    color: colors.white,
  },
  bannerIconArea: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.lg,
  },
  bannerDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  bannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.sand,
  },
  bannerDotActive: {
    backgroundColor: colors.primary,
    width: 20,
  },
  // Categories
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
  },
  sectionSub: {
    ...type.caption,
    color: colors.bark,
    marginTop: 2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.xs,
  },
  seeAllText: {
    ...type.captionMedium,
    color: colors.primary,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  categoryItem: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary + '15',
  },
  categoryName: {
    ...type.small,
    color: colors.charcoal,
    textAlign: 'center',
  },
  // Deals row
  dealsRow: {
    paddingLeft: spacing.xl,
    paddingRight: spacing.sm,
  },
  // Stats strip
  statsStrip: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    backgroundColor: colors.cream,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.sand,
  },
  statValue: {
    ...type.h3,
    color: colors.midnight,
  },
  statLabel: {
    ...type.small,
    color: colors.bark,
  },
  sectionLast: {
    paddingBottom: spacing['4xl'],
  },
});
