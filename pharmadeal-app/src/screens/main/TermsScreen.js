import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';

const TERMS_CONTENT = [
  {
    title: '1. Acceptance of Terms',
    body: 'By downloading, installing, or using the PharmaDeal application ("Platform"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our Platform. These Terms constitute a legally binding agreement between you and PharmaDeal Technologies Private Limited.',
  },
  {
    title: '2. Use of the Platform',
    body: 'PharmaDeal is a B2B pharmaceutical marketplace connecting licensed distributors with registered retail pharmacies. Use of this Platform is restricted to verified business entities holding valid Drug Licenses issued under the Drugs and Cosmetics Act, 1940. Personal use, resale to end consumers, or use by unlicensed entities is strictly prohibited.',
  },
  {
    title: '3. User Conduct',
    body: 'Users must: (a) provide accurate and complete registration information; (b) maintain the confidentiality of their account credentials; (c) not misuse, reverse-engineer, or circumvent any Platform feature; (d) comply with all applicable laws including the Drugs & Cosmetics Act, GST regulations, and the Pharmacy Act; (e) not post false, misleading, or fraudulent listings.',
  },
  {
    title: '4. Payments & Transactions',
    body: 'All transactions are facilitated between buyers and sellers. PharmaDeal does not hold funds or act as a payment intermediary unless expressly stated. Payment disputes should be resolved between the parties. PharmaDeal may provide escrow or payment services in future updates subject to separate terms.',
  },
  {
    title: '5. Subscription',
    body: 'Access to premium features requires a valid subscription at ₹299/month (or as published). Subscriptions auto-renew unless cancelled. A 7-day free trial is offered to new verified users. PharmaDeal reserves the right to modify pricing with 30 days\' notice to existing subscribers.',
  },
  {
    title: '6. Intellectual Property',
    body: 'All content, trademarks, logos, and software on the Platform are the exclusive property of PharmaDeal Technologies Private Limited. Users may not copy, reproduce, distribute, or create derivative works without prior written consent. User-generated content remains the property of the user but grants PharmaDeal a license to use it for platform operations.',
  },
  {
    title: '7. Limitation of Liability',
    body: 'PharmaDeal shall not be liable for indirect, incidental, consequential, or punitive damages arising from Platform use, including deal disputes, product quality issues, or delivery failures. Our total liability shall not exceed the subscription fees paid in the three months preceding the claim.',
  },
  {
    title: '8. Governing Law',
    body: 'These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Bengaluru, Karnataka. We encourage amicable resolution before initiating legal proceedings.',
  },
];

const PRIVACY_CONTENT = [
  {
    title: '1. Information We Collect',
    body: 'We collect: (a) Registration data — name, phone, email, business name, Drug License number, GST number; (b) Usage data — pages visited, deals viewed, search queries, app interactions; (c) Transaction data — orders placed, amounts, payment methods; (d) Device data — device ID, OS version, IP address for security purposes.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your information is used to: verify your identity and business credentials; facilitate transactions between buyers and sellers; send order notifications, deal alerts, and platform updates; improve our services through analytics; comply with legal obligations under Indian law; detect and prevent fraud or misuse.',
  },
  {
    title: '3. Data Sharing',
    body: 'We do not sell your personal data to third parties. We share data with: transaction counterparties (e.g., distributor name shared with retailer when placing an order); service providers (payment processors, cloud hosting, analytics) bound by confidentiality agreements; law enforcement when required by applicable Indian law.',
  },
  {
    title: '4. Data Security',
    body: 'We implement industry-standard security measures including 256-bit SSL/TLS encryption for data in transit, AES-256 encryption for sensitive data at rest, multi-factor authentication for account access, regular security audits and penetration testing, and access controls limiting data to authorized personnel.',
  },
  {
    title: '5. Your Rights',
    body: 'Under applicable Indian data protection laws, you have the right to: access your personal data; correct inaccurate information; request deletion of your account and associated data (subject to legal retention requirements); withdraw consent for marketing communications; receive your data in a portable format on request.',
  },
  {
    title: '6. Data Retention',
    body: 'We retain personal data for as long as your account is active and for a period thereafter as required by law (typically 7 years for financial records). Transaction data may be retained for longer periods to comply with GST and drug regulatory requirements under Indian law.',
  },
  {
    title: '7. Contact Us',
    body: 'For privacy concerns, data requests, or to exercise your rights, contact our Data Protection Officer at: privacy@pharmadeal.in or write to: PharmaDeal Technologies Pvt. Ltd., Koramangala, Bengaluru, Karnataka 560034. We will respond within 30 days.',
  },
];

function Section({ section }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <Text style={styles.sectionBody}>{section.body}</Text>
    </View>
  );
}

export default function TermsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('terms');

  const content = activeTab === 'terms' ? TERMS_CONTENT : PRIVACY_CONTENT;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Privacy</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'terms' && styles.tabActive]}
          onPress={() => setActiveTab('terms')}
        >
          <Text style={[styles.tabLabel, activeTab === 'terms' && styles.tabLabelActive]}>
            Terms of Service
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'privacy' && styles.tabActive]}
          onPress={() => setActiveTab('privacy')}
        >
          <Text style={[styles.tabLabel, activeTab === 'privacy' && styles.tabLabelActive]}>
            Privacy Policy
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Last updated */}
        <View style={styles.updateRow}>
          <Ionicons name="time-outline" size={13} color={colors.stone} />
          <Text style={styles.updateText}>Last updated: January 1, 2025</Text>
        </View>

        {/* Intro */}
        <View style={styles.introBanner}>
          <Ionicons
            name={activeTab === 'terms' ? 'document-text' : 'shield-checkmark'}
            size={20}
            color={colors.primary}
          />
          <Text style={styles.introText}>
            {activeTab === 'terms'
              ? 'Please read these terms carefully before using PharmaDeal.'
              : 'Your privacy matters to us. Here\'s how we handle your data.'
            }
          </Text>
        </View>

        {/* Content */}
        {content.map((section, i) => (
          <Section key={i} section={section} />
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            PharmaDeal Technologies Private Limited · CIN: U74999KA2024PTC000000 ·{'\n'}
            Bengaluru, Karnataka, India 560034
          </Text>
          <Text style={styles.footerContact}>legal@pharmadeal.in</Text>
        </View>
      </ScrollView>
    </View>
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

  tabs: {
    flexDirection: 'row', backgroundColor: colors.cream,
    borderBottomWidth: 1, borderBottomColor: colors.sand,
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.md,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.primary, backgroundColor: colors.ivory },
  tabLabel: { ...type.captionMedium, color: colors.bark },
  tabLabelActive: { color: colors.primary },

  scroll: { padding: spacing.xl, gap: spacing.base, paddingBottom: spacing['5xl'] },

  updateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  updateText: { ...type.caption, color: colors.stone },

  introBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md,
    backgroundColor: colors.primaryMuted, borderRadius: radius.lg,
    padding: spacing.base, borderWidth: 1, borderColor: colors.primary + '20',
  },
  introText: { ...type.body, color: colors.primaryDark, flex: 1 },

  section: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.xl, gap: spacing.md,
  },
  sectionTitle: { ...type.bodySemiBold, color: colors.midnight, fontSize: 15 },
  sectionBody: { ...type.body, color: colors.bark, lineHeight: 24 },

  footer: {
    alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xl,
    borderTopWidth: 1, borderTopColor: colors.sand,
  },
  footerText: { ...type.small, color: colors.stone, textAlign: 'center', lineHeight: 18 },
  footerContact: { ...type.captionMedium, color: colors.primary },
});
