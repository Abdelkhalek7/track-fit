import React, { useEffect } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { toggleLike, fetchCommentsAsync, addCommentAsync, toggleLikeAsync } from '../../store/slices/communitySlice';
import { PostCard } from '../../components/community/PostCard';
import { CommentList } from '../../components/community/CommentList';
import { CommentInput } from '../../components/community/CommentInput';
import { Colors } from '../../constants/colors';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation.types';

export const PostDetailScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useDispatch<AppDispatch>();

  const { postId } = route.params || {};
  const { feed, activePostComments } = useSelector((state: RootState) => state.community);
  const post = feed.find(p => p.id === postId);

  useEffect(() => {
    if (postId) {
      dispatch(fetchCommentsAsync(postId));
    }
  }, [dispatch, postId]);

  if (!post) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.center}>
          <Text style={{ color: 'white' }}>Post not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleLike = (id: string) => {
    dispatch(toggleLike(id));
    dispatch(toggleLikeAsync(id));
  };

  const handleUserPress = (userId: string) => {
    navigation.navigate('UserProfile', { userId });
  };

  const handleShare = (id: string) => {
    // Share mock
  };

  const handleAddComment = (text: string) => {
    if (postId) {
      dispatch(addCommentAsync({ postId, content: text }));
    }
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

  const comments = (activePostComments && activePostComments.postId === postId) ? activePostComments.comments : [];
  const commentsLoading = activePostComments?.isLoading || false;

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
          {commentsLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          ) : (
            <CommentList
              comments={comments}
              headerComponent={
                <View style={styles.sectionPadding}>
                  {renderHeader()}
                  <Text style={styles.commentsTitle}>
                    Comments ({comments.length})
                  </Text>
                </View>
              }
            />
          )}
        </View>

        <CommentInput onSubmit={handleAddComment} isLoading={commentsLoading} />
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
    backgroundColor: Colors.surface,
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
});
