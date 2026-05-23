import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { AppText } from '../../components/common/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store/slices/authSlice';
import { AUTH_SESSION_KEY } from '../../store/middleware/authPersistence';
import { workoutsService } from '../../services/workouts.service';
import { initState } from '../../store/slices/activeWorkoutSlice';
import { ACTIVE_SESSION_KEY, HISTORY_KEY } from '../../store/middleware/workoutPersistence';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const logoBlurAnim = useRef(new Animated.Value(0)).current;

  const dot1 = useRef(new Animated.Value(0.2)).current;
  const dot2 = useRef(new Animated.Value(0.2)).current;
  const dot3 = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    // Initial entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.quad),
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Loading dots animation
    let dotsAnimating = true;
    const animateDots = () => {
      if (!dotsAnimating) return;
      const duration = 400;
      Animated.sequence([
        Animated.timing(dot1, { toValue: 1, duration, useNativeDriver: true }),
        Animated.timing(dot2, { toValue: 1, duration, useNativeDriver: true }),
        Animated.timing(dot3, { toValue: 1, duration, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(dot1, { toValue: 0.2, duration, useNativeDriver: true }),
          Animated.timing(dot2, { toValue: 0.2, duration, useNativeDriver: true }),
          Animated.timing(dot3, { toValue: 0.2, duration, useNativeDriver: true }),
        ]),
      ]).start(() => {
        if (dotsAnimating) animateDots();
      });
    };

    animateDots();

    // Restore session and wait for minimum splash time
    const restoreSession = async () => {
      try {
        const [authDataStr, activeSessionStr, localHistoryStr] = await Promise.all([
          AsyncStorage.getItem(AUTH_SESSION_KEY),
          AsyncStorage.getItem(ACTIVE_SESSION_KEY),
          AsyncStorage.getItem(HISTORY_KEY),
          new Promise(resolve => setTimeout(resolve, 2500))
        ]);

        const activeSession = activeSessionStr ? JSON.parse(activeSessionStr) : null;
        const localHistory = localHistoryStr ? JSON.parse(localHistoryStr) : [];

        if (authDataStr) {
          const authData = JSON.parse(authDataStr);
          if (authData.token && authData.user) {
            dispatch(setCredentials({
              user: authData.user,
              token: authData.token,
              refreshToken: authData.refreshToken
            }));

            // Fetch latest workout history from the server backend
            try {
              const fetchedHistory = await workoutsService.getWorkoutHistory(authData.token);
              dispatch(initState({ session: activeSession, history: fetchedHistory }));
              // Synchronize local AsyncStorage cache
              await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(fetchedHistory));
            } catch (err) {
              console.log('Error syncing history from backend, fallback to local cache:', err);
              dispatch(initState({ session: activeSession, history: localHistory }));
            }
          } else {
            dispatch(initState({ session: activeSession, history: localHistory }));
          }
        } else {
          dispatch(initState({ session: activeSession, history: localHistory }));
        }
      } catch (error) {
        console.log('Error restoring auth session', error);
      } finally {
        dotsAnimating = false;
        onFinish?.();
      }
    };

    restoreSession();

    return () => {
      dotsAnimating = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[Colors.background, Colors.surface]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* Kinetic Blob Effect */}
      <View style={styles.blobContainer}>
        <View style={styles.blob} />
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoWrapper}>
          {/* Animated Rings */}
          <View style={[styles.ring, styles.ringOuter]} />
          <View style={[styles.ring, styles.ringInner]} />

          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="dumbbell" size={56} color={Colors.primary} />
          </View>
        </View>

        <AppText variant="heroNumber" align="center" style={styles.title}>
          FitSense
        </AppText>

        <AppText variant="bodyLg" align="center" color={Colors.textSecondary} style={styles.tagline}>
          Train Smarter. Perform Better.
        </AppText>
      </Animated.View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.loadingContainer}>
          <View style={styles.dotRow}>
            <Animated.View style={[styles.dot, { opacity: dot1 }]} />
            <Animated.View style={[styles.dot, { opacity: dot2 }]} />
            <Animated.View style={[styles.dot, { opacity: dot3 }]} />
          </View>
          <AppText variant="label" color={Colors.textMuted} style={styles.loadingText}>
            Loading system...
          </AppText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  blobContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  blob: {
    width: width,
    height: width,
    borderRadius: width / 2,
    backgroundColor: Colors.primary,
    opacity: 0.03,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logoWrapper: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(77, 142, 255, 0.2)',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: 999,
  },
  ringOuter: {
    width: 156,
    height: 156,
    borderColor: 'rgba(77, 142, 255, 0.05)',
  },
  ringInner: {
    width: 140,
    height: 140,
    borderColor: 'rgba(77, 142, 255, 0.1)',
  },
  title: {
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: -1,
  },
  tagline: {
    opacity: 0.7,
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 12,
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  loadingText: {
    letterSpacing: 2,
    fontSize: 10,
  },
});

export default SplashScreen;
