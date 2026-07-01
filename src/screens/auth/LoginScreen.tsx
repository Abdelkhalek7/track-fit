import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch } from 'react-redux';

import { ScreenWrapper } from '../../components/common/ScreenWrapper';
import { AppText } from '../../components/common/AppText';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';

import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { AuthStackParamList } from '../../types/navigation.types';
import { authService, DEMO_CREDENTIALS } from '../../services/auth.service';
import { setCredentials } from '../../store/slices/authSlice';

type LoginNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const LoginScreen = () => {
  const navigation = useNavigation<LoginNavigationProp>();
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email.');
      return;
    }
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login({ email, password });
      // Save to redux state -> triggers AppNavigator to show TabNavigator
      dispatch(setCredentials({
        user: response.user,
        token: response.token,
        refreshToken: response.refreshToken
      }));
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Header / Logo */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialIcons name="bolt" size={32} color={Colors.primaryContainer} />
          </View>
          <AppText variant="heading1" style={styles.title}>Welcome Back</AppText>
          <AppText variant="bodyMd" color={Colors.textSecondary} align="center">
            Enter your credentials to access your dashboard.
          </AppText>
          {__DEV__ ? (
            <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.demoHint}>
              Demo: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
            </AppText>
          ) : null}
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <AppInput
            label="Email Address"
            placeholder="athlete@fitsense.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            icon="mail"
          />
          <AppInput
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            icon="lock"
          />

          <View style={styles.forgotPasswordContainer}>
            <TouchableOpacity onPress={() => console.log('Forgot password tapped')}>
              <AppText variant="bodyMd" color={Colors.primary}>
                Forgot Password?
              </AppText>
            </TouchableOpacity>
          </View>

          {error ? (
            <AppText variant="caption" color={Colors.danger} align="center" style={styles.errorText}>
              {error}
            </AppText>
          ) : null}

          <AppButton
            label="LOG IN"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginBtn}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <AppText variant="bodyMd" color={Colors.textSecondary}>
            Don&apos;t have an account?{' '}
          </AppText>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <AppText variant="bodyMd" color={Colors.primary} style={{ fontWeight: '600' }}>
              Sign Up
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.containerPadding,
    justifyContent: 'center',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoContainer: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(77,142,255,0.1)',
    borderRadius: Spacing.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(77,142,255,0.2)',
  },
  title: {
    marginBottom: Spacing.xs,
  },
  demoHint: {
    marginTop: Spacing.sm,
  },
  formContainer: {
    width: '100%',
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: Spacing.lg,
  },
  loginBtn: {
    marginTop: Spacing.sm,
  },
  errorText: {
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xxl,
  },
});
