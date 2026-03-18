import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base design width (standard mobile)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

// Scale factor relative to base design
export const scale = (size) => (SCREEN_WIDTH / BASE_WIDTH) * size;
export const verticalScale = (size) => (SCREEN_HEIGHT / BASE_HEIGHT) * size;
export const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Get current dimensions (reactive)
export const getScreenWidth = () => Dimensions.get('window').width;
export const getScreenHeight = () => Dimensions.get('window').height;

// Breakpoints
export const isSmallScreen = () => getScreenWidth() < 375;
export const isMediumScreen = () => getScreenWidth() >= 375 && getScreenWidth() < 768;
export const isTablet = () => getScreenWidth() >= 768;
export const isDesktop = () => getScreenWidth() >= 1024;

// Max width container for web — keeps app looking like a phone on wide screens
export const MAX_APP_WIDTH = 480;

// Number of columns for deal grids based on screen width
export const getDealColumns = () => {
  const w = getScreenWidth();
  if (w >= 1024) return 4;
  if (w >= 768) return 3;
  if (w >= 480) return 2;
  return 2;
};

// Card width calculator
export const getCardWidth = (columns, gap, paddingH) => {
  const containerWidth = Math.min(getScreenWidth(), MAX_APP_WIDTH);
  return (containerWidth - paddingH * 2 - gap * (columns - 1)) / columns;
};
