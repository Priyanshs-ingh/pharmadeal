import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../theme';
import { useAuth } from '../context/AuthContext';

// Screens
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import OtpLoginScreen from '../screens/auth/OtpLoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import RetailerHome from '../screens/main/RetailerHome';
import DistributorHome from '../screens/main/DistributorHome';
import SearchScreen from '../screens/main/SearchScreen';
import DealDetailScreen from '../screens/main/DealDetailScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import OrdersScreen from '../screens/main/OrdersScreen';
import NotificationsScreen from '../screens/main/NotificationsScreen';
import CreateDealScreen from '../screens/main/CreateDealScreen';
import MyDealsScreen from '../screens/main/MyDealsScreen';
import InventoryScreen from '../screens/main/InventoryScreen';
import AnalyticsScreen from '../screens/main/AnalyticsScreen';
import EditProfileScreen from '../screens/main/EditProfileScreen';
import DocumentsScreen from '../screens/main/DocumentsScreen';
import FavouritesScreen from '../screens/main/FavouritesScreen';
import BankDetailsScreen from '../screens/main/BankDetailsScreen';
import DistributorOrdersScreen from '../screens/main/DistributorOrdersScreen';
import RecentlyViewedScreen from '../screens/main/RecentlyViewedScreen';
import HelpScreen from '../screens/main/HelpScreen';
import SupportScreen from '../screens/main/SupportScreen';
import TermsScreen from '../screens/main/TermsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Placeholder screens
function PlaceholderScreen({ route }) {
  return (
    <View style={styles.placeholder}>
      <Ionicons name="construct-outline" size={48} color={colors.sand} />
      <Text style={styles.placeholderTitle}>{route.name}</Text>
      <Text style={styles.placeholderText}>Coming soon</Text>
    </View>
  );
}

function HomeScreen({ navigation }) {
  const { activeRole } = useAuth();
  return activeRole === 'distributor' ? <DistributorHome navigation={navigation} /> : <RetailerHome navigation={navigation} />;
}

function HomeTabs() {
  const { activeRole } = useAuth();
  const insets = useSafeAreaInsets();
  const tabBarBottom = Math.max(insets.bottom, spacing.sm);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: [styles.tabBar, { height: 56 + tabBarBottom, paddingBottom: tabBarBottom }],
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.stone,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'SearchTab') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'OrdersTab') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return (
            <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
              <Ionicons name={iconName} size={22} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="SearchTab" component={SearchScreen} options={{ tabBarLabel: 'Search' }} />
      <Tab.Screen name="OrdersTab" component={OrdersScreen} options={{ tabBarLabel: 'Orders' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="OtpVerify" component={OtpScreen} />
      <Stack.Screen name="OtpLogin" component={OtpLoginScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="MainTabs" component={HomeTabs} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="DealDetail" component={DealDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="CreateDeal" component={CreateDealScreen} />
      <Stack.Screen name="MyDeals" component={MyDealsScreen} />
      <Stack.Screen name="Inventory" component={InventoryScreen} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Documents" component={DocumentsScreen} />
      <Stack.Screen name="Favourites" component={FavouritesScreen} />
      <Stack.Screen name="BankDetails" component={BankDetailsScreen} />
      <Stack.Screen name="DistributorOrders" component={DistributorOrdersScreen} />
      <Stack.Screen name="RecentlyViewed" component={RecentlyViewedScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <View style={styles.loadingLogo}>
          <Ionicons name="medical" size={36} color={colors.white} />
        </View>
        <Text style={styles.loadingText}>PharmaDeal</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: colors.sand,
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    elevation: 0,
  },
  tabLabel: {
    fontFamily: 'DM_Sans-Medium',
    fontSize: 11,
    marginTop: 2,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 32,
    borderRadius: 10,
  },
  tabIconActive: {
    backgroundColor: colors.primaryMuted,
  },
  placeholder: {
    flex: 1,
    backgroundColor: colors.ivory,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  placeholderTitle: {
    ...type.h2,
    color: colors.charcoal,
  },
  placeholderText: {
    ...type.caption,
    color: colors.bark,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.base,
  },
  loadingLogo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...type.h2,
    color: colors.white,
  },
});
