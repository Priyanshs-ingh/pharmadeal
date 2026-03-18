import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, StatusBar, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';

function FormField({ label, value, onChangeText, placeholder, secureTextEntry, showToggle, onToggle, keyboardType, rightAction, autoCapitalize }) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={fieldStyles.inputWrap}>
        <TextInput
          style={fieldStyles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.stone}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType || 'default'}
          autoCapitalize={autoCapitalize || 'sentences'}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} style={fieldStyles.toggleBtn}>
            <Ionicons name={secureTextEntry ? 'eye-outline' : 'eye-off-outline'} size={18} color={colors.stone} />
          </TouchableOpacity>
        )}
        {rightAction && (
          <TouchableOpacity onPress={rightAction.onPress} style={fieldStyles.rightAction}>
            <Text style={fieldStyles.rightActionText}>{rightAction.label}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { ...type.captionMedium, color: colors.charcoal },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.white, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.sand, paddingHorizontal: spacing.base, height: 50,
  },
  input: { flex: 1, ...type.body, color: colors.charcoal },
  toggleBtn: { padding: spacing.xs },
  rightAction: {
    backgroundColor: colors.primaryMuted, paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs, borderRadius: radius.sm,
  },
  rightActionText: { ...type.captionMedium, color: colors.primary },
});

export default function BankDetailsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);
  const [showAccNum, setShowAccNum] = useState(false);
  const [accountType, setAccountType] = useState('savings');
  const [ifscVerified, setIfscVerified] = useState(false);
  const [form, setForm] = useState({
    account_holder: '',
    bank_name: '',
    account_number: '',
    confirm_account: '',
    ifsc: '',
  });

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleVerifyIfsc = () => {
    if (!form.ifsc || form.ifsc.length < 11) {
      Alert.alert('Invalid IFSC', 'Please enter a valid 11-character IFSC code');
      return;
    }
    setTimeout(() => {
      setIfscVerified(true);
      Alert.alert('IFSC Verified', 'Bank: State Bank of India, Branch: Main Branch');
    }, 800);
  };

  const handleSave = () => {
    if (!form.account_holder || !form.account_number || !form.ifsc) {
      Alert.alert('Missing Info', 'Please fill all required fields');
      return;
    }
    if (form.account_number !== form.confirm_account) {
      Alert.alert('Mismatch', 'Account numbers do not match');
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      Alert.alert('Bank Details Saved', 'Your bank details have been submitted for verification.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }, 1500);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bank Details</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Security badge */}
        <View style={styles.securityBadge}>
          <View style={styles.securityIcon}>
            <Ionicons name="lock-closed" size={18} color={colors.success} />
          </View>
          <View style={styles.securityText}>
            <Text style={styles.securityTitle}>Your data is secure</Text>
            <Text style={styles.securitySub}>Banking information is encrypted with 256-bit SSL</Text>
          </View>
        </View>

        {/* Form */}
        <View style={styles.sectionCard}>
          <FormField
            label="Account Holder Name"
            value={form.account_holder}
            onChangeText={v => update('account_holder', v)}
            placeholder="Name as on bank account"
          />
          <FormField
            label="Bank Name"
            value={form.bank_name}
            onChangeText={v => update('bank_name', v)}
            placeholder="e.g., State Bank of India"
          />
          <FormField
            label="Account Number"
            value={form.account_number}
            onChangeText={v => update('account_number', v)}
            placeholder="Enter account number"
            secureTextEntry={!showAccNum}
            showToggle
            onToggle={() => setShowAccNum(v => !v)}
            keyboardType="number-pad"
            autoCapitalize="none"
          />
          <FormField
            label="Confirm Account Number"
            value={form.confirm_account}
            onChangeText={v => update('confirm_account', v)}
            placeholder="Re-enter account number"
            secureTextEntry
            keyboardType="number-pad"
            autoCapitalize="none"
          />

          {/* IFSC with verify */}
          <View style={fieldStyles.wrap}>
            <Text style={fieldStyles.label}>IFSC Code</Text>
            <View style={[fieldStyles.inputWrap, ifscVerified && { borderColor: colors.success }]}>
              <TextInput
                style={fieldStyles.input}
                value={form.ifsc}
                onChangeText={v => { update('ifsc', v.toUpperCase()); setIfscVerified(false); }}
                placeholder="e.g., SBIN0001234"
                placeholderTextColor={colors.stone}
                autoCapitalize="characters"
                maxLength={11}
              />
              {ifscVerified ? (
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              ) : (
                <TouchableOpacity onPress={handleVerifyIfsc} style={fieldStyles.rightAction}>
                  <Text style={fieldStyles.rightActionText}>Verify</Text>
                </TouchableOpacity>
              )}
            </View>
            {ifscVerified && <Text style={{ ...type.small, color: colors.success }}>State Bank of India · Main Branch</Text>}
          </View>

          {/* Account type */}
          <View style={styles.accTypeWrap}>
            <Text style={styles.accTypeLabel}>Account Type</Text>
            <View style={styles.accTypeRow}>
              {['savings', 'current'].map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.accTypeBtn, accountType === t && styles.accTypeBtnActive]}
                  onPress={() => setAccountType(t)}
                >
                  <Text style={[styles.accTypeBtnText, accountType === t && styles.accTypeBtnTextActive]}>
                    {t === 'savings' ? 'Savings Account' : 'Current Account'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Verified bank card (mock) */}
        <View style={styles.verifiedCard}>
          <View style={styles.verifiedCardLeft}>
            <View style={styles.bankIcon}>
              <Ionicons name="card" size={20} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.bankName}>HDFC Bank</Text>
              <Text style={styles.bankAccount}>****  ****  ****  1234</Text>
              <Text style={styles.bankType}>Savings Account</Text>
            </View>
          </View>
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={12} color={colors.success} />
            <Text style={styles.verifiedBadgeText}>Verified</Text>
          </View>
        </View>

        {/* Info note */}
        <View style={styles.infoNote}>
          <Ionicons name="information-circle-outline" size={16} color={colors.warning} />
          <Text style={styles.infoText}>
            Bank account verification takes 2–3 business days. Payouts will be processed to this account.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom save */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.base }]}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
        >
          {saving ? (
            <Text style={styles.saveBtnText}>Saving...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.white} />
              <Text style={styles.saveBtnText}>Save Bank Details</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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

  scroll: { padding: spacing.xl, paddingBottom: 120, gap: spacing.base },

  securityBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: '#F0FBF5', borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.success + '30', padding: spacing.base,
  },
  securityIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.success + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  securityText: { flex: 1 },
  securityTitle: { ...type.captionMedium, color: colors.success },
  securitySub: { ...type.small, color: colors.bark, marginTop: 2 },

  sectionCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base, gap: spacing.base,
  },

  accTypeWrap: { gap: spacing.sm },
  accTypeLabel: { ...type.captionMedium, color: colors.charcoal },
  accTypeRow: { flexDirection: 'row', gap: spacing.md },
  accTypeBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.md,
    borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.sand,
    backgroundColor: colors.cream,
  },
  accTypeBtnActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
  accTypeBtnText: { ...type.captionMedium, color: colors.bark },
  accTypeBtnTextActive: { color: colors.primary },

  verifiedCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base,
  },
  verifiedCardLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bankIcon: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: colors.primaryMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  bankName: { ...type.bodySemiBold, color: colors.charcoal },
  bankAccount: { ...type.captionMedium, color: colors.bark, letterSpacing: 2, marginTop: 2 },
  bankType: { ...type.small, color: colors.stone },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: '#F0FBF5', paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.sm,
  },
  verifiedBadgeText: { ...type.small, color: colors.success, fontFamily: 'DM_Sans-SemiBold' },

  infoNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm,
    backgroundColor: '#FFF8F0', padding: spacing.base, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.warning + '25',
  },
  infoText: { ...type.caption, color: colors.warning, flex: 1 },

  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: spacing.xl, paddingTop: spacing.base,
    backgroundColor: colors.ivory, borderTopWidth: 1, borderTopColor: colors.sand,
  },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.lg, height: 54,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { ...type.button, color: colors.white },
});
