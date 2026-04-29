import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  FlatList, 
  TouchableWithoutFeedback,
  Dimensions,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelectExercise: (newExerciseName: string) => void;
}

const mockLibrary = [
  { name: 'Barbell Bench Press', icon: 'barbell-outline' },
  { name: 'Dumbbell Bench Press', icon: 'fitness-outline' },
  { name: 'Incline Barbell Press', icon: 'trending-up-outline' },
  { name: 'Overhead Press', icon: 'arrow-up-outline' },
  { name: 'Lateral Raises', icon: 'expand-outline' },
  { name: 'Tricep Pushdown', icon: 'arrow-down-outline' },
  { name: 'Squat', icon: 'body-outline' },
  { name: 'Leg Press', icon: 'play-outline' },
  { name: 'Deadlift', icon: 'flash-outline' },
  { name: 'Pull Ups', icon: 'infinite-outline' },
  { name: 'Barbell Row', icon: 'reorder-two-outline' }
];

export const SwapExerciseModal: React.FC<Props> = ({ visible, onClose, onSelectExercise }) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.content}>
              <View style={styles.indicator} />
              
              <View style={styles.header}>
                <Text style={styles.title}>Swap Exercise</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeIcon}>
                   <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <FlatList
                data={mockLibrary}
                keyExtractor={(item) => item.name}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.item} 
                    onPress={() => onSelectExercise(item.name)}
                    activeOpacity={0.6}
                  >
                    <View style={styles.itemLeft}>
                      <View style={styles.iconContainer}>
                        <Ionicons name={item.icon as any} size={20} color="#4d8eff" />
                      </View>
                      <Text style={styles.itemText}>{item.name}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#ccc" />
                  </TouchableOpacity>
                )}
              />
              
              <View style={styles.footerSpace} />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    justifyContent: 'flex-end' 
  },
  content: { 
    backgroundColor: '#fff', 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    paddingTop: 12,
    maxHeight: '80%',
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  indicator: {
    width: 40,
    height: 5,
    backgroundColor: '#eee',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  title: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: '#1a1a1a' 
  },
  closeIcon: {
    padding: 4,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  item: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14, 
    paddingHorizontal: 8,
    borderBottomWidth: 1, 
    borderBottomColor: '#f9f9f9',
    borderRadius: 12,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(77,142,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  itemText: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#333' 
  },
  footerSpace: {
    height: 40,
  }
});

