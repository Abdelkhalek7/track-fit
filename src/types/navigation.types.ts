export type MainStackParamList = {
  Tabs: undefined;
  LogMeal: { defaultMeal?: string };
  DietPlan: undefined;
  ExerciseSelector: undefined;
  PostDetail: { postId: string };
  CreatePost: undefined;
  UserProfile: { userId: string };
  ExerciseProgress: { exerciseId: string };
  // Workout
  WorkoutStack: undefined;
  // Planner Extensions
  MonthlyCalendar: undefined;
  ExerciseLibrary:
    | { onSelectExercises?: (exercises: string[]) => void }
    | undefined;
  WorkoutBuilder: { date?: string; templateId?: string } | undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Workout: undefined;
  Planner: undefined;
  Nutrition: undefined;
  Community: undefined;
  AIAssistant: undefined;
  Activity: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
