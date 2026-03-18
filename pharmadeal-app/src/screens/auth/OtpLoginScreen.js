import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { api } from '../../services/api';

export default function OtpLoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    setError('');
    if (!email || !email.includes('@')) {
      setError('Enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await api.sendOtp(email, 'login');
      navigation.navigate('OtpVerify', { email, purpose: 'login' });
    } catch (e) {
      setError(e.message || 'Failed to send OTP. Check your email.');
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

      <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { top: insets.top + spacing.base }]}>
        <Ionicons name="arrow-back" size={24} color={colors.charcoal} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Ionicons name="mail-outline" size={32} color={colors.primary} />
        </View>

        <Text style={styles.title}>Sign in with OTP</Text>
        <Text style={styles.subtitle}>
          We'll send a 6-digit verification code to your registered email address.
        </Text>

        <Input
          label="Email Address"
          value={email}
          onChangeText={(t) => { setEmail(t.trim()); setError(''); }}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          icon="mail-outline"
          error={error}
        />

        <Button
          title="Send OTP"
          onPress={handleSendOtp}
          loading={loading}
          style={styles.sendBtn}
          icon={<Ionicons name="mail-outline" size={18} color={colors.white} />}
        />

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.switchLink}>
          <Text style={styles.switchText}>
            Sign in with <Text style={styles.switchBold}>password</Text> instead
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  backBtn: {
    position: 'absolute',
    left: spacing.xl,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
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
    maxWidth: 300,
  },
  sendBtn: {
    marginTop: spacing.md,
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  switchText: {
    ...type.caption,
    color: colors.bark,
  },
  switchBold: {
    ...type.captionMedium,
    color: colors.primary,
  },
});
