import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  StatusBar, Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const OTP_LENGTH = 6;

export default function OtpScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { email, phone, purpose = 'registration' } = route.params || {};
  const { verifyOtp } = useAuth();
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Countdown timer
  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  // Auto-focus first input
  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 300);
  }, []);

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text.slice(-1);
    setOtp(newOtp);
    setError('');

    if (text && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all filled
    if (newOtp.every(d => d !== '') && newOtp.join('').length === OTP_LENGTH) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code) => {
    const otpCode = code || otp.join('');
    if (otpCode.length !== OTP_LENGTH) {
      setError('Enter all 6 digits');
      shake();
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(email, otpCode, purpose);
      // Auth state change navigates automatically
    } catch (e) {
      setError(e.code === 'AUTH_002' ? 'OTP expired. Request a new one.' : 'Invalid OTP. Try again.');
      shake();
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    try {
      await api.sendOtp(email, purpose);
      setTimer(30);
      setCanResend(false);
      setError('');
    } catch (e) {
      setError('Failed to resend OTP');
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
        {/* Icon */}
        <View style={styles.iconWrap}>
          <View style={styles.iconInner}>
            <Ionicons name="mail" size={32} color={colors.primary} />
          </View>
          {/* Decorative ring */}
          <View style={styles.iconRing} />
        </View>

        <Text style={styles.title}>Verify via Email</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit OTP to{'\n'}
          <Text style={styles.phoneHighlight}>{email}</Text>
        </Text>

        {/* OTP Input */}
        <Animated.View style={[styles.otpRow, { transform: [{ translateX: shakeAnim }] }]}>
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={(ref) => (inputRefs.current[i] = ref)}
              value={digit}
              onChangeText={(text) => handleChange(text, i)}
              onKeyPress={(e) => handleKeyPress(e, i)}
              keyboardType="number-pad"
              maxLength={1}
              style={[
                styles.otpInput,
                digit && styles.otpInputFilled,
                error && styles.otpInputError,
              ]}
              selectionColor={colors.primary}
            />
          ))}
        </Animated.View>

        {error ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle" size={14} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Timer / Resend */}
        <View style={styles.timerArea}>
          {canResend ? (
            <TouchableOpacity onPress={handleResend} style={styles.resendBtn}>
              <Ionicons name="refresh" size={16} color={colors.primary} />
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.timerText}>
              Resend in <Text style={styles.timerCount}>{timer}s</Text>
            </Text>
          )}
        </View>

        <Button
          title="Verify"
          onPress={() => handleVerify()}
          loading={loading}
          style={styles.verifyBtn}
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
    alignItems: 'center',
  },
  iconWrap: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['2xl'],
  },
  iconInner: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.primary + '20',
  },
  title: {
    ...type.h1,
    color: colors.midnight,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...type.body,
    color: colors.bark,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
    lineHeight: 23,
  },
  phoneHighlight: {
    ...type.bodySemiBold,
    color: colors.charcoal,
  },
  otpRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.sand,
    backgroundColor: colors.white,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: colors.charcoal,
  },
  otpInputFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
  },
  otpInputError: {
    borderColor: colors.error,
    backgroundColor: '#FFF5F3',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  errorText: {
    ...type.caption,
    color: colors.error,
  },
  timerArea: {
    marginBottom: spacing.xl,
  },
  timerText: {
    ...type.caption,
    color: colors.bark,
  },
  timerCount: {
    ...type.captionMedium,
    color: colors.primary,
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.full,
  },
  resendText: {
    ...type.captionMedium,
    color: colors.primary,
  },
  verifyBtn: {
    width: '100%',
  },
});
