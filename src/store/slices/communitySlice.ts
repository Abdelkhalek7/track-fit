import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { Post, Comment, CommunityUser } from '../../types/community.types';
import { communityService, UserProfileResponse } from '../../services/community.service';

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
  activeUserProfile: {
    user: (CommunityUser & {
      totalVolumeKg: number;
      bestLift: { weightKg: number; reps: number; exercise: string } | null;
      followersCount: number;
    }) | null;
    posts: Post[];
    isLoading: boolean;
  } | null;
  myStats: {
    totalVolumeKg: number;
    bestLift: { weightKg: number; reps: number; exercise: string } | null;
  };
}

const initialState: CommunityState = {
  feed: [],
  isLoading: false,
  isRefreshing: false,
  nextCursor: null,
  hasMore: false,
  error: null,
  activePostComments: null,
  activeUserProfile: null,
  myStats: {
    totalVolumeKg: 12500,
    bestLift: { weightKg: 50, reps: 8, exercise: 'BB Curls' }
  }
};

export const fetchFeed = createAsyncThunk(
  'community/fetchFeed',
  async (_, { rejectWithValue }) => {
    try {
      return await communityService.getFeed();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch feed.');
    }
  }
);

export const createPostAsync = createAsyncThunk(
  'community/createPost',
  async (
    postData: {
      type: 'pr' | 'workout_complete' | 'milestone' | 'general';
      content: string;
      prDetail?: { exercise: string; weightKg: number; reps: number };
      imageUrl?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      return await communityService.createPost(postData);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to create post.');
    }
  }
);

export const toggleLikeAsync = createAsyncThunk(
  'community/toggleLike',
  async (postId: string, { rejectWithValue }) => {
    try {
      await communityService.toggleLikePost(postId);
      return postId;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to toggle like.');
    }
  }
);

export const fetchCommentsAsync = createAsyncThunk(
  'community/fetchComments',
  async (postId: string, { rejectWithValue }) => {
    try {
      const comments = await communityService.getComments(postId);
      return { postId, comments };
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch comments.');
    }
  }
);

export const addCommentAsync = createAsyncThunk(
  'community/addComment',
  async (
    { postId, content }: { postId: string; content: string },
    { rejectWithValue }
  ) => {
    try {
      const comment = await communityService.addComment(postId, content);
      return { postId, comment };
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to add comment.');
    }
  }
);

export const fetchUserProfileAsync = createAsyncThunk(
  'community/fetchUserProfile',
  async (userId: string, { rejectWithValue }) => {
    try {
      return await communityService.getUserProfile(userId);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch user profile.');
    }
  }
);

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
      if (state.activeUserProfile) {
        const userPost = state.activeUserProfile.posts.find(p => p.id === action.payload);
        if (userPost) {
          if (userPost.likedByMe) {
            userPost.likeCount -= 1;
            userPost.likedByMe = false;
          } else {
            userPost.likeCount += 1;
            userPost.likedByMe = true;
          }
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
  },
  extraReducers: (builder) => {
    builder
      // fetchFeed
      .addCase(fetchFeed.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        state.feed = action.payload;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // createPostAsync
      .addCase(createPostAsync.fulfilled, (state, action) => {
        state.feed.unshift(action.payload);
      })
      // toggleLikeAsync
      .addCase(toggleLikeAsync.fulfilled, (state, action) => {
        // Backend confirm
      })
      // fetchCommentsAsync
      .addCase(fetchCommentsAsync.pending, (state) => {
        state.activePostComments = {
          postId: '',
          comments: [],
          isLoading: true
        };
      })
      .addCase(fetchCommentsAsync.fulfilled, (state, action) => {
        state.activePostComments = {
          postId: action.payload.postId,
          comments: action.payload.comments,
          isLoading: false
        };
      })
      // addCommentAsync
      .addCase(addCommentAsync.fulfilled, (state, action) => {
        const { postId, comment } = action.payload;
        if (state.activePostComments?.postId === postId) {
          state.activePostComments.comments.push(comment);
        }
        const post = state.feed.find(p => p.id === postId);
        if (post) post.commentCount += 1;
      })
      // fetchUserProfileAsync
      .addCase(fetchUserProfileAsync.pending, (state) => {
        state.activeUserProfile = {
          user: null,
          posts: [],
          isLoading: true
        };
      })
      .addCase(fetchUserProfileAsync.fulfilled, (state, action) => {
        state.activeUserProfile = {
          user: action.payload.user,
          posts: action.payload.posts,
          isLoading: false
        };
      })
      .addCase(fetchUserProfileAsync.rejected, (state) => {
        if (state.activeUserProfile) {
          state.activeUserProfile.isLoading = false;
        }
      });
  }
});

export const { toggleLike, addPost, setActivePostComments, addComment } = communitySlice.actions;
export default communitySlice.reducer;
