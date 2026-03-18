import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, StatusBar, Linking, LayoutAnimation, UIManager, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQ_SECTIONS = [
  {
    id: 'getting_started',
    title: 'Getting Started',
    icon: 'rocket-outline',
    faqs: [
      {
        q: 'How do I register on PharmaDeal?',
        a: 'Download the app, tap "Register", choose your role (Retailer or Distributor), fill in your business details, and upload your documents. After verification (2–3 days), you\'re ready to go.',
      },
      {
        q: 'What documents do I need to register?',
        a: 'You\'ll need: Drug License, GST Certificate, PAN Card, and a valid Aadhaar for identity verification. All documents must be clear and legible.',
      },
      {
        q: 'How long does account verification take?',
        a: 'Account verification typically takes 2–3 business days. You\'ll receive a push notification and email once your account is approved.',
      },
    ],
  },
  {
    id: 'orders',
    title: 'Orders & Payments',
    icon: 'receipt-outline',
    faqs: [
      {
        q: 'How do I place an order?',
        a: 'Browse deals, tap on a deal you want, adjust the quantity, and tap "Place Order". The distributor will confirm the order and arrange delivery.',
      },
      {
        q: 'What payment methods are accepted?',
        a: 'PharmaDeal supports bank transfers (NEFT/RTGS/UPI) and cash on delivery (COD) for eligible orders. Credit terms may be available based on your history.',
      },
      {
        q: 'Can I cancel an order after placing it?',
        a: 'Orders can be cancelled before the distributor confirms them. Once confirmed, cancellation depends on the distributor\'s policy. Contact support for assistance.',
      },
    ],
  },
  {
    id: 'deals',
    title: 'Deals & Medicines',
    icon: 'pricetag-outline',
    faqs: [
      {
        q: 'How are deal prices determined?',
        a: 'Distributors set their own deal prices, which must be below MRP. PharmaDeal verifies all pricing to ensure compliance with drug pricing regulations.',
      },
      {
        q: 'What is a short-expiry deal?',
        a: 'Short-expiry deals are medicines with less than 6 months of shelf life. They\'re listed at extra discounts. Ensure you can sell them before expiry before purchasing.',
      },
      {
        q: 'Are all medicines on the platform genuine?',
        a: 'Yes. All distributors are verified with valid Drug Licenses. We conduct periodic audits to ensure product authenticity and compliance with regulatory standards.',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account & Verification',
    icon: 'person-circle-outline',
    faqs: [
      {
        q: 'How do I switch between Retailer and Distributor roles?',
        a: 'If your account is approved for both roles, tap the role switcher at the top right of the home screen. Each role has its own dashboard and features.',
      },
      {
        q: 'My document was rejected. What should I do?',
        a: 'Go to Profile → My Documents → find the rejected document → tap "Re-upload". Ensure the document is clear, not cropped, and all details are readable.',
      },
      {
        q: 'How do I reset my password?',
        a: 'On the login screen, tap "Forgot Password", enter your registered phone number, and follow the OTP verification steps to set a new password.',
      },
    ],
  },
];

function FaqItem({ faq }) {
  const [open, setOpen] = useState(false);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(v => !v);
  };

  return (
    <View style={styles.faqItem}>
      <TouchableOpacity style={styles.faqQuestion} onPress={toggle} activeOpacity={0.7}>
        <Text style={styles.faqQText}>{faq.q}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.bark} />
      </TouchableOpacity>
      {open && (
        <View style={styles.faqAnswer}>
          <Text style={styles.faqAText}>{faq.a}</Text>
        </View>
      )}
    </View>
  );
}

function FaqSection({ section }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setCollapsed(v => !v);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.sectionHeaderLeft}>
          <View style={styles.sectionIcon}>
            <Ionicons name={section.icon} size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
        <Ionicons name={collapsed ? 'add' : 'remove'} size={18} color={colors.bark} />
      </TouchableOpacity>

      {!collapsed && (
        <View style={styles.sectionBody}>
          {section.faqs.map((faq, i) => (
            <View key={i}>
              <FaqItem faq={faq} />
              {i < section.faqs.length - 1 && <View style={styles.faqDivider} />}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function HelpScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');

  const filteredSections = search.trim().length > 0
    ? FAQ_SECTIONS.map(s => ({
        ...s,
        faqs: s.faqs.filter(f =>
          f.q.toLowerCase().includes(search.toLowerCase()) ||
          f.a.toLowerCase().includes(search.toLowerCase())
        ),
      })).filter(s => s.faqs.length > 0)
    : FAQ_SECTIONS;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help Center</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.stone} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search FAQs..."
            placeholderTextColor={colors.stone}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={colors.stone} />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick contact */}
        {!search && (
          <View style={styles.contactStrip}>
            <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('tel:+918001234567')}>
              <View style={[styles.contactIcon, { backgroundColor: '#E8F3FF' }]}>
                <Ionicons name="call" size={20} color={colors.info} />
              </View>
              <Text style={styles.contactLabel}>Call Us</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('https://wa.me/918001234567')}>
              <View style={[styles.contactIcon, { backgroundColor: '#E8F9E8' }]}>
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
              </View>
              <Text style={styles.contactLabel}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('mailto:support@pharmadeal.in')}>
              <View style={[styles.contactIcon, { backgroundColor: colors.accentMuted }]}>
                <Ionicons name="mail" size={20} color={colors.accent} />
              </View>
              <Text style={styles.contactLabel}>Email</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* FAQ sections */}
        {filteredSections.length === 0 ? (
          <View style={styles.noResults}>
            <Ionicons name="search-outline" size={32} color={colors.stone} />
            <Text style={styles.noResultsText}>No results for "{search}"</Text>
          </View>
        ) : (
          <View style={styles.faqContainer}>
            {filteredSections.map(section => (
              <FaqSection key={section.id} section={section} />
            ))}
          </View>
        )}

        {/* Contact support link */}
        <TouchableOpacity style={styles.contactSupportBanner} onPress={() => navigation.navigate('Support')}>
          <View>
            <Text style={styles.contactSupportTitle}>Still need help?</Text>
            <Text style={styles.contactSupportSub}>Our team is here for you</Text>
          </View>
          <View style={styles.contactSupportArrow}>
            <Ionicons name="arrow-forward" size={18} color={colors.white} />
          </View>
        </TouchableOpacity>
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

  scroll: { padding: spacing.xl, gap: spacing.base, paddingBottom: spacing['5xl'] },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.white, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.sand, paddingHorizontal: spacing.base, height: 46,
  },
  searchInput: { flex: 1, ...type.body, color: colors.charcoal },

  contactStrip: { flexDirection: 'row', gap: spacing.md },
  contactCard: {
    flex: 1, alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, paddingVertical: spacing.base,
  },
  contactIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  contactLabel: { ...type.captionMedium, color: colors.charcoal },

  faqContainer: { gap: spacing.sm },

  section: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: spacing.base,
  },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sectionIcon: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primaryMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { ...type.bodySemiBold, color: colors.charcoal },
  sectionBody: { borderTopWidth: 1, borderTopColor: colors.cream },

  faqItem: { paddingHorizontal: spacing.base },
  faqQuestion: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: spacing.base, gap: spacing.md,
  },
  faqQText: { ...type.bodyMedium, color: colors.charcoal, flex: 1 },
  faqAnswer: {
    paddingBottom: spacing.base, paddingRight: spacing.lg,
  },
  faqAText: { ...type.body, color: colors.bark, lineHeight: 22 },
  faqDivider: { height: 1, backgroundColor: colors.cream, marginHorizontal: spacing.xs },

  noResults: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing['3xl'] },
  noResultsText: { ...type.body, color: colors.bark },

  contactSupportBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl,
  },
  contactSupportTitle: { ...type.bodySemiBold, color: colors.white },
  contactSupportSub: { ...type.caption, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  contactSupportArrow: {
    width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
});
