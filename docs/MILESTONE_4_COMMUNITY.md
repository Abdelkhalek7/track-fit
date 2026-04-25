# Milestone 4 — Community Screen

> **Duration:** Week 4–5  
> **Goal:** Build the social Community tab where users can share workouts, PRs, and achievements; view a social feed; like and comment on posts; and follow other users.

---

## 🎯 Objectives

- [ ] Community feed (scrollable posts)
- [ ] PR / achievement post cards
- [ ] Like and comment interactions
- [ ] User profiles (mini-cards in feed)
- [ ] Leaderboard / stats widgets (BEG, UUMT, BEST LIFT)
- [ ] Post creation flow (share a PR or workout)
- [ ] Follow / unfollow users
- [ ] Community stats sidebar cards

---

## 📦 New Dependencies

```bash
# Infinite scroll / FlatList optimization
npm install @shopify/flash-list

# Image handling (post images)
npm install react-native-fast-image

# Bottom sheet (for comments)
npm install @gorhom/bottom-sheet

# Share / social
npm install react-native-share
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── screens/
│   └── community/
│       ├── CommunityScreen.tsx         ← Main feed
│       ├── PostDetailScreen.tsx        ← Single post with comments
│       ├── CreatePostScreen.tsx        ← Share a PR / workout
│       └── UserProfileScreen.tsx       ← Another user's profile
├── components/
│   └── community/
│       ├── PostCard.tsx                ← Feed post card
│       ├── PostImage.tsx               ← Media within a post
│       ├── LikeButton.tsx              ← Animated heart button
│       ├── CommentList.tsx             ← Comments list
│       ├── CommentInput.tsx            ← Text input + send
│       ├── UserAvatar.tsx              ← Circular avatar + fallback
│       ├── StatsCard.tsx               ← BEG/BEST LIFT widgets
│       └── LeaderboardRow.tsx
├── store/
│   └── slices/
│       └── communitySlice.ts
├── services/
│   └── community.service.ts
├── hooks/
│   └── useCommunity.ts
└── types/
    └── community.types.ts
```

---

## 🎨 Screen Layout

```
┌─────────────────────────────────────────┐
│  Community Updates                      │  ← Section header
│                                         │
│  ┌─────────────────────────────────┐    │
│  │  [Avatar] Daniel Jones    ❤ 98  │    │
│  │  hit a new PR in Bench Press:   │    │
│  │  100 kg × 6 reps                │    │
│  │                                 │    │
│  │  [Workout photo background]     │    │
│  │                                 │    │
│  │  👍 98        💬 24 Comments   │    │
│  └─────────────────────────────────┘    │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │  BEG. UUMT  │  12,500 kg        │    │  ← Stats cards
│  │  BEST LIFT  │  50 kg × 8 reps   │    │
│  │                                 │    │
│  │  [+] Manage Diet Plan           │    │
│  └─────────────────────────────────┘    │
│                                         │
│  [More posts...]                        │
│                                         │
│  ┌──────────────────────────┐           │
│  │  [+]  Share Your PR      │           │  ← FAB or inline CTA
│  └──────────────────────────┘           │
└─────────────────────────────────────────┘
```

---

## 🧩 Component Details

### `PostCard`

```ts
interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onUserPress: (userId: string) => void;
  onShare: (postId: string) => void;
}
```

**Layout within card:**
- Header: avatar, name, timestamp, optional "PR 🏆" badge
- Body: text description of achievement
- Media: optional workout image (blurred gym background)
- PR highlight: bold metric display (`100 kg × 6 reps`)
- Footer: like count with heart, comment count with bubble icon

**Like animation:** Heart scales up and turns red on tap using Reanimated.

---

### `LikeButton`

```ts
interface LikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: () => void;
}
```

Animated scale + color transition on press. Optimistic update in Redux.

---

### `StatsCard` (Community sidebar stats)

From the mockup, two stat rows:
```
BEG. UUMT   |  12,500 kg       ← Total volume achieved
BEST LIFT   |  50 kg × 8 reps  ← Personal best for current exercise
```

```ts
interface StatsCardProps {
  items: Array<{
    label: string;
    value: string;
    icon?: string;
    iconColor?: string;
  }>;
}
```

---

## 📊 Data Types (`community.types.ts`)

```ts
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

export interface FeedPage {
  posts: Post[];
  nextCursor: string | null;
  hasMore: boolean;
}
```

---

## 🗃️ State Shape (`communitySlice.ts`)

```ts
interface CommunityState {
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
```

---

## 📱 Create Post Screen

```
┌─────────────────────────────────┐
│  ← Share Your Achievement       │
│                                 │
│  What did you achieve?          │
│  ┌─────────────────────────┐   │
│  │  I just hit a new PR    │   │
│  │  on Bench Press!        │   │
│  └─────────────────────────┘   │
│                                 │
│  Exercise    [Bench Press ▾]   │
│  Weight      [100] kg          │
│  Reps        [6]               │
│                                 │
│  [📷 Add Photo]                │
│                                 │
│  [ POST TO COMMUNITY ]         │
└─────────────────────────────────┘
```

---

## 📱 Post Detail Screen (Comments)

Opens as a Bottom Sheet or pushed Stack screen.

```
┌─────────────────────────────────┐
│  ← Post                         │
│  [Full PostCard]                │
├─────────────────────────────────┤
│  Comments (24)                  │
│  ─────────────────────────────  │
│  [Avatar] User1                 │
│  Great job! Keep pushing 💪    │
│  ❤ 3   · 2h ago                │
│                                 │
│  [Avatar] User2                 │
│  What program are you on?       │
│  ❤ 1   · 1h ago                │
│  ...                            │
├─────────────────────────────────┤
│  [Your Avatar] Add a comment... │
│                                 Send│
└─────────────────────────────────┘
```

---

## 🔗 API Endpoints (Community)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/community/feed?cursor=...` | Paginated post feed |
| POST | `/community/posts` | Create new post |
| DELETE | `/community/posts/:id` | Delete your post |
| POST | `/community/posts/:id/like` | Like a post |
| DELETE | `/community/posts/:id/like` | Unlike a post |
| GET | `/community/posts/:id/comments` | Get comments |
| POST | `/community/posts/:id/comments` | Add a comment |
| DELETE | `/community/comments/:id` | Delete comment |
| GET | `/community/users/:id` | User profile |
| POST | `/community/users/:id/follow` | Follow user |
| DELETE | `/community/users/:id/follow` | Unfollow user |
| GET | `/community/stats/me` | My community stats |

---

## ✅ Acceptance Criteria

- [ ] Feed loads with paginated posts (infinite scroll)
- [ ] Pull-to-refresh works correctly
- [ ] Post cards display author, content, PR details, and image
- [ ] Like button toggles optimistically with correct count
- [ ] Comments section opens and shows all comments
- [ ] User can add a comment and see it appear immediately
- [ ] "Share Your PR" flow creates a post and appends to feed
- [ ] Stats card shows correct volume and best lift values
- [ ] Tapping a user avatar opens their profile screen
- [ ] Empty feed shows friendly onboarding message

---

*← [Milestone 3](./MILESTONE_3_NUTRITION.md) | [Milestone 5 →](./MILESTONE_5_AI_ASSISTANT.md)*
