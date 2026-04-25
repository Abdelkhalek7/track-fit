import React from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { AppText } from './AppText';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { LinearGradient } from 'expo-linear-gradient';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const isDanger = variant === 'danger';
  const isGhost = variant === 'ghost';
  const isSecondary = variant === 'secondary';

  const getBackgroundColor = () => {
    if (disabled) return Colors.surfaceAlt;
    if (isDanger) return Colors.danger;
    if (isGhost || isSecondary) return 'transparent';
    return Colors.danger; // Based on strict login screen requirement from HTML code
  };

  const getTextColor = () => {
    if (disabled) return Colors.textMuted;
    if (isGhost) return Colors.textSecondary;
    if (isSecondary) return Colors.primary;
    return Colors.textPrimary;
  };

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <AppText variant="label" color={getTextColor()} style={textStyle}>
          {label}
        </AppText>
      )}
    </>
  );

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        fullWidth && styles.fullWidth,
        { backgroundColor: getBackgroundColor() },
        isSecondary && styles.secondaryBorder,
        style,
      ]}
    >
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    paddingHorizontal: Spacing.xl,
    borderRadius: Spacing.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    // shadow from Stitch HTML
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 3,
  },
  fullWidth: {
    width: '100%',
  },
  secondaryBorder: {
    borderWidth: 1,
    borderColor: 'rgba(66, 71, 84, 0.2)', // outline-variant with opacity
    shadowOpacity: 0,
    elevation: 0,
  },
});
