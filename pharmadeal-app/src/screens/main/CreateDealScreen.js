import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { api } from '../../services/api';

export default function CreateDealScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState({
    medicine_search: '',
    medicine_id: '',
    mrp: '',
    deal_price: '',
    pack_size: '',
    available_stock: '',
    min_order_qty: '1',
    batch_number: '',
    expiry_date: '',
    deal_start_date: '',
    deal_end_date: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const discount = form.mrp && form.deal_price
    ? (((parseFloat(form.mrp) - parseFloat(form.deal_price)) / parseFloat(form.mrp)) * 100).toFixed(1)
    : '0';

  const handleSubmit = async () => {
    if (!form.medicine_id && !form.medicine_search) {
      Alert.alert('Missing Info', 'Select a medicine first');
      return;
    }
    setLoading(true);
    try {
      await api.createDeal({
        medicine_name: form.medicine_search,
        medicine_id: form.medicine_id || undefined,
        deal_price: parseFloat(form.deal_price),
        mrp: parseFloat(form.mrp),
        available_stock: parseInt(form.stock, 10),
        pack_size: form.pack_size,
        expiry_date: form.expiry,
        batch_number: form.batch,
      });
      Alert.alert('Deal Created', 'Your deal is now live!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to create deal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Deal</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Medicine selection */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="medical" size={18} color={colors.primary} />
            <Text style={styles.sectionTitle}>Medicine</Text>
          </View>
          <Input
            label="Search Medicine"
            value={form.medicine_search}
            onChangeText={(v) => update('medicine_search', v)}
            placeholder="Type medicine name..."
            icon="search-outline"
            hint="Search and select from master database"
          />
        </View>

        {/* Pricing */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="pricetag" size={18} color={colors.accent} />
            <Text style={styles.sectionTitle}>Pricing</Text>
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <Input
                label="MRP (₹)"
                value={form.mrp}
                onChangeText={(v) => update('mrp', v)}
                placeholder="100.00"
                keyboardType="decimal-pad"
              />
            </View>
            <View style={styles.half}>
              <Input
                label="Deal Price (₹)"
                value={form.deal_price}
                onChangeText={(v) => update('deal_price', v)}
                placeholder="75.00"
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          {/* Live discount preview */}
          {parseFloat(discount) > 0 && (
            <View style={styles.discountPreview}>
              <Ionicons name="arrow-down-circle" size={16} color={colors.success} />
              <Text style={styles.discountText}>
                {discount}% discount · Saves ₹{(parseFloat(form.mrp || 0) - parseFloat(form.deal_price || 0)).toFixed(0)} per unit
              </Text>
            </View>
          )}

          <Input
            label="Pack Size"
            value={form.pack_size}
            onChangeText={(v) => update('pack_size', v)}
            placeholder="e.g., Strip of 10"
          />
        </View>

        {/* Inventory */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cube" size={18} color="#6B4EFF" />
            <Text style={styles.sectionTitle}>Inventory</Text>
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <Input
                label="Available Stock"
                value={form.available_stock}
                onChangeText={(v) => update('available_stock', v)}
                placeholder="100"
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.half}>
              <Input
                label="Min Order Qty"
                value={form.min_order_qty}
                onChangeText={(v) => update('min_order_qty', v)}
                placeholder="1"
                keyboardType="number-pad"
              />
            </View>
          </View>

          <Input
            label="Batch Number"
            value={form.batch_number}
            onChangeText={(v) => update('batch_number', v)}
            placeholder="BAT2024001"
          />
        </View>

        {/* Dates */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="calendar" size={18} color={colors.info} />
            <Text style={styles.sectionTitle}>Dates</Text>
          </View>

          <Input
            label="Expiry Date"
            value={form.expiry_date}
            onChangeText={(v) => update('expiry_date', v)}
            placeholder="YYYY-MM-DD"
            hint="Must be at least 6 months away"
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Input
                label="Deal Start"
                value={form.deal_start_date}
                onChangeText={(v) => update('deal_start_date', v)}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={styles.half}>
              <Input
                label="Deal End"
                value={form.deal_end_date}
                onChangeText={(v) => update('deal_end_date', v)}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.sectionCard}>
          <Input
            label="Description (Optional)"
            value={form.description}
            onChangeText={(v) => update('description', v)}
            placeholder="Add details about this deal..."
            multiline
            numberOfLines={3}
          />
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <Button
          title="Publish Deal"
          onPress={handleSubmit}
          loading={loading}
          icon={<Ionicons name="rocket" size={18} color={colors.white} />}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.sand,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    ...type.h3,
    color: colors.midnight,
  },
  scroll: {
    padding: spacing.xl,
    paddingBottom: 120,
    gap: spacing.base,
  },
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  sectionTitle: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  discountPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#E8F9F0',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.base,
  },
  discountText: {
    ...type.captionMedium,
    color: colors.success,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    paddingBottom: spacing['2xl'],
    backgroundColor: colors.ivory,
    borderTopWidth: 1,
    borderTopColor: colors.sand,
  },
});
