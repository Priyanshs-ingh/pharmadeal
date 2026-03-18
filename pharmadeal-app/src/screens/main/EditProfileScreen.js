import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, StatusBar, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { useAuth } from '../../context/AuthContext';

function FormField({ label, value, onChangeText, placeholder, disabled, keyboardType, icon, hint }) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={[fieldStyles.inputWrap, disabled && fieldStyles.inputDisabled]}>
        {icon && <Ionicons name={icon} size={16} color={disabled ? colors.stone : colors.bark} style={fieldStyles.icon} />}
        <TextInput
          style={[fieldStyles.input, disabled && fieldStyles.inputTextDisabled]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.stone}
          editable={!disabled}
          keyboardType={keyboardType || 'default'}
        />
        {disabled && <Ionicons name="lock-closed-outline" size={14} color={colors.stone} />}
      </View>
      {hint && <Text style={fieldStyles.hint}>{hint}</Text>}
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
    gap: spacing.sm,
  },
  inputDisabled: { backgroundColor: colors.cream, borderColor: colors.sand },
  icon: {},
  input: { flex: 1, ...type.body, color: colors.charcoal },
  inputTextDisabled: { color: colors.stone },
  hint: { ...type.small, color: colors.stone },
});

export default function EditProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    business_name: user?.business_name || '',
    license_number: user?.license_number || '',
    city: user?.city || '',
    state: user?.state || '',
  });

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      Alert.alert('Profile Updated', 'Your profile has been updated successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }, 1200);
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
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={[styles.saveText, saving && styles.saveTextDisabled]}>
            {saving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Avatar section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(form.full_name || 'U')[0].toUpperCase()}</Text>
          </View>
          <TouchableOpacity style={styles.changePhotoBtn} onPress={() => Alert.alert('Change Photo', 'Photo upload coming soon')}>
            <Ionicons name="camera" size={14} color={colors.primary} />
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Personal Info */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person-outline" size={16} color={colors.primary} />
            <Text style={styles.sectionTitle}>Personal Info</Text>
          </View>
          <FormField
            label="Full Name"
            value={form.full_name}
            onChangeText={v => update('full_name', v)}
            placeholder="Your full name"
            icon="person-outline"
          />
          <FormField
            label="Email Address"
            value={form.email}
            onChangeText={v => update('email', v)}
            placeholder="you@example.com"
            icon="mail-outline"
            keyboardType="email-address"
          />
          <FormField
            label="Phone Number"
            value={form.phone}
            placeholder="+91 XXXXXXXXXX"
            icon="call-outline"
            disabled
            hint="Phone number cannot be changed"
          />
        </View>

        {/* Business Info */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business-outline" size={16} color={colors.accent} />
            <Text style={styles.sectionTitle}>Business Details</Text>
          </View>
          <FormField
            label="Business Name"
            value={form.business_name}
            onChangeText={v => update('business_name', v)}
            placeholder="Your pharmacy / business name"
            icon="storefront-outline"
          />
          <FormField
            label="Drug License Number"
            value={form.license_number}
            onChangeText={v => update('license_number', v)}
            placeholder="DL/XX/XXXXXX"
            icon="document-text-outline"
          />
          <FormField
            label="City"
            value={form.city}
            onChangeText={v => update('city', v)}
            placeholder="e.g., Mumbai"
            icon="location-outline"
          />
          <FormField
            label="State"
            value={form.state}
            onChangeText={v => update('state', v)}
            placeholder="e.g., Maharashtra"
            icon="map-outline"
          />
        </View>

        {/* Verification status */}
        <View style={styles.verifyBanner}>
          <View style={styles.verifyIcon}>
            <Ionicons
              name={user?.verification_status === 'approved' ? 'shield-checkmark' : 'shield-half'}
              size={20}
              color={user?.verification_status === 'approved' ? colors.success : colors.warning}
            />
          </View>
          <View style={styles.verifyInfo}>
            <Text style={styles.verifyTitle}>
              {user?.verification_status === 'approved' ? 'Account Verified' : 'Verification Pending'}
            </Text>
            <Text style={styles.verifyText}>Verification status cannot be changed here</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom save button */}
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
              <Ionicons name="checkmark" size={18} color={colors.white} />
              <Text style={styles.saveBtnText}>Save Changes</Text>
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
  saveText: { ...type.bodySemiBold, color: colors.primary },
  saveTextDisabled: { color: colors.stone },

  scroll: { padding: spacing.xl, paddingBottom: 120, gap: spacing.base },

  avatarSection: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  avatar: {
    width: 80, height: 80, borderRadius: 26,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.white,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  avatarText: { fontSize: 32, fontFamily: 'Outfit-Bold', color: colors.white },
  changePhotoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: colors.primaryMuted, paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, borderRadius: radius.full,
  },
  changePhotoText: { ...type.captionMedium, color: colors.primary },

  sectionCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base, gap: spacing.base,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionTitle: { ...type.bodySemiBold, color: colors.charcoal },

  verifyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.cream, borderRadius: radius.lg, padding: spacing.base,
    borderWidth: 1, borderColor: colors.sand,
  },
  verifyIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  verifyInfo: { flex: 1 },
  verifyTitle: { ...type.captionMedium, color: colors.charcoal },
  verifyText: { ...type.small, color: colors.bark, marginTop: 1 },

  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: spacing.xl, paddingTop: spacing.base,
    backgroundColor: colors.ivory, borderTopWidth: 1, borderTopColor: colors.sand,
  },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.lg,
    height: 54,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { ...type.button, color: colors.white },
});
