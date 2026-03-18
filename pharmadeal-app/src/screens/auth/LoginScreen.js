import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    if (!email || !email.includes('@')) {
      setError('Enter a valid email address');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      // Navigation handled by auth state change
    } catch (e) {
      if (e.code === 'AUTH_003') {
        setError('Account suspended. Contact support.');
      } else if (e.code === 'AUTH_005') {
        setError('Too many attempts. Try again later.');
      } else {
        setError('Invalid email or password');
      }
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
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header area */}
        <View style={[styles.headerArea, { paddingTop: insets.top + spacing.xl }]}>
          {/* Decorative cross pattern */}
          <View style={styles.decoration}>
            <View style={[styles.decoLine, styles.decoLineH]} />
            <View style={[styles.decoLine, styles.decoLineV]} />
          </View>

          <View style={styles.logoRow}>
            <View style={styles.logoPill}>
              <Ionicons name="medical" size={22} color={colors.white} />
            </View>
            <Text style={styles.logoText}>PharmaDeal</Text>
          </View>

          <Text style={styles.heroTitle}>Welcome{'\n'}back</Text>
          <Text style={styles.heroSub}>
            Sign in to access deals, manage orders, and grow your pharma business.
          </Text>
        </View>

        {/* Form */}
        <View style={styles.formArea}>
          <Input
            label="Email Address"
            value={email}
            onChangeText={(t) => { setEmail(t.trim()); setError(''); }}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            icon="mail-outline"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={(t) => { setPassword(t); setError(''); }}
            placeholder="Enter your password"
            secureTextEntry
            icon="lock-closed-outline"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            onPress={() => navigation.navigate('ForgotPassword')}
            style={styles.forgotBtn}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginBtn}
          />

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* OTP Login */}
          <Button
            title="Sign in with OTP"
            onPress={() => navigation.navigate('OtpLogin')}
            variant="outline"
            icon={<Ionicons name="mail-outline" size={18} color={colors.primary} />}
          />
        </View>

        {/* Register link */}
        <View style={styles.bottomArea}>
          <Text style={styles.registerText}>Don't have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
  },
  headerArea: {
    paddingBottom: spacing['2xl'],
  },
  decoration: {
    position: 'absolute',
    top: 60,
    right: -10,
    width: 60,
    height: 60,
    opacity: 0.12,
  },
  decoLine: {
    position: 'absolute',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  decoLineH: {
    width: 60,
    height: 4,
    top: 28,
  },
  decoLineV: {
    width: 4,
    height: 60,
    left: 28,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoPill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  logoText: {
    ...type.h2,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  heroTitle: {
    ...type.hero,
    color: colors.midnight,
    marginBottom: spacing.md,
  },
  heroSub: {
    ...type.body,
    color: colors.bark,
    maxWidth: '85%',
    lineHeight: 23,
  },
  formArea: {
    flex: 1,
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
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
    paddingVertical: spacing.xs,
  },
  forgotText: {
    ...type.captionMedium,
    color: colors.primary,
  },
  loginBtn: {
    marginBottom: spacing.lg,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.sand,
  },
  dividerText: {
    ...type.caption,
    color: colors.stone,
    marginHorizontal: spacing.base,
  },
  bottomArea: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['2xl'],
    gap: spacing.xs,
  },
  registerText: {
    ...type.caption,
    color: colors.bark,
  },
  registerLink: {
    ...type.captionMedium,
    color: colors.primary,
  },
});
