import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: () => void;
}

export const LikeButton = ({ liked, count, onToggle }: LikeButtonProps) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onToggle} activeOpacity={0.7}>
      <MaterialIcons
        name={liked ? "favorite" : "favorite-border"}
        size={20}
        color={liked ? Colors.danger : Colors.textMuted}
      />
      <Text style={[styles.text, liked && styles.textLiked]}>
        {liked ? 'LIKED' : 'LIKE'} {count > 0 && `(${count})`}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  textLiked: {
    color: Colors.danger,
  },
});
