import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '../common/AppText';
import { Colors } from '../../constants/colors';

interface EmptyDayStateProps {
  isRestDay: boolean;
  isPast: boolean;
  onPlanWorkout: () => void;
  onLoadTemplate: () => void;
}

export const EmptyDayState: React.FC<EmptyDayStateProps> = ({
  isRestDay,
  isPast,
  onPlanWorkout,
  onLoadTemplate,
}) => {
  if (isRestDay) {
    return (
      <View style={styles.container}>
        <View style={styles.restGlow} />
        <View style={styles.iconCircle}>
          <AppText style={styles.emoji}>😴</AppText>
        </View>
        <AppText variant="heading2" color={Colors.textPrimary} align="center">
          Rest Day
        </AppText>
        <AppText
          variant="bodyMd"
          color={Colors.textMuted}
          align="center"
          style={styles.subtext}
        >
          Recovery is part of the process.{'\n'}Your muscles grow while you rest.
        </AppText>

        {!isPast && (
          <TouchableOpacity style={styles.overrideBtn} onPress={onPlanWorkout}>
            <AppText variant="caption" color={Colors.textMuted}>
              Override with workout
            </AppText>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(77, 142, 255, 0.04)', 'rgba(77, 142, 255, 0)']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={[styles.iconCircle, styles.iconCircleActive]}>
        <MaterialCommunityIcons name="calendar-plus" size={32} color={Colors.primary} />
      </View>

      <AppText variant="heading2" color={Colors.textPrimary} align="center">
        {isPast ? 'No Workout Recorded' : 'Ready to Train?'}
      </AppText>
      <AppText
        variant="bodyMd"
        color={Colors.textMuted}
        align="center"
        style={styles.subtext}
      >
        {isPast
          ? 'This day had no planned workout.'
          : 'Plan your session or load from your templates.'}
      </AppText>

      {!isPast && (
        <View style={styles.actions}>
          {/* Primary CTA: Load Template */}
          <TouchableOpacity style={styles.primaryBtn} onPress={onLoadTemplate} activeOpacity={0.8}>
            <LinearGradient
              colors={[Colors.primary, '#3a6fcc']}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <MaterialCommunityIcons name="bookmark-outline" size={18} color={Colors.onPrimary} />
            <AppText variant="bodyMd" color={Colors.onPrimary} style={styles.btnText}>
              Load Template
            </AppText>
          </TouchableOpacity>

          {/* Secondary CTA: Custom Workout */}
          <TouchableOpacity style={styles.secondaryBtn} onPress={onPlanWorkout} activeOpacity={0.8}>
            <MaterialCommunityIcons name="plus" size={18} color={Colors.primary} />
            <AppText variant="bodyMd" color={Colors.primary} style={styles.btnText}>
              Custom Workout
            </AppText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  restGlow: {
    position: 'absolute',
    top: -20,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(74, 225, 118, 0.03)',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  iconCircleActive: {
    backgroundColor: 'rgba(77, 142, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(77, 142, 255, 0.12)',
  },
  emoji: {
    fontSize: 32,
  },
  subtext: {
    marginTop: 6,
    maxWidth: 260,
    lineHeight: 20,
  },
  overrideBtn: {
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  actions: {
    marginTop: 24,
    gap: 10,
    width: '100%',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    overflow: 'hidden',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(77, 142, 255, 0.25)',
  },
  btnText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
