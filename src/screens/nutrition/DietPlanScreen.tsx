import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../constants/colors';

export const DietPlanScreen = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Manage Diet Plan</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Daily Calorie Goal</Text>
            <TextInput style={styles.input} value="2500" keyboardType="numeric" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Protein Goal (g)</Text>
            <TextInput style={styles.input} value="200" keyboardType="numeric" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Carbs Goal (g)</Text>
            <TextInput style={styles.input} value="250" keyboardType="numeric" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Fat Goal (g)</Text>
            <TextInput style={styles.input} value="70" keyboardType="numeric" />
          </View>

          <Text style={styles.sectionTitle}>WEEKLY TEMPLATE</Text>
          <View style={styles.templateRow}>
            <Text style={styles.templateDay}>Monday</Text>
            <Text style={styles.templateValue}>→ Mediterranean Plan</Text>
          </View>
          <View style={styles.templateRow}>
            <Text style={styles.templateDay}>Tuesday</Text>
            <Text style={styles.templateValue}>→ High Protein Plan</Text>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={() => navigation.goBack()}>
            <Text style={styles.saveText}>SAVE PLAN</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: 16,
  },
  input: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
    minWidth: 60,
    textAlign: 'right',
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 24,
    marginBottom: 12,
  },
  templateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  templateDay: {
    color: Colors.textPrimary,
    fontSize: 16,
  },
  templateValue: {
    color: Colors.textSecondary,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 32,
  },
  saveText: {
    color: Colors.onPrimary || '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
