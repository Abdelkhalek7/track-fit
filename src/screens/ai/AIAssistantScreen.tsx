import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { addMessage, setInputText, setStreaming, updateLastMessage } from '../../store/slices/aiSlice';
import { ChatBubble } from '../../components/ai/ChatBubble';
import { QuickPromptChips } from '../../components/ai/QuickPromptChips';
import { ChatInput } from '../../components/ai/ChatInput';
import { Colors } from '../../constants/colors';
import { ChatMessage } from '../../types/ai.types';

export const AIAssistantScreen = () => {
  const dispatch = useDispatch();
  const flatListRef = useRef<FlatList>(null);

  const { messages, inputText, isLoading, isStreaming, suggestedPrompts, hasUserSentMessage } = useSelector((state: RootState) => state.ai);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages.length, isStreaming]);

  const simulateAIResponse = (userText: string) => {
    // 1. Set loading UI natively via Redux slice auto-handled
    // 2. Add an empty assistant message which acts as the streaming hook via `isStreaming` flags
    const aid = `m_${Date.now()}`;
    const initialAIMessage: ChatMessage = {
      id: aid,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isStreaming: true
    };

    setTimeout(() => {
      dispatch(addMessage(initialAIMessage));
      dispatch(setStreaming(true));

      // Simulate streaming word by word
      const mockResponse = userText.toLowerCase().includes('progress')
        ? "Great question! Here's your week at a glance:\n\n• Total Volume: 12,500 kg\n• Best Lift: 50 kg × 8 reps\n• Calories avg: 1,850 kcal\n\nYou're on track! 💪"
        : "I'm analyzing your data to find the best approach. Based on your current volume, I recommend a deload week soon to prevent overtraining. Keep pushing smartly!";

      let currentText = '';
      const words = mockResponse.split(' ');
      let wordIndex = 0;

      const interval = setInterval(() => {
        if (wordIndex < words.length) {
          currentText += (wordIndex > 0 ? ' ' : '') + words[wordIndex];
          dispatch(updateLastMessage(currentText));
          wordIndex++;
        } else {
          clearInterval(interval);
          dispatch(setStreaming(false));
        }
      }, 100);

    }, 600); // Network delay
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    // Add User Message
    const newUserMessage: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date().toISOString()
    };

    dispatch(addMessage(newUserMessage));
    const capturedInput = inputText;
    dispatch(setInputText(''));

    // Trigger AI
    simulateAIResponse(capturedInput);
  };

  const handleQuickPrompt = (prompt: string) => {
    dispatch(setInputText(prompt));
    // Could auto-trigger handleSend by putting it in a ref or calling it if state was local,
    // but the slice does `setInputText`. We can manual override sending here.
    const newUserMessage: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString()
    };
    dispatch(addMessage(newUserMessage));
    dispatch(setInputText(''));
    simulateAIResponse(prompt);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} // Accounts for tab bar rough size
      >
        <View style={styles.header}>
          <Text style={styles.title}>AI Assistant</Text>
          <Text style={styles.subtitle}>POWERED BY YOUR DATA</Text>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <ChatBubble message={item} />}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<View style={{ height: 20 }} />}
        />

        <View style={styles.inputArea}>
          {!hasUserSentMessage && (
            <QuickPromptChips
              prompts={suggestedPrompts}
              onSelect={handleQuickPrompt}
            />
          )}
          <ChatInput
            value={inputText}
            onChangeText={(t) => dispatch(setInputText(t))}
            onSend={handleSend}
            isLoading={isLoading || isStreaming}
          />
        </View>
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: 'rgba(5, 20, 36, 0.9)',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Space Grotesk',
    marginBottom: 2,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  listContainer: {
    padding: 16,
  },
  inputArea: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
    paddingTop: 12,
  },
});
