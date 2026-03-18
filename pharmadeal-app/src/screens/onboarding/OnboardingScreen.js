import React, { useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, StatusBar, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { Button } from '../../components/Button';

const SLIDES = [
  {
    id: '1',
    icon: 'medical',
    iconBg: colors.primaryMuted,
    iconColor: colors.primary,
    tag: 'FOR RETAILERS & DISTRIBUTORS',
    title: 'The smartest way\nto deal in pharma',
    description: 'One platform to buy and sell medicines. Get the best deals from verified distributors across India.',
    accent: colors.primary,
    bg: colors.ivory,
  },
  {
    id: '2',
    icon: 'pricetag',
    iconBg: colors.accentMuted,
    iconColor: colors.accent,
    tag: 'UNBEATABLE DEALS',
    title: 'Discounts that\nactually matter',
    description: 'Browse thousands of deals with up to 40% off MRP. Short-expiry, bulk, clearance — all verified.',
    accent: colors.accent,
    bg: '#FFFAF5',
  },
  {
    id: '3',
    icon: 'swap-horizontal',
    iconBg: '#EDE8FF',
    iconColor: '#6B4EFF',
    tag: 'BUY & SELL BOTH',
    title: 'Switch roles\nin one tap',
    description: 'Retailer today, distributor tomorrow. List your deals or shop from others — all from one account.',
    accent: '#6B4EFF',
    bg: '#F8F5FF',
  },
  {
    id: '4',
    icon: 'shield-checkmark',
    iconBg: '#E0F5ED',
    iconColor: colors.success,
    tag: 'TRUSTED & VERIFIED',
    title: 'Every seller\nis verified',
    description: 'Drug license, GST, documents — we verify everything. Your business, protected.',
    accent: colors.success,
    bg: '#F2FFF8',
  },
];

export default function OnboardingScreen({ navigation }) {
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const handleMomentumEnd = useCallback((e) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / screenWidth);
    setCurrentIndex(index);
  }, [screenWidth]);

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      scrollViewRef.current?.scrollTo({ x: nextIndex * screenWidth, animated: true });
      setCurrentIndex(nextIndex);
    } else {
      navigation.replace('Login');
    }
  };

  const skip = () => {
    navigation.replace('Login');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <TouchableOpacity onPress={skip} style={[styles.skipBtn, { top: insets.top + spacing.base }]}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={screenWidth}
        snapToAlignment="start"
        style={styles.scrollView}
      >
        {SLIDES.map((item, index) => {
          const inputRange = [
            (index - 1) * screenWidth,
            index * screenWidth,
            (index + 1) * screenWidth,
          ];

          const translateY = scrollX.interpolate({
            inputRange,
            outputRange: [50, 0, 50],
            extrapolate: 'clamp',
          });

          const contentOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });

          const iconScale = scrollX.interpolate({
            inputRange,
            outputRange: [0.6, 1, 0.6],
            extrapolate: 'clamp',
          });

          return (
            <View key={item.id} style={[styles.slide, { width: screenWidth, backgroundColor: item.bg }]}>
              <View style={[styles.decoCircle, styles.decoCircle1, { borderColor: item.accent + '10' }]} />
              <View style={[styles.decoCircle, styles.decoCircle2, { borderColor: item.accent + '08' }]} />

              <Animated.View style={[
                styles.slideContent,
                { opacity: contentOpacity, transform: [{ translateY }] },
              ]}>
                <Animated.View style={[
                  styles.iconContainer,
                  { backgroundColor: item.iconBg, transform: [{ scale: iconScale }] },
                ]}>
                  <Ionicons name={item.icon} size={48} color={item.iconColor} />
                </Animated.View>

                <View style={[styles.tagPill, { backgroundColor: item.accent + '15' }]}>
                  <Text style={[styles.tagText, { color: item.accent }]}>{item.tag}</Text>
                </View>

                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </Animated.View>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.bottomArea, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => {
            const dotWidth = scrollX.interpolate({
              inputRange: [(i - 1) * screenWidth, i * screenWidth, (i + 1) * screenWidth],
              outputRange: [8, 28, 8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange: [(i - 1) * screenWidth, i * screenWidth, (i + 1) * screenWidth],
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: dotWidth,
                    opacity: dotOpacity,
                    backgroundColor: SLIDES[currentIndex]?.accent || colors.primary,
                  },
                ]}
              />
            );
          })}
        </View>

        <Button
          title={currentIndex === SLIDES.length - 1 ? "Let's Go" : 'Next'}
          onPress={goNext}
          style={[styles.ctaBtn, { backgroundColor: SLIDES[currentIndex]?.accent || colors.primary }]}
          icon={
            currentIndex === SLIDES.length - 1
              ? <Ionicons name="arrow-forward" size={20} color={colors.white} />
              : null
          }
        />

        <TouchableOpacity onPress={() => navigation.replace('Login')} style={styles.loginLink}>
          <Text style={styles.loginText}>
            Already have an account? <Text style={styles.loginBold}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  skipBtn: {
    position: 'absolute',
    right: spacing.lg,
    zIndex: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  skipText: {
    ...type.bodyMedium,
    color: colors.bark,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
    overflow: 'hidden',
  },
  decoCircle: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 9999,
  },
  decoCircle1: {
    width: '80%',
    aspectRatio: 1,
    top: '-5%',
    right: '-20%',
  },
  decoCircle2: {
    width: '50%',
    aspectRatio: 1,
    bottom: '8%',
    left: '-15%',
  },
  slideContent: {
    alignItems: 'center',
    maxWidth: 340,
    width: '100%',
    paddingHorizontal: spacing.base,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['2xl'],
  },
  tagPill: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    marginBottom: spacing.lg,
  },
  tagText: {
    ...type.label,
    fontSize: 10,
  },
  title: {
    ...type.hero,
    color: colors.midnight,
    textAlign: 'center',
    marginBottom: spacing.base,
  },
  description: {
    ...type.body,
    color: colors.bark,
    textAlign: 'center',
    lineHeight: 24,
  },
  bottomArea: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  ctaBtn: {
    width: '100%',
    marginBottom: spacing.base,
  },
  loginLink: {
    paddingVertical: spacing.sm,
  },
  loginText: {
    ...type.caption,
    color: colors.bark,
  },
  loginBold: {
    ...type.captionMedium,
    color: colors.primary,
  },
});
