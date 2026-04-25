import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

interface ChatInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  isLoading: boolean;
  placeholder?: string;
}

export const ChatInput = ({ value, onChangeText, onSend, isLoading, placeholder }: ChatInputProps) => {
  const handleSend = () => {
    if (value.trim() && !isLoading) {
      onSend();
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.inputWrapper, (value.trim() && !isLoading) && styles.inputWrapperFocused]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder || 'Ask anything...'}
          placeholderTextColor={Colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!value.trim() || isLoading) && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!value.trim() || isLoading}
        >
          <MaterialIcons
            name="send"
            size={20}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24, // accommodate safe areas roughly
    backgroundColor: Colors.background,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#161B27',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E2A3A',
    padding: 4,
  },
  inputWrapperFocused: {
    borderColor: Colors.primaryContainer || Colors.primary,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    maxHeight: 120,
    minHeight: 48,
  },
  sendButton: {
    width: 40,
    height: 40,
    backgroundColor: '#3B82F6', // Blue as per UI
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  sendButtonDisabled: {
    opacity: 0.5,
    backgroundColor: Colors.surfaceAlt,
  },
});
