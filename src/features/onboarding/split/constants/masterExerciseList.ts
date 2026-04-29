import { Exercise } from '../types/splitOnboarding.types';

export const MASTER_EXERCISE_LIST: Exercise[] = [
  // Chest
  { id: 'bench_press_barbell', name: 'Barbell Bench Press', primaryMuscle: 'chest', secondaryMuscles: ['shoulders', 'triceps'], equipment: 'barbell', isCustom: false },
  { id: 'incline_bench_press_barbell', name: 'Barbell Incline Bench Press', primaryMuscle: 'chest', secondaryMuscles: ['shoulders', 'triceps'], equipment: 'barbell', isCustom: false },
  { id: 'decline_bench_press_barbell', name: 'Barbell Decline Bench Press', primaryMuscle: 'chest', secondaryMuscles: ['triceps'], equipment: 'barbell', isCustom: false },
  { id: 'bench_press_dumbbell', name: 'Dumbbell Bench Press', primaryMuscle: 'chest', secondaryMuscles: ['shoulders', 'triceps'], equipment: 'dumbbell', isCustom: false },
  { id: 'incline_bench_press_dumbbell', name: 'Dumbbell Incline Bench Press', primaryMuscle: 'chest', secondaryMuscles: ['shoulders', 'triceps'], equipment: 'dumbbell', isCustom: false },
  { id: 'chest_fly_dumbbell', name: 'Dumbbell Chest Fly', primaryMuscle: 'chest', secondaryMuscles: ['shoulders'], equipment: 'dumbbell', isCustom: false },
  { id: 'cable_crossover', name: 'Cable Crossover', primaryMuscle: 'chest', secondaryMuscles: ['shoulders'], equipment: 'cable', isCustom: false },
  { id: 'pec_deck', name: 'Pec Deck Machine', primaryMuscle: 'chest', secondaryMuscles: ['shoulders'], equipment: 'machine', isCustom: false },
  { id: 'push_up', name: 'Push Up', primaryMuscle: 'chest', secondaryMuscles: ['shoulders', 'triceps', 'core'], equipment: 'bodyweight', isCustom: false },
  { id: 'dips_chest', name: 'Chest Dips', primaryMuscle: 'chest', secondaryMuscles: ['shoulders', 'triceps'], equipment: 'bodyweight', isCustom: false },

  // Back
  { id: 'deadlift_barbell', name: 'Barbell Deadlift', primaryMuscle: 'back', secondaryMuscles: ['legs', 'glutes', 'core'], equipment: 'barbell', isCustom: false },
  { id: 'bent_over_row_barbell', name: 'Barbell Bent Over Row', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'shoulders'], equipment: 'barbell', isCustom: false },
  { id: 'pendlay_row', name: 'Pendlay Row', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'core'], equipment: 'barbell', isCustom: false },
  { id: 't_bar_row', name: 'T-Bar Row', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'shoulders'], equipment: 'barbell', isCustom: false },
  { id: 'one_arm_row_dumbbell', name: 'Dumbbell One Arm Row', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'shoulders'], equipment: 'dumbbell', isCustom: false },
  { id: 'pull_up', name: 'Pull Up', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'shoulders'], equipment: 'bodyweight', isCustom: false },
  { id: 'chin_up', name: 'Chin Up', primaryMuscle: 'back', secondaryMuscles: ['biceps'], equipment: 'bodyweight', isCustom: false },
  { id: 'lat_pulldown_cable', name: 'Cable Lat Pulldown', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'shoulders'], equipment: 'cable', isCustom: false },
  { id: 'seated_row_cable', name: 'Cable Seated Row', primaryMuscle: 'back', secondaryMuscles: ['biceps', 'shoulders'], equipment: 'cable', isCustom: false },
  { id: 'straight_arm_pulldown', name: 'Cable Straight Arm Pulldown', primaryMuscle: 'back', secondaryMuscles: ['core'], equipment: 'cable', isCustom: false },
  
  // Shoulders
  { id: 'overhead_press_barbell', name: 'Barbell Overhead Press', primaryMuscle: 'shoulders', secondaryMuscles: ['triceps', 'core'], equipment: 'barbell', isCustom: false },
  { id: 'overhead_press_dumbbell', name: 'Dumbbell Overhead Press', primaryMuscle: 'shoulders', secondaryMuscles: ['triceps'], equipment: 'dumbbell', isCustom: false },
  { id: 'arnold_press', name: 'Arnold Press', primaryMuscle: 'shoulders', secondaryMuscles: ['triceps'], equipment: 'dumbbell', isCustom: false },
  { id: 'lateral_raise_dumbbell', name: 'Dumbbell Lateral Raise', primaryMuscle: 'shoulders', secondaryMuscles: [], equipment: 'dumbbell', isCustom: false },
  { id: 'lateral_raise_cable', name: 'Cable Lateral Raise', primaryMuscle: 'shoulders', secondaryMuscles: [], equipment: 'cable', isCustom: false },
  { id: 'front_raise_dumbbell', name: 'Dumbbell Front Raise', primaryMuscle: 'shoulders', secondaryMuscles: ['chest'], equipment: 'dumbbell', isCustom: false },
  { id: 'upright_row_barbell', name: 'Barbell Upright Row', primaryMuscle: 'shoulders', secondaryMuscles: ['back', 'biceps'], equipment: 'barbell', isCustom: false },
  { id: 'face_pull', name: 'Face Pull', primaryMuscle: 'shoulders', secondaryMuscles: ['back', 'biceps'], equipment: 'cable', isCustom: false },
  { id: 'reverse_pec_deck', name: 'Reverse Pec Deck', primaryMuscle: 'shoulders', secondaryMuscles: ['back'], equipment: 'machine', isCustom: false },

  // Biceps
  { id: 'barbell_curl', name: 'Barbell Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'barbell', isCustom: false },
  { id: 'ez_bar_curl', name: 'EZ Bar Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'barbell', isCustom: false },
  { id: 'dumbbell_curl', name: 'Dumbbell Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'dumbbell', isCustom: false },
  { id: 'hammer_curl_dumbbell', name: 'Dumbbell Hammer Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'dumbbell', isCustom: false },
  { id: 'incline_dumbbell_curl', name: 'Incline Dumbbell Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'dumbbell', isCustom: false },
  { id: 'preacher_curl_machine', name: 'Machine Preacher Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'machine', isCustom: false },
  { id: 'cable_curl', name: 'Cable Curl', primaryMuscle: 'biceps', secondaryMuscles: [], equipment: 'cable', isCustom: false },

  // Triceps
  { id: 'triceps_pushdown_cable', name: 'Cable Triceps Pushdown', primaryMuscle: 'triceps', secondaryMuscles: [], equipment: 'cable', isCustom: false },
  { id: 'overhead_triceps_extension_cable', name: 'Cable Overhead Triceps Extension', primaryMuscle: 'triceps', secondaryMuscles: [], equipment: 'cable', isCustom: false },
  { id: 'skull_crusher_ez_bar', name: 'EZ Bar Skull Crusher', primaryMuscle: 'triceps', secondaryMuscles: [], equipment: 'barbell', isCustom: false },
  { id: 'close_grip_bench_press', name: 'Barbell Close Grip Bench Press', primaryMuscle: 'triceps', secondaryMuscles: ['chest', 'shoulders'], equipment: 'barbell', isCustom: false },
  { id: 'overhead_triceps_extension_dumbbell', name: 'Dumbbell Overhead Triceps Extension', primaryMuscle: 'triceps', secondaryMuscles: [], equipment: 'dumbbell', isCustom: false },
  { id: 'triceps_kickback_dumbbell', name: 'Dumbbell Triceps Kickback', primaryMuscle: 'triceps', secondaryMuscles: [], equipment: 'dumbbell', isCustom: false },
  { id: 'dips_triceps', name: 'Triceps Dips', primaryMuscle: 'triceps', secondaryMuscles: ['chest', 'shoulders'], equipment: 'bodyweight', isCustom: false },

  // Legs & Glutes
  { id: 'squat_barbell', name: 'Barbell Squat', primaryMuscle: 'legs', secondaryMuscles: ['glutes', 'core'], equipment: 'barbell', isCustom: false },
  { id: 'front_squat_barbell', name: 'Barbell Front Squat', primaryMuscle: 'legs', secondaryMuscles: ['glutes', 'core'], equipment: 'barbell', isCustom: false },
  { id: 'leg_press', name: 'Leg Press', primaryMuscle: 'legs', secondaryMuscles: ['glutes'], equipment: 'machine', isCustom: false },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', primaryMuscle: 'legs', secondaryMuscles: ['glutes'], equipment: 'dumbbell', isCustom: false },
  { id: 'lunges_dumbbell', name: 'Dumbbell Lunges', primaryMuscle: 'legs', secondaryMuscles: ['glutes'], equipment: 'dumbbell', isCustom: false },
  { id: 'romanian_deadlift_barbell', name: 'Barbell Romanian Deadlift', primaryMuscle: 'glutes', secondaryMuscles: ['legs', 'back'], equipment: 'barbell', isCustom: false },
  { id: 'romanian_deadlift_dumbbell', name: 'Dumbbell Romanian Deadlift', primaryMuscle: 'glutes', secondaryMuscles: ['legs', 'back'], equipment: 'dumbbell', isCustom: false },
  { id: 'hip_thrust_barbell', name: 'Barbell Hip Thrust', primaryMuscle: 'glutes', secondaryMuscles: ['legs'], equipment: 'barbell', isCustom: false },
  { id: 'leg_extension', name: 'Leg Extension', primaryMuscle: 'legs', secondaryMuscles: [], equipment: 'machine', isCustom: false },
  { id: 'leg_curl_lying', name: 'Lying Leg Curl', primaryMuscle: 'legs', secondaryMuscles: ['glutes'], equipment: 'machine', isCustom: false },
  { id: 'leg_curl_seated', name: 'Seated Leg Curl', primaryMuscle: 'legs', secondaryMuscles: ['glutes'], equipment: 'machine', isCustom: false },
  { id: 'calf_raise_standing', name: 'Standing Calf Raise', primaryMuscle: 'legs', secondaryMuscles: [], equipment: 'machine', isCustom: false },
  { id: 'calf_raise_seated', name: 'Seated Calf Raise', primaryMuscle: 'legs', secondaryMuscles: [], equipment: 'machine', isCustom: false },

  // Core
  { id: 'crunch', name: 'Crunch', primaryMuscle: 'core', secondaryMuscles: [], equipment: 'bodyweight', isCustom: false },
  { id: 'plank', name: 'Plank', primaryMuscle: 'core', secondaryMuscles: ['shoulders'], equipment: 'bodyweight', isCustom: false },
  { id: 'leg_raise_hanging', name: 'Hanging Leg Raise', primaryMuscle: 'core', secondaryMuscles: [], equipment: 'bodyweight', isCustom: false },
  { id: 'leg_raise_lying', name: 'Lying Leg Raise', primaryMuscle: 'core', secondaryMuscles: [], equipment: 'bodyweight', isCustom: false },
  { id: 'russian_twist', name: 'Russian Twist', primaryMuscle: 'core', secondaryMuscles: [], equipment: 'bodyweight', isCustom: false },
  { id: 'ab_wheel_rollout', name: 'Ab Wheel Rollout', primaryMuscle: 'core', secondaryMuscles: ['shoulders', 'back'], equipment: 'other', isCustom: false },
  { id: 'cable_crunch', name: 'Cable Crunch', primaryMuscle: 'core', secondaryMuscles: [], equipment: 'cable', isCustom: false },

  // Cardio
  { id: 'running_treadmill', name: 'Treadmill Running', primaryMuscle: 'cardio', secondaryMuscles: ['legs'], equipment: 'machine', isCustom: false },
  { id: 'cycling_stationary', name: 'Stationary Cycling', primaryMuscle: 'cardio', secondaryMuscles: ['legs'], equipment: 'machine', isCustom: false },
  { id: 'rowing_machine', name: 'Rowing Machine', primaryMuscle: 'cardio', secondaryMuscles: ['back', 'legs'], equipment: 'machine', isCustom: false },
  { id: 'stair_climber', name: 'Stair Climber', primaryMuscle: 'cardio', secondaryMuscles: ['legs', 'glutes'], equipment: 'machine', isCustom: false },
  { id: 'elliptical', name: 'Elliptical', primaryMuscle: 'cardio', secondaryMuscles: ['legs', 'arms'], equipment: 'machine', isCustom: false },
  { id: 'jump_rope', name: 'Jump Rope', primaryMuscle: 'cardio', secondaryMuscles: ['legs', 'shoulders'], equipment: 'other', isCustom: false },
];
