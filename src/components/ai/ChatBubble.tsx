import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ChatMessage } from '../../types/ai.types';
import { Colors } from '../../constants/colors';
import { TypingIndicator } from './TypingIndicator';

interface ChatBubbleProps {
  message: ChatMessage;
}

export const ChatBubble = ({ message }: ChatBubbleProps) => {
  const isUser = message.role === 'user';
  const isStreaming = message.isStreaming;

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}>
      {!isUser && (
        <View style={styles.avatar}>
          <MaterialIcons name="smart-toy" size={18} color={Colors.primaryContainer || Colors.primary} />
        </View>
      )}

      <View style={[
        styles.bubble,
        isUser ? styles.userBubble : styles.aiBubble
      ]}>
        {isStreaming && !message.content ? (
          <TypingIndicator />
        ) : (
          <Text style={[styles.text, isUser ? styles.userText : styles.aiText]}>
            {message.content}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    maxWidth: '85%',
  },
  userContainer: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiContainer: {
    alignSelf: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceAlt || Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(77,142,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  bubble: {
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  userBubble: {
    backgroundColor: '#3B82F6', // Blue as per UI
    borderTopRightRadius: 0,
  },
  aiBubble: {
    backgroundColor: '#161B27', // Dark card
    borderColor: '#1E2A3A',
    borderWidth: 1,
    borderTopLeftRadius: 0,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  aiText: {
    color: Colors.textPrimary,
  },
});
