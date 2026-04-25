import React from 'react';
import { View, Text, StyleSheet, Image, FlatList } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Comment } from '../../types/community.types';
import { Colors } from '../../constants/colors';

interface CommentListProps {
  comments: Comment[];
  headerComponent?: React.ReactElement;
}

const CommentItem = ({ comment }: { comment: Comment }) => (
  <View style={styles.commentItem}>
    {comment.author.avatarUrl ? (
      <Image source={{ uri: comment.author.avatarUrl }} style={styles.avatar} />
    ) : (
      <View style={styles.avatarPlaceholder} />
    )}
    <View style={styles.commentContent}>
      <Text style={styles.authorName}>{comment.author.name}</Text>
      <Text style={styles.commentText}>{comment.content}</Text>
      <View style={styles.commentActions}>
        <Text style={styles.timeText}>{comment.createdAt}</Text>
        <View style={styles.likeRow}>
          <Text style={styles.likeText}>{comment.likeCount}</Text>
          <MaterialIcons name="favorite-border" size={12} color={Colors.textSecondary} />
        </View>
      </View>
    </View>
  </View>
);

export const CommentList = ({ comments, headerComponent }: CommentListProps) => {
  return (
    <FlatList
      data={comments}
      keyExtractor={item => item.id}
      renderItem={({ item }) => <CommentItem comment={item} />}
      ListHeaderComponent={headerComponent}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 20,
  },
  commentItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceAlt,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  authorName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  commentText: {
    color: Colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  timeText: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  likeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
});
