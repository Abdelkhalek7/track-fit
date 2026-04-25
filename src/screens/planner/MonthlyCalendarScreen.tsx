import React, { useMemo, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import { RootState } from '../../store';
import { setSelectedDate } from '../../store/slices/plannerSlice';
import { Colors } from '../../constants/colors';
import { AppText } from '../../components/common/AppText';
import { MainStackParamList } from '../../types/navigation.types';

type NavigationProp = NativeStackNavigationProp<MainStackParamList>;

export const MonthlyCalendarScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();
  const { dayPlans, selectedDate } = useSelector((state: RootState) => state.planner);

  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().split('T')[0]);

  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};

    Object.values(dayPlans).forEach(plan => {
      const dots = [];
      if (plan.workout) dots.push({ key: 'workout', color: Colors.primary });
      if (plan.nutrition) dots.push({ key: 'nutrition', color: Colors.tertiary });

      if (dots.length > 0) {
        marks[plan.date] = { dots, selected: plan.date === selectedDate, selectedColor: 'rgba(77, 142, 255, 0.2)' };
      }
    });

    if (!marks[selectedDate]) {
      marks[selectedDate] = { selected: true, selectedColor: 'rgba(77, 142, 255, 0.2)' };
    }

    return marks;
  }, [dayPlans, selectedDate]);

  const stats = useMemo(() => {
    const monthStr = currentMonth.substring(0, 7);
    let totalWorkouts = 0;
    let totalVolumeKg = 0;

    Object.values(dayPlans).forEach(plan => {
      if (plan.date.startsWith(monthStr) && plan.workout?.completed) {
        totalWorkouts += 1;
        totalVolumeKg += plan.workout.totalVolume;
      }
    });

    return {
      totalWorkouts,
      totalVolumeKg,
      streak: 8, // mock streak
    };
  }, [currentMonth, dayPlans]);

  const handleDayPress = (day: any) => {
    dispatch(setSelectedDate(day.dateString));
    navigation.goBack();
  };

  const handleMonthChange = (month: any) => {
    setCurrentMonth(month.dateString);
  };

  const formattedMonthText = new Date(currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <AppText variant="heading2" color={Colors.textPrimary}>
          {formattedMonthText}
        </AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Calendar
          current={currentMonth}
          onDayPress={handleDayPress}
          onMonthChange={handleMonthChange}
          markingType={'multi-dot'}
          markedDates={markedDates}
          theme={{
            backgroundColor: Colors.background,
            calendarBackground: Colors.background,
            textSectionTitleColor: Colors.textMuted,
            selectedDayBackgroundColor: 'rgba(77, 142, 255, 0.2)',
            selectedDayTextColor: Colors.primary,
            todayTextColor: Colors.primary,
            dayTextColor: Colors.textPrimary,
            textDisabledColor: Colors.textMuted,
            dotColor: Colors.primary,
            selectedDotColor: Colors.primary,
            arrowColor: Colors.textPrimary,
            monthTextColor: Colors.textPrimary,
            indicatorColor: Colors.primary,
            textDayFontFamily: 'SpaceGrotesk-Regular',
            textMonthFontFamily: 'SpaceGrotesk-Bold',
            textDayHeaderFontFamily: 'SpaceGrotesk-Regular',
            textDayFontWeight: '300',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '300',
            textDayFontSize: 16,
            textMonthFontSize: 16,
            textDayHeaderFontSize: 14
          }}
        />

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
            <AppText variant="caption" color={Colors.textSecondary}>Workout</AppText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: Colors.tertiary }]} />
            <AppText variant="caption" color={Colors.textSecondary}>Nutrition</AppText>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <AppText variant="heading2" color={Colors.textPrimary} style={styles.statsTitle}>
            Monthly Stats
          </AppText>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <AppText variant="heading1" color={Colors.primary}>{stats.totalWorkouts}</AppText>
              <AppText variant="caption" color={Colors.textSecondary}>Workouts</AppText>
            </View>
            <View style={styles.statBox}>
              <AppText variant="heading1" color={Colors.success}>{(stats.totalVolumeKg / 1000).toFixed(1)}k</AppText>
              <AppText variant="caption" color={Colors.textSecondary}>Volume (kg)</AppText>
            </View>
            <View style={styles.statBox}>
              <AppText variant="heading1" color={Colors.secondary}>🔥{stats.streak}</AppText>
              <AppText variant="caption" color={Colors.textSecondary}>Streak</AppText>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  content: { paddingBottom: 40 },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 16,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsContainer: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  statsTitle: {
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
});
