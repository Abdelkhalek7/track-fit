import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Post, Comment } from '../../types/community.types';

export interface CommunityState {
  feed: Post[];
  isLoading: boolean;
  isRefreshing: boolean;
  nextCursor: string | null;
  hasMore: boolean;
  error: string | null;
  activePostComments: {
    postId: string;
    comments: Comment[];
    isLoading: boolean;
  } | null;
  myStats: {
    totalVolumeKg: number;
    bestLift: { weightKg: number; reps: number; exercise: string } | null;
  };
}

const DUMMY_POSTS: Post[] = [
  {
    id: 'p1',
    author: { id: 'u2', name: 'Daniel Jones', avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbT6e-pM8hLKZV4FHy9moQv_wsU9-BPBEhWT8_VV5VqwvItz3yxIjRFj2UzFcflpzigun9jfKq8DjSwwJ4dpsodEQBNcSTv55zxyOAjC8yAZd0S-f5ifPhc6S9JTE1S5QEq9L0mkYHwHr1VvFeaMwj7jukCT2w-kw64TW7rcB0pKE9Tt0jn7CNf1oEwBS08HJcffv2uEokG_gXNmiLk2ahQ0Ezr2Qk4hB5LRbZyuTwPY22kUKchI-0BthnQjr58KbahMVIRAU4wuQ' },
    type: 'pr',
    content: 'Bench Press - Finally hit the milestone!',
    prDetail: { exercise: 'Bench Press', weightKg: 100, reps: 6 },
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMjVWzDSvuCVdoRO2x4sqwHI6Mp6QulQ9hMyLBmockl4FaXoYI5VClCrwVVWcbEmU5YoZdiY1cIVtbgJLyhsK1_PrEHWJlJ_YR20-OmsDwhLZUkYBsfb2Y4pNycaVrwzI5Qn6NjA2ZDAmn3h40sxEM0Rh3gIUPf2eU1jbE3sTkLPRR4W00Pas0VARDKFF-ulOXprelZcFlrE7eEiRwbA0ciyKpZw-MuOtyIKKlsmFiqpRHe3J4C8UFsjp2-dkcRDnBFYqEH0nlyNk',
    likeCount: 98,
    commentCount: 5,
    likedByMe: true,
    createdAt: '2 HOURS AGO'
  },
  {
    id: 'p2',
    author: { id: 'u3', name: 'Sarah Connor' },
    type: 'workout_complete',
    content: 'Volume was insane today. 15,000kg total moved. Leg Day Crusher.',
    likeCount: 12,
    commentCount: 0,
    likedByMe: false,
    createdAt: '5 HOURS AGO'
  }
];

const initialState: CommunityState = {
  feed: DUMMY_POSTS,
  isLoading: false,
  isRefreshing: false,
  nextCursor: null,
  hasMore: false,
  error: null,
  activePostComments: null,
  myStats: {
    totalVolumeKg: 12500,
    bestLift: { weightKg: 50, reps: 8, exercise: 'BB Curls' }
  }
};

const communitySlice = createSlice({
  name: 'community',
  initialState,
  reducers: {
    toggleLike: (state, action: PayloadAction<string>) => {
      const post = state.feed.find(p => p.id === action.payload);
      if (post) {
        if (post.likedByMe) {
          post.likeCount -= 1;
          post.likedByMe = false;
        } else {
          post.likeCount += 1;
          post.likedByMe = true;
        }
      }
    },
    addPost: (state, action: PayloadAction<Post>) => {
      state.feed.unshift(action.payload);
    },
    setActivePostComments: (state, action: PayloadAction<{ postId: string; comments: Comment[] }>) => {
      state.activePostComments = {
        postId: action.payload.postId,
        comments: action.payload.comments,
        isLoading: false
      };
    },
    addComment: (state, action: PayloadAction<{ postId: string; comment: Comment }>) => {
      if (state.activePostComments?.postId === action.payload.postId) {
        state.activePostComments.comments.push(action.payload.comment);
      }
      const post = state.feed.find(p => p.id === action.payload.postId);
      if (post) post.commentCount += 1;
    }
  }
});

export const { toggleLike, addPost, setActivePostComments, addComment } = communitySlice.actions;
export default communitySlice.reducer;
