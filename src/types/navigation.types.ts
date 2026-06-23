export type MainStackParamList = {
  Tabs: undefined;
  LogMeal: { defaultMeal?: string };
  DietPlan: undefined;
  PostDetail: { postId: string };
  CreatePost: undefined;
  UserProfile: { userId: string };
  ExerciseProgress: { exerciseId: string };
<<<<<<< HEAD
  Profile: undefined;
  Settings: undefined;
=======
  SensorLab: undefined;
  Recordings: undefined;
  ProcessingLab: undefined;
>>>>>>> ce4891e5ba71d1bece96db5077599cdef63ebdd1
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Workout: undefined;
  Nutrition: undefined;
  Community: undefined;
  AIAssistant: undefined;
  Activity: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
