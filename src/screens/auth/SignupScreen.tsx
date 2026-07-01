import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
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
import { authService } from '../../services/auth.service';
import { setCredentials } from '../../store/slices/authSlice';

type SignupNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Signup'>;

export const SignupScreen = () => {
  const navigation = useNavigation<SignupNavigationProp>();
  const dispatch = useDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    setError('');

    if (!name || name.length < 2) {
      setError('Please enter a valid full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email.');
      return;
    }
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.signup({ name, email, password });
      // Save to redux state -> triggers AppNavigator to show TabNavigator
      dispatch(setCredentials({
        user: response.user,
        token: response.token,
        refreshToken: response.refreshToken
      }));
    } catch (err: any) {
      setError(err.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>

            <AppText variant="heading1" style={styles.title}>Create Your Account</AppText>
            <AppText variant="bodyMd" color={Colors.textSecondary}>
              Start your fitness journey today
            </AppText>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <AppInput
              label="Full Name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
              icon="person"
            />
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
            <AppInput
              label="Confirm Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              icon="lock"
            />

            {error ? (
              <AppText variant="caption" color={Colors.danger} align="center" style={styles.errorText}>
                {error}
              </AppText>
            ) : null}

            <AppButton
              label="CREATE ACCOUNT"
              onPress={handleSignup}
              loading={loading}
              style={styles.signupBtn}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <AppText variant="bodyMd" color={Colors.textSecondary}>
              Already have an account?{' '}
            </AppText>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <AppText variant="bodyMd" color={Colors.primary} style={{ fontWeight: '600' }}>
                Log In
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.containerPadding,
    justifyContent: 'center',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    paddingVertical: Spacing.xxl,
  },
  header: {
    marginBottom: Spacing.xxl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  formContainer: {
    width: '100%',
  },
  signupBtn: {
    marginTop: Spacing.lg,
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
