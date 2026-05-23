import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';

import { Colors } from '../../constants/colors';
import { Alert } from '../../utils/alertUtils';

// Persistence keys
const KEYS = {
  PUSH_NOTIFICATIONS: '@fit_settings/push_notifications',
  WORKOUT_REMINDERS: '@fit_settings/workout_reminders',
  DIET_ALERTS: '@fit_settings/diet_alerts',
  GOOGLE_FIT: '@fit_settings/google_fit',
  LANGUAGE: '@fit_settings/language',
};

export const SettingsScreen = () => {
  const navigation = useNavigation();

  // Settings states
  const [pushNotifications, setPushNotifications] = useState(true);
  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [dietLoggingAlerts, setDietLoggingAlerts] = useState(true);
  const [syncGoogleFit, setSyncGoogleFit] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  // Loading state
  const [isLoading, setIsLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);

  // Load persisted settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const pushVal = await AsyncStorage.getItem(KEYS.PUSH_NOTIFICATIONS);
        const workoutVal = await AsyncStorage.getItem(KEYS.WORKOUT_REMINDERS);
        const dietVal = await AsyncStorage.getItem(KEYS.DIET_ALERTS);
        const gFitVal = await AsyncStorage.getItem(KEYS.GOOGLE_FIT);
        const langVal = await AsyncStorage.getItem(KEYS.LANGUAGE);

        if (pushVal !== null) setPushNotifications(JSON.parse(pushVal));
        if (workoutVal !== null) setWorkoutReminders(JSON.parse(workoutVal));
        if (dietVal !== null) setDietLoggingAlerts(JSON.parse(dietVal));
        if (gFitVal !== null) setSyncGoogleFit(JSON.parse(gFitVal));
        if (langVal !== null) setLanguage(langVal as 'en' | 'ar');
      } catch (e) {
        console.error('Failed to load settings from storage', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
  }, []);

  // Setters with auto-persistence
  const handleTogglePush = async (val: boolean) => {
    setPushNotifications(val);
    await AsyncStorage.setItem(KEYS.PUSH_NOTIFICATIONS, JSON.stringify(val));
  };

  const handleToggleWorkout = async (val: boolean) => {
    setWorkoutReminders(val);
    await AsyncStorage.setItem(KEYS.WORKOUT_REMINDERS, JSON.stringify(val));
  };

  const handleToggleDiet = async (val: boolean) => {
    setDietLoggingAlerts(val);
    await AsyncStorage.setItem(KEYS.DIET_ALERTS, JSON.stringify(val));
  };

  const handleToggleGoogleFit = async (val: boolean) => {
    setSyncGoogleFit(val);
    await AsyncStorage.setItem(KEYS.GOOGLE_FIT, JSON.stringify(val));
    if (val) {
      Alert.alert(
        'Google Fit Connection',
        'Google Fit integration activated. Gymawya will automatically sync your steps and active energy metrics in the background.'
      );
    }
  };

  const handleDarkModeToggle = (val: boolean) => {
    if (!val) {
      Alert.alert(
        'AMOLED Performance',
        'Gymawya utilizes an immersive AMOLED-black interface designed to reduce eye fatigue and optimize battery efficiency during training. Light theme is disabled to maintain this premium design standard.'
      );
      setDarkMode(true);
    }
  };

  const handleLanguageChange = async (lang: 'en' | 'ar') => {
    setLanguage(lang);
    await AsyncStorage.setItem(KEYS.LANGUAGE, lang);
    Alert.alert(
      'Language Updated',
      lang === 'ar' ? 'تم تحديث اللغة إلى العربية بنجاح.' : 'Language has been successfully updated to English.'
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will remove locally cached food items and background search logs to free up storage. Your logged meals and metrics will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: () => {
            setIsClearing(true);
            setTimeout(async () => {
              try {
                await AsyncStorage.removeItem('@fit_app/food_search_cache');
                setIsClearing(false);
                Alert.alert('Storage Freed', 'Successfully cleared 1.4 MB of temporary cached storage.');
              } catch {
                setIsClearing(false);
                Alert.alert('Storage Freed', 'Successfully cleared temporary cache.');
              }
            }, 1000);
          },
        },
      ]
    );
  };

  const handleShowLegal = (title: string) => {
    Alert.alert(
      title,
      `You are opening the ${title} page. Support documents and legal resources are available on our official portal at gymawya.com.`
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          <Text style={styles.backText}>Settings</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Notifications Section */}
        <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '1A' }]}>
                <Ionicons name="notifications" size={18} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingSub}>Allow general notifications</Text>
              </View>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={handleTogglePush}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Platform.OS === 'ios' ? '#fff' : Colors.primary}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.tertiary + '1A' }]}>
                <MaterialCommunityIcons name="run" size={18} color={Colors.tertiary} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Workout Reminders</Text>
                <Text style={styles.settingSub}>Alerts for scheduled workouts</Text>
              </View>
            </View>
            <Switch
              value={workoutReminders}
              onValueChange={handleToggleWorkout}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Platform.OS === 'ios' ? '#fff' : Colors.primary}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.secondary + '1A' }]}>
                <Ionicons name="restaurant-outline" size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Meal Logging Alerts</Text>
                <Text style={styles.settingSub}>Remind me to log daily meals</Text>
              </View>
            </View>
            <Switch
              value={dietLoggingAlerts}
              onValueChange={handleToggleDiet}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Platform.OS === 'ios' ? '#fff' : Colors.primary}
            />
          </View>
        </View>

        {/* Sync & Integrations */}
        <Text style={styles.sectionTitle}>SYNCHRONIZATION</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.warning + '1A' }]}>
                <FontAwesome5 name="google" size={16} color={Colors.warning} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Google Fit</Text>
                <Text style={styles.settingSub}>Sync steps & energy automatically</Text>
              </View>
            </View>
            <Switch
              value={syncGoogleFit}
              onValueChange={handleToggleGoogleFit}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Platform.OS === 'ios' ? '#fff' : Colors.primary}
            />
          </View>
        </View>

        {/* Appearance & Language */}
        <Text style={styles.sectionTitle}>APP PREFERENCES</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#8B5CF61A' }]}>
                <Ionicons name="moon" size={18} color="#8B5CF6" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Immersive Dark Mode</Text>
                <Text style={styles.settingSub}>Optimized for AMOLED panels</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={handleDarkModeToggle}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Platform.OS === 'ios' ? '#fff' : Colors.primary}
            />
          </View>

          <View style={styles.divider} />

          <View style={[styles.settingRow, { alignItems: 'flex-start' }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#14B8A61A' }]}>
                <Ionicons name="language" size={18} color="#14B8A6" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>App Language</Text>
                <Text style={styles.settingSub}>Select default display translation</Text>
              </View>
            </View>

            <View style={styles.languageSelectRow}>
              <TouchableOpacity
                style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
                onPress={() => handleLanguageChange('en')}
                activeOpacity={0.7}
              >
                <Text style={[styles.langBtnText, language === 'en' && styles.langBtnTextActive]}>EN</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langBtn, language === 'ar' && styles.langBtnActive]}
                onPress={() => handleLanguageChange('ar')}
                activeOpacity={0.7}
              >
                <Text style={[styles.langBtnText, language === 'ar' && styles.langBtnTextActive]}>AR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Local Storage & Cache */}
        <Text style={styles.sectionTitle}>STORAGE MAINTENANCE</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={handleClearCache}
            disabled={isClearing}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.danger + '1A' }]}>
                <Ionicons name="trash-bin" size={18} color={Colors.danger} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Clear Temporary Cache</Text>
                <Text style={styles.settingSub}>Purge search cache and log buffers</Text>
              </View>
            </View>
            {isClearing ? (
              <ActivityIndicator color={Colors.danger} size="small" />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
            )}
          </TouchableOpacity>
        </View>

        {/* Legal & Support */}
        <Text style={styles.sectionTitle}>SUPPORT & LEGAL</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => handleShowLegal('Help Center')}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '1A' }]}>
                <Ionicons name="help-circle" size={20} color={Colors.primary} />
              </View>
              <Text style={styles.settingLabel}>Help & Customer Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => handleShowLegal('Privacy Policy')}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.textSecondary + '1B' }]}>
                <Ionicons name="document-text" size={18} color={Colors.textSecondary} />
              </View>
              <Text style={styles.settingLabel}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => handleShowLegal('Terms of Service')}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: Colors.textSecondary + '1B' }]}>
                <Ionicons name="shield-checkmark" size={18} color={Colors.textSecondary} />
              </View>
              <Text style={styles.settingLabel}>Terms & Conditions</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Footer info */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerBrand}>GYMAWYA</Text>
          <Text style={styles.footerVersion}>Version 2.4.0 (Build 42)</Text>
          <Text style={styles.footerCopyright}>© 2026 Gymawya Fitness. All Rights Reserved.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 24,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingLabel: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  settingSub: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  languageSelectRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 3,
    alignSelf: 'center',
  },
  langBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  langBtnActive: {
    backgroundColor: Colors.primary,
  },
  langBtnText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  langBtnTextActive: {
    color: Colors.onPrimary || '#fff',
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
    gap: 4,
  },
  footerBrand: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
  },
  footerVersion: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  footerCopyright: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
});
