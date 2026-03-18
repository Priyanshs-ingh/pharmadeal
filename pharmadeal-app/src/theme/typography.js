// Typography system — using system fonts with distinctive weights
// We'll load custom fonts via expo-font in the app root
export const fonts = {
  // Display — bold, commanding headings
  displayBold: {
    fontFamily: 'Outfit-Bold',
    letterSpacing: -0.5,
  },
  displaySemiBold: {
    fontFamily: 'Outfit-SemiBold',
    letterSpacing: -0.3,
  },
  displayMedium: {
    fontFamily: 'Outfit-Medium',
    letterSpacing: -0.2,
  },
  // Body — clean, readable
  bodyRegular: {
    fontFamily: 'DM_Sans-Regular',
  },
  bodyMedium: {
    fontFamily: 'DM_Sans-Medium',
  },
  bodySemiBold: {
    fontFamily: 'DM_Sans-SemiBold',
  },
  bodyBold: {
    fontFamily: 'DM_Sans-Bold',
  },
};

// Type scale
export const type = {
  hero: { fontSize: 36, lineHeight: 42, ...fonts.displayBold },
  h1: { fontSize: 28, lineHeight: 34, ...fonts.displayBold },
  h2: { fontSize: 22, lineHeight: 28, ...fonts.displaySemiBold },
  h3: { fontSize: 18, lineHeight: 24, ...fonts.displayMedium },
  body: { fontSize: 15, lineHeight: 22, ...fonts.bodyRegular },
  bodyMedium: { fontSize: 15, lineHeight: 22, ...fonts.bodyMedium },
  bodySemiBold: { fontSize: 15, lineHeight: 22, ...fonts.bodySemiBold },
  caption: { fontSize: 13, lineHeight: 18, ...fonts.bodyRegular },
  captionMedium: { fontSize: 13, lineHeight: 18, ...fonts.bodyMedium },
  small: { fontSize: 11, lineHeight: 15, ...fonts.bodyMedium },
  button: { fontSize: 16, lineHeight: 20, ...fonts.displaySemiBold, letterSpacing: 0.3 },
  buttonSmall: { fontSize: 14, lineHeight: 18, ...fonts.displayMedium, letterSpacing: 0.2 },
  label: { fontSize: 13, lineHeight: 16, ...fonts.bodyMedium, letterSpacing: 0.5, textTransform: 'uppercase' },
};
