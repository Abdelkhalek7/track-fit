import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { addPost } from '../../store/slices/communitySlice';
import { Post } from '../../types/community.types';
import { Colors } from '../../constants/colors';
import { MaterialIcons } from '@expo/vector-icons';

export const CreatePostScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [content, setContent] = useState('I just hit a new PR on Bench Press!');
  const [weight, setWeight] = useState('100');
  const [reps, setReps] = useState('6');

  const handlePost = () => {
    const newPost: Post = {
      id: `p_${Date.now()}`,
      author: { id: 'me', name: 'User' },
      type: 'pr',
      content,
      prDetail: { exercise: 'Bench Press', weightKg: Number(weight), reps: Number(reps) },
      likeCount: 0,
      commentCount: 0,
      likedByMe: false,
      createdAt: 'Just now'
    };
    dispatch(addPost(newPost));
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <View style={styles.backButton}>
             <MaterialIcons name="arrow-back" size={24} color={Colors.primary} />
             <Text style={styles.backText}>Share Your Achievement</Text>
          </View>
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.form}>
        <Text style={styles.label}>What did you achieve?</Text>
        <TextInput
          style={styles.textInput}
          multiline
          numberOfLines={4}
          value={content}
          onChangeText={setContent}
          placeholder="Describe your workout or PR..."
          placeholderTextColor={Colors.textMuted}
        />

        <View style={styles.row}>
          <Text style={styles.fieldLabel}>Exercise</Text>
          <Text style={styles.fieldValue}>Bench Press ▾</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.fieldLabel}>Weight (kg)</Text>
          <TextInput
             style={styles.numInput}
             value={weight}
             onChangeText={setWeight}
             keyboardType="numeric"
          />
        </View>

        <View style={styles.row}>
          <Text style={styles.fieldLabel}>Reps</Text>
          <TextInput
             style={styles.numInput}
             value={reps}
             onChangeText={setReps}
             keyboardType="numeric"
          />
        </View>

        <TouchableOpacity style={styles.photoBtn}>
          <MaterialIcons name="photo-camera" size={24} color={Colors.textSecondary} />
          <Text style={styles.photoText}>Add Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.submitBtn} onPress={handlePost}>
          <Text style={styles.submitText}>POST TO COMMUNITY</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  form: {
    padding: 16,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    color: Colors.textPrimary,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceAlt,
  },
  fieldLabel: {
    color: Colors.textPrimary,
    fontSize: 16,
  },
  fieldValue: {
    color: Colors.primary,
    fontSize: 16,
  },
  numInput: {
    color: Colors.primary,
    fontSize: 16,
    textAlign: 'right',
    minWidth: 80,
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    padding: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: 8,
    justifyContent: 'center',
  },
  photoText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 32,
  },
  submitText: {
    color: Colors.onPrimary || '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 1.2,
  },
});
