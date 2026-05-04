import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  SafeAreaView,
  StatusBar,
  Dimensions
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { startWorkout, initState, cancelWorkout } from '../../store/slices/activeWorkoutSlice';
import { SavedTemplate } from '../../types/planner.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACTIVE_SESSION_KEY, HISTORY_KEY } from '../../store/middleware/workoutPersistence';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export const DailyDashboardScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  
  const currentDate = new Date();
  const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  
  const templates: SavedTemplate[] = [];
  const currentSession = useSelector((state: RootState) => state.activeWorkout.currentSession);
  
  useEffect(() => {
    const loadState = async () => {
      try {
        const sessionStr = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
        const historyStr = await AsyncStorage.getItem(HISTORY_KEY);
        const session = sessionStr ? JSON.parse(sessionStr) : null;
        const history = historyStr ? JSON.parse(historyStr) : [];
        dispatch(initState({ session, history }));
      } catch (err) {}
      setLoading(false);
    };
    loadState();
  }, [dispatch]);

  useEffect(() => {
    if (!loading && currentSession && !currentSession.isCompleted) {
      Alert.alert(
        "Workout in Progress",
        "You have an ongoing workout. Would you like to resume it?",
        [
          { 
            text: "Discard", 
            style: "destructive", 
            onPress: () => dispatch(cancelWorkout()) 
          },
          { 
            text: "Resume", 
            style: "default", 
            onPress: () => navigation.navigate('ActiveWorkout') 
          }
        ]
      );
    }
  }, [loading, currentSession, navigation, dispatch]);

  const handleStartWorkout = (template: SavedTemplate) => {
    if (currentSession && !currentSession.isCompleted) {
      Alert.alert("Ongoing Workout", "Please finish or discard your current workout first.");
      return;
    }

    const newSession = {
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString(),
      startTime: new Date().toISOString(),
      endTime: null,
      durationSeconds: 0,
      workoutGroupId: template.id,
      groupLabel: template.name,
      isCompleted: false,
      exercises: template.exercises.map((ex, index) => ({
        id: `ex-${Math.random().toString(36).substring(7)}`,
        exerciseId: ex.exerciseName, 
        name: ex.exerciseName,
        sets: Array.from({ length: ex.targetSets }).map((_, sIndex) => ({
          id: `set-${Math.random().toString(36).substring(7)}`,
          setNumber: sIndex + 1,
          weight: null,
          reps: null,
          isCompleted: false
        }))
      }))
    };

    dispatch(startWorkout(newSession as any));
    navigation.navigate('ActiveWorkout');
  };

  const renderTemplateCard = ({ item }: { item: SavedTemplate }) => (
    <TouchableOpacity 
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => handleStartWorkout(item)}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
        style={styles.cardGradient}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: item.color || '#4d8eff' }]}>
             <Ionicons name={(item.icon as any) || 'fitness'} size={24} color="white" />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>
              {item.exercises.length} Exercises • {item.estimatedDurationMin} min
            </Text>
          </View>
        </View>
        
        <Text style={styles.cardDesc} numberOfLines={2}>
          {item.description || 'Target your muscle groups with this focused routine.'}
        </Text>
        
        <View style={styles.muscleTags}>
          {item.muscleGroups?.slice(0, 3).map((mg, idx) => (
            <View key={idx} style={styles.tag}>
              <Text style={styles.tagText}>{mg}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={['#f8f9ff', '#e0e7ff']}
        style={styles.background}
      />
      
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good Morning,</Text>
          <Text style={styles.title}>{dayName}, {dateStr}</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn}>
          <Ionicons name="person-circle-outline" size={40} color="#333" />
        </TouchableOpacity>
      </View>

      {currentSession && !currentSession.isCompleted && (
        <TouchableOpacity 
          style={styles.resumeBanner} 
          onPress={() => navigation.navigate('ActiveWorkout')}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#4d8eff', '#3b7de5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.resumeGradient}
          >
            <View style={styles.resumeContent}>
              <Ionicons name="play-circle" size={24} color="white" />
              <View style={styles.resumeTextContainer}>
                <Text style={styles.resumeTitle}>Active: {currentSession.groupLabel}</Text>
                <Text style={styles.resumeSub}>Tap to continue your session</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Daily Routines</Text>
        <TouchableOpacity onPress={() => Alert.alert('Coming Soon', 'Planner feature is disabled.')}>
          <Text style={styles.seeAll}>Edit Plan</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={templates}
        renderItem={renderTemplateCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No templates found. Head to the Planner to create your split!</Text>
            <TouchableOpacity 
              style={styles.createBtn}
              onPress={() => Alert.alert('Coming Soon', 'Planner feature is disabled.')}
            >
              <Text style={styles.createBtnText}>Go to Planner</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff' },
  background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  header: { 
    paddingHorizontal: 20, 
    paddingTop: 20, 
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  greeting: { fontSize: 16, color: '#666', fontWeight: '500' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1a1a1a' },
  profileBtn: { padding: 5 },
  resumeBanner: { 
    marginHorizontal: 20, 
    borderRadius: 16, 
    overflow: 'hidden',
    marginBottom: 25,
    elevation: 4,
    shadowColor: '#4d8eff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  resumeGradient: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    padding: 16 
  },
  resumeContent: { flexDirection: 'row', alignItems: 'center' },
  resumeTextContainer: { marginLeft: 12 },
  resumeTitle: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  resumeSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  sectionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15
  },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a1a' },
  seeAll: { color: '#4d8eff', fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingBottom: 30 },
  card: { 
    marginBottom: 16, 
    borderRadius: 20, 
    overflow: 'hidden',
    backgroundColor: 'white',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  cardGradient: { padding: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconContainer: { 
    width: 48, 
    height: 48, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  cardInfo: { marginLeft: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1a1a' },
  cardSubtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  cardDesc: { fontSize: 14, color: '#555', lineHeight: 20, marginBottom: 15 },
  muscleTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { 
    backgroundColor: 'rgba(77,142,255,0.1)', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8 
  },
  tagText: { color: '#4d8eff', fontSize: 11, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 40 },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 20, lineHeight: 22 },
  createBtn: { 
    marginTop: 25, 
    backgroundColor: '#4d8eff', 
    paddingHorizontal: 25, 
    paddingVertical: 12, 
    borderRadius: 12 
  },
  createBtnText: { color: 'white', fontWeight: 'bold' }
});

