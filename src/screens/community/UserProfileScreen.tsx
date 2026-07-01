import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation.types';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { fetchUserProfileAsync, toggleLike, toggleLikeAsync } from '../../store/slices/communitySlice';
import { PostCard } from '../../components/community/PostCard';
import { StatsCard } from '../../components/community/StatsCard';

export const UserProfileScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useDispatch<AppDispatch>();
  const { userId } = route.params || {};

  const { activeUserProfile } = useSelector((state: RootState) => state.community);

  useEffect(() => {
    if (userId) {
      dispatch(fetchUserProfileAsync(userId));
    }
  }, [dispatch, userId]);

  const profile = activeUserProfile?.user;
  const posts = activeUserProfile?.posts || [];
  const isLoading = activeUserProfile?.isLoading || false;

  const handleLike = (id: string) => {
    dispatch(toggleLike(id));
    dispatch(toggleLikeAsync(id));
  };

  const handleComment = (postId: string) => {
    navigation.navigate('PostDetail', { postId });
  };

  const handleShare = (id: string) => {
    console.log('Share post:', id);
  };

  const renderHeader = () => {
    if (!profile) return null;
    return (
      <View style={styles.profileContainer}>
        <View style={styles.avatarPlaceholder} />
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.handle}>@user_{userId}</Text>
        
        <TouchableOpacity style={styles.followBtn}>
          <Text style={styles.followText}>Follow</Text>
        </TouchableOpacity>

        <View style={styles.statsWrapper}>
          <StatsCard
            items={[
              { label: 'TOTAL VOLUME', value: `${profile.totalVolumeKg.toLocaleString()}`, subLabel: 'kg' },
              { label: 'BEST LIFT', value: `${profile.bestLift?.weightKg}kg`, subLabel: `× ${profile.bestLift?.reps}` }
            ]}
          />
        </View>
        
        <Text style={styles.postsTitle}>Recent Activity</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>
      
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onLike={handleLike}
              onComment={handleComment}
              onUserPress={() => {}}
              onShare={handleShare}
            />
          )}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            profile ? (
              <View style={styles.center}>
                <Text style={styles.emptyText}>No recent activities shared.</Text>
              </View>
            ) : null
          }
        />
      )}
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
    backgroundColor: Colors.surface,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  profileContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surfaceAlt,
    marginBottom: 16,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  handle: {
    color: Colors.textSecondary,
    fontSize: 16,
    marginTop: 4,
    marginBottom: 16,
  },
  followBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    marginBottom: 24,
  },
  followText: {
    color: Colors.onPrimary || '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  statsWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    marginBottom: 32,
  },
  postsTitle: {
    alignSelf: 'flex-start',
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Space Grotesk',
    marginBottom: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
});
