export interface CommunityUser {
  id: string;
  name: string;
  avatarUrl?: string;
  totalVolumeKg?: number;
  followersCount?: number;
}

export interface Comment {
  id: string;
  author: CommunityUser;
  content: string;
  likeCount: number;
  createdAt: string;
}

export interface Post {
  id: string;
  author: CommunityUser;
  type: 'pr' | 'workout_complete' | 'milestone' | 'general';
  content: string;
  prDetail?: {
    exercise: string;
    weightKg: number;
    reps: number;
  };
  imageUrl?: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  createdAt: string;
}

export interface FeedPage {
  posts: Post[];
  nextCursor: string | null;
  hasMore: boolean;
}
