import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { api } from '../../services/api';

const STEPS = [
  { title: 'Your role', subtitle: 'How will you use PharmaDeal?' },
  { title: 'Personal info', subtitle: 'Basic details to get started' },
  { title: 'Business details', subtitle: 'Verify your pharma business' },
  { title: 'Set password', subtitle: 'Secure your account' },
];

export default function RegisterScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const scrollRef = useRef(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Form state
  const [form, setForm] = useState({
    role: '',
    full_name: '',
    phone: '',
    email: '',
    shop_name: '',
    business_name: '',
    gst_number: '',
    drug_license_number: '',
    pan_number: '',
    address: { street: '', city: '', state: '', pincode: '' },
    password: '',
    confirm_password: '',
  });

  const updateForm = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  const updateAddress = (key, value) => {
    setForm(prev => ({
      ...prev,
      address: { ...prev.address, [key]: value },
    }));
  };

  const animateToStep = (nextStep) => {
    Animated.spring(progressAnim, {
      toValue: nextStep,
      useNativeDriver: false,
      tension: 60,
      friction: 12,
    }).start();
    setStep(nextStep);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const validateStep = () => {
    const errs = {};
    if (step === 0) {
      if (!form.role) errs.role = 'Select a role';
    }
    if (step === 1) {
      if (!form.full_name.trim()) errs.full_name = 'Name is required';
      if (form.phone.length !== 10) errs.phone = 'Enter 10-digit number';
      if (!form.email || !form.email.includes('@')) errs.email = 'Valid email is required';
    }
    if (step === 2) {
      if (form.role === 'retailer' && !form.shop_name.trim()) errs.shop_name = 'Shop name is required';
      if (form.role === 'distributor' && !form.business_name.trim()) errs.business_name = 'Business name is required';
      if (!form.gst_number.trim() || form.gst_number.length !== 15) errs.gst_number = '15-char GST number required';
      if (!form.drug_license_number.trim()) errs.drug_license_number = 'Drug license is required';
      if (!form.pan_number.trim() || form.pan_number.length !== 10) errs.pan_number = '10-char PAN required';
      if (!form.address.street.trim()) errs.street = 'Street is required';
      if (!form.address.city.trim()) errs.city = 'City is required';
      if (!form.address.state.trim()) errs.state = 'State is required';
      if (form.address.pincode.length !== 6) errs.pincode = '6-digit pincode required';
    }
    if (step === 3) {
      if (form.password.length < 8) errs.password = 'Minimum 8 characters';
      if (form.password !== form.confirm_password) errs.confirm_password = 'Passwords don\'t match';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = async () => {
    if (!validateStep()) return;

    if (step < STEPS.length - 1) {
      animateToStep(step + 1);
    } else {
      // Submit registration
      setLoading(true);
      try {
        const payload = {
          phone: form.phone,
          password: form.password,
          full_name: form.full_name,
          role: form.role,
          email: form.email,
          shop_name: form.role === 'retailer' ? form.shop_name : undefined,
          business_name: form.role === 'distributor' ? form.business_name : undefined,
          address: form.address,
          gst_number: form.gst_number,
          drug_license_number: form.drug_license_number,
          pan_number: form.pan_number,
        };
        const res = await api.register(payload);
        navigation.replace('OtpVerify', {
          email: form.email,
          purpose: 'registration',
        });
      } catch (e) {
        if (e.message?.includes('already registered')) {
          setErrors({ email: 'Email or phone already registered' });
          animateToStep(1);
        } else {
          setErrors({ submit: e.message || 'Registration failed' });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 0) animateToStep(step - 1);
    else navigation.goBack();
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, STEPS.length - 1],
    outputRange: ['25%', '100%'],
  });

  const RoleCard = ({ value, icon, label, description }) => (
    <TouchableOpacity
      onPress={() => updateForm('role', value)}
      activeOpacity={0.7}
      style={[styles.roleCard, form.role === value && styles.roleCardActive]}
    >
      <View style={[styles.roleIcon, form.role === value && styles.roleIconActive]}>
        <Ionicons
          name={icon}
          size={28}
          color={form.role === value ? colors.white : colors.primary}
        />
      </View>
      <View style={styles.roleInfo}>
        <Text style={[styles.roleLabel, form.role === value && styles.roleLabelActive]}>
          {label}
        </Text>
        <Text style={styles.roleDesc}>{description}</Text>
      </View>
      <View style={[styles.roleCheck, form.role === value && styles.roleCheckActive]}>
        {form.role === value && (
          <Ionicons name="checkmark" size={16} color={colors.white} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.charcoal} />
        </TouchableOpacity>

        {/* Progress */}
        <View style={styles.progressArea}>
          <View style={styles.stepInfo}>
            <Text style={styles.stepCount}>Step {step + 1} of {STEPS.length}</Text>
            <Text style={styles.stepTitle}>{STEPS[step].title}</Text>
          </View>
          <View style={styles.progressBar}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>{STEPS[step].subtitle}</Text>

        {/* Step 0: Role selection */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <RoleCard
              value="retailer"
              icon="storefront-outline"
              label="Retailer"
              description="I want to buy medicines at discounted prices"
            />
            <RoleCard
              value="distributor"
              icon="cube-outline"
              label="Distributor"
              description="I want to sell and list deals for my products"
            />
            {errors.role && <Text style={styles.fieldError}>{errors.role}</Text>}

            <View style={styles.roleNote}>
              <Ionicons name="information-circle-outline" size={18} color={colors.bark} />
              <Text style={styles.roleNoteText}>
                You can switch between buying and selling anytime after registration.
              </Text>
            </View>
          </View>
        )}

        {/* Step 1: Personal info */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Input
              label="Full Name"
              value={form.full_name}
              onChangeText={(v) => updateForm('full_name', v)}
              placeholder="Your full name"
              icon="person-outline"
              error={errors.full_name}
              autoCapitalize="words"
            />
            <Input
              label="Phone Number"
              value={form.phone}
              onChangeText={(v) => updateForm('phone', v.replace(/[^0-9]/g, ''))}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              maxLength={10}
              icon="call-outline"
              error={errors.phone}
              hint="We'll send an OTP to your email for verification"
            />
            <Input
              label="Email Address"
              value={form.email}
              onChangeText={(v) => updateForm('email', v.trim())}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              icon="mail-outline"
              error={errors.email}
              hint="OTP will be sent to this email for verification"
            />
          </View>
        )}

        {/* Step 2: Business details */}
        {step === 2 && (
          <View style={styles.stepContent}>
            {form.role === 'retailer' ? (
              <Input
                label="Shop Name"
                value={form.shop_name}
                onChangeText={(v) => updateForm('shop_name', v)}
                placeholder="Your pharmacy/shop name"
                icon="business-outline"
                error={errors.shop_name}
                autoCapitalize="words"
              />
            ) : (
              <Input
                label="Business Name"
                value={form.business_name}
                onChangeText={(v) => updateForm('business_name', v)}
                placeholder="Your distribution company name"
                icon="business-outline"
                error={errors.business_name}
                autoCapitalize="words"
              />
            )}

            <Input
              label="GST Number"
              value={form.gst_number}
              onChangeText={(v) => updateForm('gst_number', v.toUpperCase())}
              placeholder="22AAAAA0000A1Z5"
              maxLength={15}
              icon="document-text-outline"
              error={errors.gst_number}
            />
            <Input
              label="Drug License Number"
              value={form.drug_license_number}
              onChangeText={(v) => updateForm('drug_license_number', v)}
              placeholder="Your drug license number"
              icon="shield-checkmark-outline"
              error={errors.drug_license_number}
            />
            <Input
              label="PAN Number"
              value={form.pan_number}
              onChangeText={(v) => updateForm('pan_number', v.toUpperCase())}
              placeholder="ABCDE1234F"
              maxLength={10}
              icon="card-outline"
              error={errors.pan_number}
            />

            {/* Address section */}
            <Text style={styles.addressLabel}>Business Address</Text>
            <View style={styles.addressCard}>
              <Input
                label="Street"
                value={form.address.street}
                onChangeText={(v) => updateAddress('street', v)}
                placeholder="Shop no., building, street"
                error={errors.street}
                autoCapitalize="words"
              />
              <View style={styles.row}>
                <View style={styles.half}>
                  <Input
                    label="Pincode"
                    value={form.address.pincode}
                    onChangeText={(v) => updateAddress('pincode', v.replace(/[^0-9]/g, ''))}
                    placeholder="400001"
                    keyboardType="number-pad"
                    maxLength={6}
                    error={errors.pincode}
                  />
                </View>
                <View style={styles.half}>
                  <Input
                    label="City"
                    value={form.address.city}
                    onChangeText={(v) => updateAddress('city', v)}
                    placeholder="Mumbai"
                    error={errors.city}
                    autoCapitalize="words"
                  />
                </View>
              </View>
              <Input
                label="State"
                value={form.address.state}
                onChangeText={(v) => updateAddress('state', v)}
                placeholder="Maharashtra"
                error={errors.state}
                autoCapitalize="words"
              />
            </View>
          </View>
        )}

        {/* Step 3: Password */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <Input
              label="Create Password"
              value={form.password}
              onChangeText={(v) => updateForm('password', v)}
              placeholder="Minimum 8 characters"
              secureTextEntry
              icon="lock-closed-outline"
              error={errors.password}
              hint="Use a mix of letters, numbers, and symbols"
            />
            <Input
              label="Confirm Password"
              value={form.confirm_password}
              onChangeText={(v) => updateForm('confirm_password', v)}
              placeholder="Re-enter your password"
              secureTextEntry
              icon="lock-closed-outline"
              error={errors.confirm_password}
            />

            {errors.submit && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.errorBoxText}>{errors.submit}</Text>
              </View>
            )}

            <View style={styles.termsBox}>
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
              <Text style={styles.termsText}>
                By creating an account, you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <Button
          title={step === STEPS.length - 1 ? 'Create Account' : 'Continue'}
          onPress={handleNext}
          loading={loading}
          icon={
            step < STEPS.length - 1
              ? <Ionicons name="arrow-forward" size={18} color={colors.white} />
              : null
          }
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
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.base,
    backgroundColor: colors.ivory,
    borderBottomWidth: 1,
    borderBottomColor: colors.sand,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  progressArea: {},
  stepInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  stepCount: {
    ...type.label,
    color: colors.primary,
    fontSize: 10,
  },
  stepTitle: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.sand,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: 120,
  },
  sectionTitle: {
    ...type.body,
    color: colors.bark,
    marginBottom: spacing.xl,
  },
  stepContent: {},
  // Role cards
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.sand,
    backgroundColor: colors.white,
    marginBottom: spacing.md,
  },
  roleCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
  },
  roleIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.base,
  },
  roleIconActive: {
    backgroundColor: colors.primary,
  },
  roleInfo: {
    flex: 1,
  },
  roleLabel: {
    ...type.bodySemiBold,
    color: colors.charcoal,
    marginBottom: 2,
  },
  roleLabelActive: {
    color: colors.primaryDark,
  },
  roleDesc: {
    ...type.caption,
    color: colors.bark,
  },
  roleCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCheckActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  roleNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.cream,
    padding: spacing.base,
    borderRadius: radius.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  roleNoteText: {
    ...type.caption,
    color: colors.bark,
    flex: 1,
    lineHeight: 20,
  },
  fieldError: {
    ...type.small,
    color: colors.error,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  // Address
  addressLabel: {
    ...type.captionMedium,
    color: colors.bark,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    letterSpacing: 0.3,
  },
  addressCard: {
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: spacing.base,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0ED',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorBoxText: {
    ...type.caption,
    color: colors.error,
    flex: 1,
  },
  // Terms
  termsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  termsText: {
    ...type.caption,
    color: colors.bark,
    flex: 1,
    lineHeight: 20,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: '600',
  },
  // Bottom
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
