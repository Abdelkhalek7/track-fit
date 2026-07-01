import { requestWithAuth } from './api.client';
import { Post, Comment, CommunityUser } from '../types/community.types';

export interface UserProfileResponse {
  user: CommunityUser & {
    totalVolumeKg: number;
    bestLift: { weightKg: number; reps: number; exercise: string } | null;
    followersCount: number;
  };
  posts: Post[];
}

export const communityService = {
  /**
   * Fetch all community posts for the feed
   */
  async getFeed(): Promise<Post[]> {
    return requestWithAuth<Post[]>('/community/feed', {
      method: 'GET',
    });
  },

  /**
   * Create a new post
   */
  async createPost(postData: {
    type: 'pr' | 'workout_complete' | 'milestone' | 'general';
    content: string;
    prDetail?: { exercise: string; weightKg: number; reps: number };
    imageUrl?: string;
  }): Promise<Post> {
    return requestWithAuth<Post>('/community/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  /**
   * Toggle like state on a post
   */
  async toggleLikePost(postId: string): Promise<{ liked: boolean }> {
    return requestWithAuth<{ liked: boolean }>(`/community/posts/${postId}/like`, {
      method: 'POST',
    });
  },

  /**
   * Get all comments for a post
   */
  async getComments(postId: string): Promise<Comment[]> {
    return requestWithAuth<Comment[]>(`/community/posts/${postId}/comments`, {
      method: 'GET',
    });
  },

  /**
   * Add a comment to a post
   */
  async addComment(postId: string, content: string): Promise<Comment> {
    return requestWithAuth<Comment>(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  /**
   * Get a public user's profile and their posts
   */
  async getUserProfile(userId: string): Promise<UserProfileResponse> {
    return requestWithAuth<UserProfileResponse>(`/community/users/${userId}`, {
      method: 'GET',
    });
  },
};
