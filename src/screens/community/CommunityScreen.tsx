import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation.types';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { toggleLike, fetchFeed, toggleLikeAsync } from '../../store/slices/communitySlice';
import { PostCard } from '../../components/community/PostCard';
import { StatsCard } from '../../components/community/StatsCard';
import { Colors } from '../../constants/colors';

export const CommunityScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useDispatch<AppDispatch>();

  const { feed, myStats, isLoading } = useSelector((state: RootState) => state.community);

  useEffect(() => {
    dispatch(fetchFeed());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchFeed());
  };

  const handleLike = (postId: string) => {
    // Optimistic local state update
    dispatch(toggleLike(postId));
    // Backend API update
    dispatch(toggleLikeAsync(postId));
  };

  const handleComment = (postId: string) => {
    navigation.navigate('PostDetail', { postId });
  };

  const handleUserPress = (userId: string) => {
    navigation.navigate('UserProfile', { userId });
  };

  const handleShare = (postId: string) => {
    // Mock share behavior
    console.log('Share post:', postId);
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.sectionTitle}>Community Feed</Text>
      <Text style={styles.sectionSubtitle}>Latest PRs and achievements from your network.</Text>

      <View style={styles.statsWrapper}>
        <StatsCard
          items={[
            { label: 'TOTAL VOLUME', value: `${myStats.totalVolumeKg.toLocaleString()}`, subLabel: 'kg' },
            { label: 'BEST LIFT', value: `${myStats.bestLift?.weightKg}kg`, subLabel: `× ${myStats.bestLift?.reps}` }
          ]}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={feed}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLike={handleLike}
            onComment={handleComment}
            onUserPress={handleUserPress}
            onShare={handleShare}
          />
        )}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost')}
      >
        <MaterialIcons name="add" size={32} color={Colors.onPrimary || '#FFFFFF'} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100, // accommodate FAB/TabBars
  },
  headerContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Space Grotesk',
  },
  sectionSubtitle: {
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 24,
  },
  statsWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  fab: {
    position: 'absolute',
    bottom: 24, // Tab bar usually sits at 0 if no safe area
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryContainer || Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
});
