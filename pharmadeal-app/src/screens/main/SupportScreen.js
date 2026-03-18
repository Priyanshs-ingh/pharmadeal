import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, StatusBar, Linking, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';

const CATEGORIES = ['Billing', 'Technical', 'Orders', 'Other'];

export default function SupportScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState('Orders');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = () => {
    if (!message.trim()) {
      Alert.alert('Empty Message', 'Please describe your issue before sending');
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      Alert.alert(
        'Message Sent ✓',
        'We\'ve received your message. Our team will respond within 2 hours.',
        [{ text: 'OK', onPress: () => { setMessage(''); navigation.goBack(); } }]
      );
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
        <Text style={styles.headerTitle}>Contact Support</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Hours banner */}
        <View style={styles.hoursBanner}>
          <View style={styles.hoursLeft}>
            <View style={styles.hoursOnline}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Support Online</Text>
            </View>
            <Text style={styles.hoursText}>Mon–Sat, 9am–6pm IST</Text>
          </View>
          <Text style={styles.responseTime}>⚡ Avg response: &lt;2h</Text>
        </View>

        {/* Contact options */}
        <View style={styles.sectionTitle}>
          <Text style={styles.sectionTitleText}>Get in touch</Text>
        </View>

        <View style={styles.contactCards}>
          <TouchableOpacity
            style={styles.contactCard}
            onPress={() => Linking.openURL('tel:+911800123456')}
            activeOpacity={0.7}
          >
            <View style={[styles.contactIcon, { backgroundColor: '#E8F3FF' }]}>
              <Ionicons name="call" size={24} color={colors.info} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Call Us</Text>
              <Text style={styles.contactDetail}>+91 1800-123-456</Text>
              <Text style={styles.contactNote}>Mon–Sat, 9am–6pm</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.stone} />
          </TouchableOpacity>

          <View style={styles.cardDivider} />

          <TouchableOpacity
            style={styles.contactCard}
            onPress={() => Linking.openURL('https://wa.me/918001234567?text=Hi, I need help with PharmaDeal')}
            activeOpacity={0.7}
          >
            <View style={[styles.contactIcon, { backgroundColor: '#E8F9E8' }]}>
              <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>WhatsApp</Text>
              <Text style={styles.contactDetail}>+91 8001-234-567</Text>
              <Text style={styles.contactNote}>Fastest response</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.stone} />
          </TouchableOpacity>

          <View style={styles.cardDivider} />

          <TouchableOpacity
            style={styles.contactCard}
            onPress={() => Linking.openURL('mailto:support@pharmadeal.in')}
            activeOpacity={0.7}
          >
            <View style={[styles.contactIcon, { backgroundColor: colors.accentMuted }]}>
              <Ionicons name="mail" size={24} color={colors.accent} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Email</Text>
              <Text style={styles.contactDetail}>support@pharmadeal.in</Text>
              <Text style={styles.contactNote}>Detailed queries</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.stone} />
          </TouchableOpacity>
        </View>

        {/* Message form */}
        <View style={styles.formCard}>
          <View style={styles.formHeader}>
            <Ionicons name="chatbubbles-outline" size={18} color={colors.primary} />
            <Text style={styles.formTitle}>Send a Message</Text>
          </View>

          {/* Category */}
          <View style={styles.categoryWrap}>
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.categoryRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryBtn, category === cat && styles.categoryBtnActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.categoryBtnText, category === cat && styles.categoryBtnTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Message */}
          <View style={styles.messageWrap}>
            <Text style={styles.fieldLabel}>Describe your issue</Text>
            <TextInput
              style={styles.messageInput}
              placeholder="Tell us what's going on and how we can help..."
              placeholderTextColor={colors.stone}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{message.length}/500</Text>
          </View>

          {/* Send button */}
          <TouchableOpacity
            style={[styles.sendBtn, sending && styles.sendBtnDisabled]}
            onPress={handleSend}
            activeOpacity={0.85}
            disabled={sending}
          >
            {sending ? (
              <Text style={styles.sendBtnText}>Sending...</Text>
            ) : (
              <>
                <Ionicons name="send" size={16} color={colors.white} />
                <Text style={styles.sendBtnText}>Send Message</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.responseNote}>
            Typical response time: less than 2 hours during business hours
          </Text>
        </View>
      </ScrollView>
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

  scroll: { padding: spacing.xl, gap: spacing.base, paddingBottom: spacing['5xl'] },

  hoursBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F0FBF5', borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.success + '30', padding: spacing.base,
  },
  hoursLeft: { gap: spacing.xs },
  hoursOnline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success },
  onlineText: { ...type.captionMedium, color: colors.success },
  hoursText: { ...type.caption, color: colors.bark },
  responseTime: { ...type.captionMedium, color: colors.charcoal },

  sectionTitle: { marginTop: spacing.sm },
  sectionTitleText: { ...type.h3, color: colors.midnight },

  contactCards: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, overflow: 'hidden',
  },
  contactCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingHorizontal: spacing.base, paddingVertical: spacing.base,
  },
  cardDivider: { height: 1, backgroundColor: colors.cream, marginHorizontal: spacing.base },
  contactIcon: {
    width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
  },
  contactInfo: { flex: 1 },
  contactTitle: { ...type.bodySemiBold, color: colors.charcoal },
  contactDetail: { ...type.captionMedium, color: colors.bark, marginTop: 1 },
  contactNote: { ...type.small, color: colors.stone, marginTop: 1 },

  formCard: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.xl, gap: spacing.base,
  },
  formHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  formTitle: { ...type.bodySemiBold, color: colors.charcoal },

  categoryWrap: { gap: spacing.sm },
  fieldLabel: { ...type.captionMedium, color: colors.charcoal },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryBtn: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, backgroundColor: colors.cream,
    borderWidth: 1, borderColor: colors.sand,
  },
  categoryBtnActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
  categoryBtnText: { ...type.captionMedium, color: colors.bark },
  categoryBtnTextActive: { color: colors.primary },

  messageWrap: { gap: spacing.sm },
  messageInput: {
    backgroundColor: colors.ivory, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.sand,
    padding: spacing.base, ...type.body, color: colors.charcoal,
    minHeight: 120,
  },
  charCount: { ...type.small, color: colors.stone, alignSelf: 'flex-end' },

  sendBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.lg, height: 52,
  },
  sendBtnDisabled: { opacity: 0.6 },
  sendBtnText: { ...type.button, color: colors.white },
  responseNote: { ...type.small, color: colors.stone, textAlign: 'center' },
});
