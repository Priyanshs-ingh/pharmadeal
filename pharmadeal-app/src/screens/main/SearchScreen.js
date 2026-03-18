import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, StatusBar, Animated, Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { DealCard } from '../../components/DealCard';
import { api } from '../../services/api';

const FILTERS = ['All', 'Tablets', 'Syrups', 'Injections', 'Capsules', 'Ointments'];

export default function SearchScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  // Load initial results on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await api.searchDeals({});
        setResults(res.data || []);
      } catch (e) {
        console.warn('Failed to load initial deals:', e);
      }
    })();
  }, []);

  const handleSearch = useCallback(async (q) => {
    setQuery(q);
    if (q.length >= 2) {
      setShowSuggestions(true);
      try {
        const res = await api.getSearchSuggestions(q);
        setSuggestions(res.data || []);
      } catch (e) {
        console.warn('Failed to fetch suggestions:', e);
        setSuggestions([]);
      }
    } else {
      setShowSuggestions(false);
    }
  }, []);

  const submitSearch = async () => {
    Keyboard.dismiss();
    setShowSuggestions(false);
    try {
      const params = { q: query };
      if (activeFilter !== 'All') params.dosage_form = activeFilter;
      const res = await api.searchDeals(params);
      setResults(res.data || []);
    } catch (e) {
      console.warn('Failed to search deals:', e);
    }
  };

  const renderResult = ({ item, index }) => (
    <TouchableOpacity
      style={styles.resultCard}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('DealDetail', { dealId: item.deal_id })}
    >
      <View style={styles.resultIcon}>
        <Ionicons name="medical" size={24} color={colors.primaryLight} />
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultName} numberOfLines={1}>{item.medicine_name}</Text>
        <Text style={styles.resultGeneric}>{item.generic_name} · {item.manufacturer}</Text>
        <Text style={styles.resultPack}>{item.pack_size}</Text>
      </View>
      <View style={styles.resultPricing}>
        <Text style={styles.resultPrice}>₹{parseFloat(item.deal_price).toFixed(0)}</Text>
        <Text style={styles.resultMrp}>₹{parseFloat(item.mrp).toFixed(0)}</Text>
        <View style={styles.resultDiscount}>
          <Text style={styles.resultDiscountText}>{Math.round(parseFloat(item.discount_pct))}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Search header */}
      <View style={[styles.searchHeader, { paddingTop: insets.top + spacing.sm }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>

        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={18} color={colors.stone} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={handleSearch}
            placeholder="Search medicines..."
            placeholderTextColor={colors.stone}
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={submitSearch}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setShowSuggestions(false); }}>
              <Ionicons name="close-circle" size={18} color={colors.stone} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersWrap}>
        <FlatList
          data={FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setActiveFilter(item)}
              style={[styles.filterChip, activeFilter === item && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, activeFilter === item && styles.filterTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      {/* Suggestions overlay */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsOverlay}>
          {suggestions.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={styles.suggestionItem}
              onPress={() => {
                setQuery(s.name);
                setShowSuggestions(false);
                submitSearch();
              }}
            >
              <Ionicons name="search-outline" size={16} color={colors.stone} />
              <Text style={styles.suggestionText}>{s.name}</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.stone} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Results */}
      <FlatList
        data={results}
        renderItem={renderResult}
        keyExtractor={(item) => item.deal_id}
        contentContainerStyle={styles.resultsList}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.resultsCount}>{results.length} deals found</Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={48} color={colors.sand} />
            <Text style={styles.emptyTitle}>No deals found</Text>
            <Text style={styles.emptyText}>Try a different search term or filter</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.ivory,
    borderBottomWidth: 1,
    borderBottomColor: colors.sand,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 44,
    borderWidth: 1.5,
    borderColor: colors.primary + '30',
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...type.body,
    color: colors.charcoal,
    height: '100%',
  },
  filtersWrap: {
    backgroundColor: colors.ivory,
  },
  filtersRow: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    ...type.captionMedium,
    color: colors.bark,
  },
  filterTextActive: {
    color: colors.white,
  },
  suggestionsOverlay: {
    position: 'absolute',
    top: 110,
    left: spacing.xl,
    right: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: colors.sand,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.cream,
  },
  suggestionText: {
    ...type.body,
    color: colors.charcoal,
    flex: 1,
  },
  resultsList: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['4xl'],
  },
  resultsCount: {
    ...type.caption,
    color: colors.bark,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.sand,
    gap: spacing.md,
  },
  resultIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  resultGeneric: {
    ...type.small,
    color: colors.bark,
    marginTop: 2,
  },
  resultPack: {
    ...type.small,
    color: colors.stone,
    marginTop: 2,
  },
  resultPricing: {
    alignItems: 'flex-end',
    gap: 2,
  },
  resultPrice: {
    ...type.h3,
    color: colors.primary,
  },
  resultMrp: {
    ...type.small,
    color: colors.stone,
    textDecorationLine: 'line-through',
  },
  resultDiscount: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radius.sm,
  },
  resultDiscountText: {
    ...type.small,
    color: colors.white,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing['5xl'],
    gap: spacing.md,
  },
  emptyTitle: {
    ...type.h3,
    color: colors.charcoal,
  },
  emptyText: {
    ...type.caption,
    color: colors.bark,
  },
});
