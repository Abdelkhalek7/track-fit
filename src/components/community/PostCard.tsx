import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Post } from '../../types/community.types';
import { Colors } from '../../constants/colors';
import { LikeButton } from './LikeButton';

interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onUserPress: (userId: string) => void;
  onShare: (postId: string) => void;
}

export const PostCard = ({ post, onLike, onComment, onUserPress, onShare }: PostCardProps) => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.authorRow} onPress={() => onUserPress(post.author.id)}>
          {post.author.avatarUrl ? (
            <Image source={{ uri: post.author.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder} />
          )}
          <View>
            <Text style={styles.authorName}>{post.author.name}</Text>
            <Text style={styles.timeText}>{post.createdAt}</Text>
          </View>
        </TouchableOpacity>

        {/* Simplified top like count */}
        <View style={styles.topStatsRow}>
          <MaterialIcons name="favorite" size={14} color={Colors.textSecondary} />
          <Text style={styles.topStatsText}>{post.likeCount}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {post.type === 'workout_complete' && (
          <View style={styles.badgeLine}>
            <Text style={styles.badgeText}>WORKOUT COMPLETE</Text>
          </View>
        )}
        <Text style={styles.content}>{post.content}</Text>
      </View>

      {/* Optional Media / PR Detail */}
      {post.imageUrl && (
        <View style={styles.mediaContainer}>
          <Image source={{ uri: post.imageUrl }} style={styles.mediaImage} resizeMode="cover" />
          {post.prDetail && (
             <View style={styles.prOverlay}>
               <View style={styles.prBadgeWrapper}>
                 <Text style={styles.prBadge}>NEW PR</Text>
               </View>
               <Text style={styles.prMetric}>
                 {post.prDetail.weightKg} kg × {post.prDetail.reps} reps
               </Text>
             </View>
          )}
        </View>
      )}

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <View style={styles.actionsLeft}>
          <LikeButton
            liked={post.likedByMe}
            count={post.likeCount}
            onToggle={() => onLike(post.id)}
          />
          <TouchableOpacity style={styles.actionBtn} onPress={() => onComment(post.id)}>
            <MaterialIcons name="chat-bubble-outline" size={20} color={Colors.textMuted} />
            <Text style={styles.actionBtnText}>
              COMMENT {post.commentCount > 0 && `(${post.commentCount})`}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => onShare(post.id)}>
          <MaterialIcons name="share" size={20} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  authorName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  timeText: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  topStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  topStatsText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  contentContainer: {
    padding: 16,
  },
  content: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  badgeLine: {
    backgroundColor: 'rgba(74, 225, 118, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(74, 225, 118, 0.2)',
  },
  badgeText: {
    color: Colors.tertiary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  mediaContainer: {
    height: 250,
    width: '100%',
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  prOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingTop: 60, // Gradient effect substitute implicitly via background
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  prBadgeWrapper: {
    backgroundColor: 'rgba(77, 142, 255, 0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(77, 142, 255, 0.3)',
  },
  prBadge: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  prMetric: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtnText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
});
