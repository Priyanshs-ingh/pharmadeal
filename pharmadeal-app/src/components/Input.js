import React, { useState, useRef } from 'react';
import { View, TextInput, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, type, radius, spacing } from '../theme';

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  secureTextEntry,
  keyboardType,
  maxLength,
  multiline,
  numberOfLines,
  editable = true,
  icon,
  rightIcon,
  onRightIconPress,
  style,
  inputStyle,
  autoCapitalize = 'none',
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const animVal = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.spring(animVal, { toValue: 1, useNativeDriver: false, tension: 80, friction: 10 }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.spring(animVal, { toValue: 0, useNativeDriver: false, tension: 80, friction: 10 }).start();
  };

  const borderColor = animVal.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? colors.error : colors.sand, error ? colors.error : colors.primary],
  });

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[styles.label, error && styles.labelError]}>
          {label}
        </Text>
      )}
      <Animated.View style={[
        styles.inputWrap,
        { borderColor },
        focused ? styles.inputWrapFocused : null,
        error ? styles.inputWrapError : null,
        multiline ? { height: 'auto', minHeight: 56 * (numberOfLines || 2) / 2 } : null,
      ]}>{icon ? (
          <View style={styles.iconLeft}>
            <Ionicons name={icon} size={20} color={focused ? colors.primary : colors.stone} />
          </View>
        ) : null}<TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.stone}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={editable}
          autoCapitalize={autoCapitalize}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            icon ? styles.inputWithIcon : null,
            (secureTextEntry || rightIcon) ? styles.inputWithRight : null,
            multiline ? styles.inputMultiline : null,
            inputStyle,
          ]}
        />{secureTextEntry ? (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.iconRight}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.stone}
            />
          </TouchableOpacity>
        ) : null}{rightIcon && !secureTextEntry ? (
          <TouchableOpacity onPress={onRightIconPress} style={styles.iconRight}>
            {rightIcon}
          </TouchableOpacity>
        ) : null}</Animated.View>
      {error && <Text style={styles.error}>{error}</Text>}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  label: {
    ...type.captionMedium,
    color: colors.bark,
    marginBottom: spacing.sm,
    letterSpacing: 0.3,
  },
  labelError: {
    color: colors.error,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.sand,
    borderRadius: radius.md,
    height: 52,
    overflow: 'hidden',
  },
  inputWrapFocused: {
    backgroundColor: colors.ivory,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  inputWrapError: {
    borderColor: colors.error,
    backgroundColor: '#FFF5F3',
  },
  iconLeft: {
    paddingLeft: spacing.base,
  },
  iconRight: {
    paddingRight: spacing.base,
    paddingLeft: spacing.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: spacing.base,
    ...type.body,
    color: colors.charcoal,
  },
  inputWithIcon: {
    paddingLeft: spacing.md,
  },
  inputWithRight: {
    paddingRight: 0,
  },
  inputMultiline: {
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  error: {
    ...type.small,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
  hint: {
    ...type.small,
    color: colors.stone,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
