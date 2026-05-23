import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RootState } from '../../store';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../utils/alertUtils';
import { AppButton } from '../../components/common/AppButton';

export const ProfileScreen = () => {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const { dietPlan, userProfile } = useSelector((state: RootState) => state.nutrition);

  const handleLogoutPress = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  const getJoinedDate = () => {
    if (!user?.createdAt) return 'May 2026';
    try {
      const d = new Date(user.createdAt);
      return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } catch {
      return 'May 2026';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          <Text style={styles.backText}>My Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLogoutPress} style={styles.logoutButton}>
          <MaterialCommunityIcons name="logout" size={20} color={Colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary || '#ffb3ad']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarRing}
          >
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.heroAvatar} />
            ) : (
              <View style={styles.heroAvatarPlaceholder}>
                <Text style={styles.heroAvatarInitial}>
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </LinearGradient>

          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'user@gymawya.com'}</Text>

          <View style={styles.membershipBadge}>
            <MaterialCommunityIcons name="crown" size={14} color={Colors.warning} />
            <Text style={styles.membershipText}>Premium Member</Text>
          </View>
        </View>

        {/* Biological Metrics Card */}
        <Text style={styles.sectionTitle}>BIOLOGICAL PROFILE</Text>
        <View style={styles.card}>
          <View style={styles.metricGrid}>
            <View style={styles.metricGridItem}>
              <MaterialCommunityIcons name="scale-bathroom" size={22} color={Colors.primary} style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Weight</Text>
              <Text style={styles.metricValue}>{userProfile?.weight || '--'} kg</Text>
            </View>

            <View style={styles.metricGridItem}>
              <MaterialCommunityIcons name="ruler" size={22} color={Colors.primary} style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Height</Text>
              <Text style={styles.metricValue}>{userProfile?.height || '--'} cm</Text>
            </View>

            <View style={styles.metricGridItem}>
              <MaterialCommunityIcons name="calendar-account" size={22} color={Colors.primary} style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Age</Text>
              <Text style={styles.metricValue}>{userProfile?.age || '--'} yrs</Text>
            </View>

            <View style={styles.metricGridItem}>
              <MaterialCommunityIcons name="gender-male-female" size={22} color={Colors.primary} style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Gender</Text>
              <Text style={styles.metricValue}>
                {userProfile?.gender
                  ? userProfile.gender.charAt(0).toUpperCase() + userProfile.gender.slice(1)
                  : '--'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.expenditureContainer}>
            <View style={styles.expenditureRow}>
              <View style={styles.expenditureItem}>
                <View style={styles.expTitleRow}>
                  <MaterialCommunityIcons name="lightning-bolt" size={16} color={Colors.warning} />
                  <Text style={styles.expLabel}>Basal Rate (BMR)</Text>
                </View>
                <Text style={styles.expValue}>{userProfile?.bmr || '--'} kcal</Text>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.expenditureItem}>
                <View style={styles.expTitleRow}>
                  <MaterialCommunityIcons name="fire" size={16} color={Colors.danger} />
                  <Text style={styles.expLabel}>Expenditure (TDEE)</Text>
                </View>
                <Text style={styles.expValue}>{userProfile?.tdee || '--'} kcal</Text>
              </View>
            </View>

            <Text style={styles.calculatorNote}>
              BMR is your baseline metabolic rate. TDEE includes activity levels: {' '}
              <Text style={{ color: Colors.primary, fontWeight: '600' }}>
                {userProfile?.activityLevel ? userProfile.activityLevel.replace('_', ' ') : 'moderate'}.
              </Text>
            </Text>
          </View>
        </View>

        {/* Dietary Goals Card */}
        <Text style={styles.sectionTitle}>DIETARY BUDGET GOALS</Text>
        <View style={styles.card}>
          <View style={styles.calorieRow}>
            <View style={styles.calorieLeft}>
              <View style={styles.calorieIconContainer}>
                <Ionicons name="flame" size={24} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.goalTitle}>Daily Calories</Text>
                <Text style={styles.goalSubtitle}>Target daily consumption</Text>
              </View>
            </View>
            <Text style={styles.calorieValue}>{dietPlan?.dailyCalorieGoal || 2500} kcal</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.macroRow}>
            <View style={styles.macroCol}>
              <View style={[styles.macroDot, { backgroundColor: Colors.tertiary }]} />
              <Text style={styles.macroLabel}>Protein</Text>
              <Text style={styles.macroValue}>{dietPlan?.proteinGoal || 200}g</Text>
            </View>

            <View style={styles.macroCol}>
              <View style={[styles.macroDot, { backgroundColor: Colors.primary }]} />
              <Text style={styles.macroLabel}>Carbs</Text>
              <Text style={styles.macroValue}>{dietPlan?.carbsGoal || 250}g</Text>
            </View>

            <View style={styles.macroCol}>
              <View style={[styles.macroDot, { backgroundColor: Colors.secondary || '#ffb3ad' }]} />
              <Text style={styles.macroLabel}>Fat</Text>
              <Text style={styles.macroValue}>{dietPlan?.fatGoal || 70}g</Text>
            </View>
          </View>

          <AppButton
            label="EDIT BUDGET GOALS"
            onPress={() => navigation.navigate('DietPlan')}
            style={styles.editGoalsButton}
            variant="secondary"
          />
        </View>

        {/* Settings & Preferences Card */}
        <Text style={styles.sectionTitle}>SETTINGS & PREFERENCES</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.settingsRow}
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.7}
          >
            <View style={styles.settingsLeft}>
              <Ionicons name="settings-outline" size={22} color={Colors.primary} />
              <Text style={styles.settingsLabel}>App Settings</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Account Info Card */}
        <Text style={styles.sectionTitle}>ACCOUNT INFORMATION</Text>
        <View style={styles.card}>
          <View style={styles.accountRow}>
            <Text style={styles.accountLabel}>Joined Date</Text>
            <Text style={styles.accountValue}>{getJoinedDate()}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.accountRow}>
            <Text style={styles.accountLabel}>Account Status</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Active</Text>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.danger + '12',
    borderWidth: 1,
    borderColor: Colors.danger + '33',
  },
  logoutText: {
    color: Colors.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
  },
  heroSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  avatarRing: {
    width: 98,
    height: 98,
    borderRadius: 49,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 3,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  heroAvatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Colors.background,
  },
  heroAvatarPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroAvatarInitial: {
    color: Colors.primary,
    fontSize: 36,
    fontWeight: '800',
  },
  userName: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 14,
    letterSpacing: -0.5,
  },
  userEmail: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  membershipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.warning + '1A',
    borderColor: Colors.warning + '44',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginTop: 10,
  },
  membershipText: {
    color: Colors.warning,
    fontSize: 11,
    fontWeight: '700',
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
    padding: 16,
    marginBottom: 8,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricGridItem: {
    width: '48%',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    alignItems: 'center',
  },
  metricIcon: {
    marginBottom: 6,
  },
  metricLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  metricValue: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  expenditureContainer: {
    gap: 12,
  },
  expenditureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenditureItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  expTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  expValue: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  calculatorNote: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  calorieRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calorieLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  calorieIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primary + '1F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalTitle: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  goalSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  calorieValue: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  macroCol: {
    alignItems: 'center',
    flex: 1,
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 6,
  },
  macroLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  macroValue: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  editGoalsButton: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  accountLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  accountValue: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  statusBadge: {
    backgroundColor: Colors.success + '1A',
    borderColor: Colors.success + '44',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  statusText: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsLabel: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
});
