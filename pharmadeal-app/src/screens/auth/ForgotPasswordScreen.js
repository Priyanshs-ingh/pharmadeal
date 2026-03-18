import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { api } from '../../services/api';

export default function ForgotPasswordScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0); // 0 = email, 1 = otp + new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSendOtp = async () => {
    setError('');
    if (!email || !email.includes('@')) {
      setError('Enter a valid email address');
      return;
    }
    setLoading(true);
    try {
      await api.forgotPassword(email);
      setStep(1);
    } catch (e) {
      setError(e.message || 'Phone number not found');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setError('');
    if (otp.length !== 6) {
      setError('Enter the 6-digit OTP');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords don\'t match');
      return;
    }
    setLoading(true);
    try {
      await api.resetPassword(email, otp, newPassword);
      setSuccess(true);
    } catch (e) {
      if (e.code === 'AUTH_002') {
        setError('OTP expired. Go back and request a new one.');
      } else {
        setError(e.message || 'Reset failed. Check OTP and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />
        <View style={styles.successContent}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={56} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Password Reset!</Text>
          <Text style={styles.successText}>
            Your password has been changed successfully. Sign in with your new password.
          </Text>
          <Button
            title="Sign In"
            onPress={() => navigation.navigate('Login')}
            style={styles.successBtn}
          />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => step === 1 ? setStep(0) : navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.charcoal} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconWrap}>
          <Ionicons name={step === 0 ? 'lock-open-outline' : 'key-outline'} size={32} color={colors.primary} />
        </View>

        <Text style={styles.title}>
          {step === 0 ? 'Forgot password?' : 'Reset password'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 0
            ? 'Enter your registered email address. We\'ll send an OTP to reset your password.'
            : `Enter the OTP sent to ${email} and set your new password.`
          }
        </Text>

        {step === 0 ? (
          <>
            <Input
              label="Email Address"
              value={email}
              onChangeText={(t) => { setEmail(t.trim()); setError(''); }}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              icon="mail-outline"
            />
          </>
        ) : (
          <>
            <Input
              label="OTP Code"
              value={otp}
              onChangeText={(t) => { setOtp(t.replace(/[^0-9]/g, '')); setError(''); }}
              placeholder="6-digit code"
              keyboardType="number-pad"
              maxLength={6}
              icon="keypad-outline"
            />
            <Input
              label="New Password"
              value={newPassword}
              onChangeText={(t) => { setNewPassword(t); setError(''); }}
              placeholder="Minimum 8 characters"
              secureTextEntry
              icon="lock-closed-outline"
            />
            <Input
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(t) => { setConfirmPassword(t); setError(''); }}
              placeholder="Re-enter password"
              secureTextEntry
              icon="lock-closed-outline"
            />
          </>
        )}

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button
          title={step === 0 ? 'Send OTP' : 'Reset Password'}
          onPress={step === 0 ? handleSendOtp : handleReset}
          loading={loading}
          style={styles.ctaBtn}
        />
      </ScrollView>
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
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['3xl'],
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['2xl'],
  },
  title: {
    ...type.h1,
    color: colors.midnight,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...type.body,
    color: colors.bark,
    marginBottom: spacing['2xl'],
    lineHeight: 23,
    maxWidth: 320,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0ED',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    ...type.caption,
    color: colors.error,
    flex: 1,
  },
  ctaBtn: {
    marginTop: spacing.sm,
  },
  // Success
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  successIcon: {
    marginBottom: spacing.xl,
  },
  successTitle: {
    ...type.h1,
    color: colors.midnight,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  successText: {
    ...type.body,
    color: colors.bark,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
    lineHeight: 23,
    maxWidth: 280,
  },
  successBtn: {
    width: '100%',
  },
});
