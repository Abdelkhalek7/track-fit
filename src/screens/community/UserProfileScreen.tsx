import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation.types';

// Simple profile screen mock
export const UserProfileScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { userId } = route.params || {};

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>
      <View style={styles.container}>
        <View style={styles.avatarPlaceholder} />
        <Text style={styles.name}>User Profile</Text>
        <Text style={styles.handle}>@user_{userId}</Text>
        <TouchableOpacity style={styles.followBtn}>
          <Text style={styles.followText}>Follow</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16 },
  container: { alignItems: 'center', padding: 24 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.surface, borderWidth: 2, borderColor: Colors.border, marginBottom: 16 },
  name: { color: Colors.textPrimary, fontSize: 24, fontWeight: 'bold' },
  handle: { color: Colors.textSecondary, fontSize: 16, marginTop: 4, marginBottom: 24 },
  followBtn: { backgroundColor: Colors.primary, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 24 },
  followText: { color: Colors.onPrimary || '#FFF', fontWeight: '600', fontSize: 16 },
});
