import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

interface ScreenWrapperProps {
  children: React.ReactNode;
  useSafeArea?: boolean;
  withGlow?: boolean;
}

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  useSafeArea = true,
  withGlow = true
}) => {
  const Container = useSafeArea ? SafeAreaView : View;

  return (
    <View style={styles.container}>
      {withGlow && (
        <LinearGradient
          colors={['rgba(77, 142, 255, 0.15)', 'rgba(5, 20, 36, 0)']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0.1 }}
          end={{ x: 0.5, y: 0.5 }}
          pointerEvents="none"
        />
      )}
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Container style={styles.safeArea}>
          {children}
        </Container>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
});
