import React, { useEffect, useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { toggleLike, addComment } from '../../store/slices/communitySlice';
import { PostCard } from '../../components/community/PostCard';
import { CommentList } from '../../components/community/CommentList';
import { CommentInput } from '../../components/community/CommentInput';
import { Colors } from '../../constants/colors';
import { Comment } from '../../types/community.types';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation.types';

export const PostDetailScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useDispatch();

  const { postId } = route.params;
  const { feed } = useSelector((state: RootState) => state.community);
  const post = feed.find(p => p.id === postId);

  // Fallback state if Redux slice doesn't hold mock comments list deep yet
  const [localComments, setLocalComments] = useState<Comment[]>([
    {
      id: 'c1',
      author: { id: 'u4', name: 'User 1' },
      content: 'Great job! Keep pushing 💪',
      likeCount: 3,
      createdAt: '2h ago'
    },
    {
      id: 'c2',
      author: { id: 'u5', name: 'User 2' },
      content: 'What program are you on?',
      likeCount: 1,
      createdAt: '1h ago'
    }
  ]);

  if (!post) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={{ color: 'white' }}>Post not found.</Text>
      </SafeAreaView>
    );
  }

  const handleLike = (id: string) => dispatch(toggleLike(id));

  const handleUserPress = (userId: string) => {
    navigation.navigate('UserProfile', { userId });
  };

  const handleShare = (id: string) => {
    // Share mock
  };

  const handleAddComment = (text: string) => {
    const newComment: Comment = {
      id: `c_${Date.now()}`,
      author: { id: 'me', name: 'Current User' }, // Mock current user
      content: text,
      likeCount: 0,
      createdAt: 'Just now'
    };

    // Optimistic custom handle since we mock API
    setLocalComments([...localComments, newComment]);
    dispatch(addComment({ postId: post.id, comment: newComment }));
  };

  const renderHeader = () => (
    <PostCard
      post={post}
      onLike={handleLike}
      onComment={() => {}}
      onUserPress={handleUserPress}
      onShare={handleShare}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.flexContent}>
          <CommentList
            comments={localComments}
            headerComponent={
              <View style={styles.sectionPadding}>
                {renderHeader()}
                <Text style={styles.commentsTitle}>
                  Comments ({localComments.length})
                </Text>
              </View>
            }
          />
        </View>

        <CommentInput onSubmit={handleAddComment} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  flexContent: {
    flex: 1,
  },
  sectionPadding: {
    padding: 16,
  },
  commentsTitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
  },
});
