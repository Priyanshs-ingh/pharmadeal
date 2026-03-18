import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Switch, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export default function ProfileScreen({ navigation }) {
  const { user, logout, activeRole } = useAuth();
  const insets = useSafeAreaInsets();
  const [subscribed, setSubscribed] = useState(false); // Mock state

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => navigation.navigate('HomeTab') },
    ]);
  };

  const MENU_SECTIONS = [
    {
      title: 'Account',
      items: [
        { icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile' },
        { icon: 'document-text-outline', label: 'My Documents', screen: 'Documents' },
        { icon: 'notifications-outline', label: 'Notifications', screen: 'Notifications', badge: 3 },
        { icon: 'heart-outline', label: 'Favourites', screen: 'Favourites' },
      ],
    },
    {
      title: activeRole === 'distributor' ? 'Business' : 'Orders',
      items: activeRole === 'distributor'
        ? [
            { icon: 'receipt-outline', label: 'Order Management', screen: 'DistributorOrders' },
            { icon: 'cube-outline', label: 'Inventory', screen: 'Inventory' },
            { icon: 'bar-chart-outline', label: 'Analytics', screen: 'Analytics' },
            { icon: 'card-outline', label: 'Bank Details', screen: 'BankDetails' },
          ]
        : [
            { icon: 'receipt-outline', label: 'My Orders', screen: 'Orders' },
            { icon: 'time-outline', label: 'Recently Viewed', screen: 'RecentlyViewed' },
          ],
    },
    {
      title: 'Support',
      items: [
        { icon: 'help-circle-outline', label: 'Help Center', screen: 'Help' },
        { icon: 'chatbubble-outline', label: 'Contact Support', screen: 'Support' },
        { icon: 'document-outline', label: 'Terms & Privacy', screen: 'Terms' },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={22} color={colors.charcoal} />
          </TouchableOpacity>
        </View>

        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.full_name || 'U')[0].toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.full_name || 'User Name'}</Text>
            <Text style={styles.profilePhone}>+91 {user?.phone || ''}</Text>
            <View style={styles.roleBadge}>
              <Ionicons
                name={activeRole === 'distributor' ? 'cube' : 'storefront'}
                size={12}
                color={colors.primary}
              />
              <Text style={styles.roleBadgeText}>
                {activeRole === 'distributor' ? 'Distributor' : 'Retailer'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('EditProfile')}>
            <Ionicons name="create-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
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
            <Text style={styles.verifyText}>
              {user?.verification_status === 'approved'
                ? 'Your documents have been verified'
                : 'Your documents are under review'
              }
            </Text>
          </View>
        </View>

        {/* ========== SUBSCRIPTION CARD (₹299) ========== */}
        <View style={styles.subscriptionCard}>
          {/* Decorative elements */}
          <View style={styles.subDecoCircle1} />
          <View style={styles.subDecoCircle2} />

          <View style={styles.subContent}>
            <View style={styles.subHeader}>
              <View style={styles.subCrown}>
                <Ionicons name="diamond" size={20} color={colors.gold} />
              </View>
              <View>
                <Text style={styles.subTitle}>PharmaDeal Pro</Text>
                <Text style={styles.subTagline}>Unlock the full platform</Text>
              </View>
            </View>

            {/* Price */}
            <View style={styles.priceArea}>
              <Text style={styles.subPrice}>₹299</Text>
              <Text style={styles.subPricePer}>/month</Text>
              <View style={styles.subSaveBadge}>
                <Text style={styles.subSaveText}>Save 40%</Text>
              </View>
            </View>

            {/* Features */}
            <View style={styles.subFeatures}>
              {[
                'Unlimited deal browsing & listing',
                'Priority order processing',
                'Real-time price drop alerts',
                'Advanced analytics & insights',
                'Dedicated customer support',
                'Bulk upload & CSV import',
              ].map((feature, i) => (
                <View key={i} style={styles.subFeatureRow}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.gold} />
                  <Text style={styles.subFeatureText}>{feature}</Text>
                </View>
              ))}
            </View>

            {/* CTA */}
            {subscribed ? (
              <View style={styles.subActiveState}>
                <View style={styles.subActiveBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                  <Text style={styles.subActiveText}>Active until Apr 13, 2026</Text>
                </View>
                <TouchableOpacity style={styles.subManageBtn}>
                  <Text style={styles.subManageText}>Manage Subscription</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.subCta}
                activeOpacity={0.85}
                onPress={() => {
                  Alert.alert(
                    'Subscribe to Pro',
                    'You\'ll be redirected to complete payment of ₹299/month.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Subscribe',
                        onPress: async () => {
                          try {
                            await api.subscribe('pro_monthly');
                            setSubscribed(true);
                          } catch (e) {
                            Alert.alert('Error', e.message || 'Subscription failed');
                          }
                        },
                      },
                    ]
                  );
                }}
              >
                <Text style={styles.subCtaText}>Subscribe Now — ₹299/mo</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.midnight} />
              </TouchableOpacity>
            )}

            <Text style={styles.subDisclaimer}>
              Cancel anytime. 7-day free trial for new users.
            </Text>
          </View>
        </View>

        {/* Menu sections */}
        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, i) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.menuItem, i < section.items.length - 1 && styles.menuItemBorder]}
                  activeOpacity={0.6}
                  onPress={() => item.screen && navigation.navigate(item.screen)}
                >
                  <View style={styles.menuLeft}>
                    <Ionicons name={item.icon} size={20} color={colors.bark} />
                    <Text style={styles.menuLabel}>{item.label}</Text>
                  </View>
                  <View style={styles.menuRight}>
                    {item.badge && (
                      <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                    <Ionicons name="chevron-forward" size={16} color={colors.stone} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>PharmaDeal v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.base,
  },
  headerTitle: {
    ...type.h1,
    color: colors.midnight,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Profile card
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.base,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.base,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...type.bodySemiBold,
    color: colors.charcoal,
    fontSize: 17,
  },
  profilePhone: {
    ...type.caption,
    color: colors.bark,
    marginTop: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  roleBadgeText: {
    ...type.small,
    color: colors.primary,
    fontWeight: '600',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Verify banner
  verifyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: spacing.base,
    gap: spacing.md,
  },
  verifyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyInfo: {
    flex: 1,
  },
  verifyTitle: {
    ...type.captionMedium,
    color: colors.charcoal,
  },
  verifyText: {
    ...type.small,
    color: colors.bark,
    marginTop: 1,
  },

  // ====== SUBSCRIPTION CARD ======
  subscriptionCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    backgroundColor: colors.midnight,
    borderRadius: radius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  subDecoCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(196, 150, 12, 0.08)',
    top: -60,
    right: -40,
  },
  subDecoCircle2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(196, 150, 12, 0.05)',
    bottom: -30,
    left: -30,
  },
  subContent: {
    padding: spacing.xl,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  subCrown: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(196, 150, 12, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTitle: {
    ...type.h2,
    color: colors.white,
  },
  subTagline: {
    ...type.caption,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 1,
  },
  priceArea: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  subPrice: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: -1,
  },
  subPricePer: {
    ...type.body,
    color: 'rgba(255,255,255,0.5)',
  },
  subSaveBadge: {
    backgroundColor: 'rgba(196, 150, 12, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    marginLeft: spacing.sm,
  },
  subSaveText: {
    ...type.small,
    color: colors.gold,
    fontWeight: '700',
  },
  subFeatures: {
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  subFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  subFeatureText: {
    ...type.body,
    color: 'rgba(255,255,255,0.8)',
  },
  subCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    borderRadius: radius.lg,
    height: 54,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  subCtaText: {
    ...type.button,
    color: colors.midnight,
  },
  subActiveState: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  subActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(34, 160, 107, 0.15)',
    padding: spacing.md,
    borderRadius: radius.md,
  },
  subActiveText: {
    ...type.captionMedium,
    color: colors.success,
  },
  subManageBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.md,
  },
  subManageText: {
    ...type.captionMedium,
    color: 'rgba(255,255,255,0.6)',
  },
  subDisclaimer: {
    ...type.small,
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
  },

  // Menu
  menuSection: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  menuSectionTitle: {
    ...type.label,
    color: colors.bark,
    fontSize: 10,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.sand,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.cream,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuLabel: {
    ...type.bodyMedium,
    color: colors.charcoal,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuBadge: {
    backgroundColor: colors.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBadgeText: {
    ...type.small,
    color: colors.white,
    fontWeight: '700',
    fontSize: 10,
  },
  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    paddingVertical: spacing.base,
    gap: spacing.sm,
    backgroundColor: '#FFF0ED',
    borderRadius: radius.lg,
  },
  logoutText: {
    ...type.bodySemiBold,
    color: colors.error,
  },
  version: {
    ...type.small,
    color: colors.stone,
    textAlign: 'center',
    paddingVertical: spacing.xl,
    paddingBottom: spacing['4xl'],
  },
});
