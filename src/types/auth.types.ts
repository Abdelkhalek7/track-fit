export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  age?: number;
  weight?: number;
  gender?: 'male' | 'female' | 'other';
  dailyCalorieGoal?: number;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload extends LoginPayload {
  name: string;
  age?: number;
  weight?: number;
  gender?: string;
}
