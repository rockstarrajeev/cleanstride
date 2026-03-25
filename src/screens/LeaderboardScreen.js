import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, StatusBar
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { ChevronLeft } from 'lucide-react-native';

const mockData = [
  { id: '1', name: 'Alex Chen',   initials: 'A', steps: 12450, distance: '5.8 mi' },
  { id: '2', name: 'Bella Davis', initials: 'B', steps: 10200, distance: '4.5 mi' },
  { id: '3', name: 'Chris Kim',   initials: 'C', steps: 9800,  distance: '4.3 mi' },
  { id: '4', name: 'David Lee',   initials: 'D', steps: 8100,  distance: '3.6 mi' },
  { id: '5', name: 'Eva Patel',   initials: 'E', steps: 7500,  distance: '3.3 mi' },
];

export default function LeaderboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{item.initials}</Text>
      </View>
      <Text style={styles.name}>{item.name}</Text>
      <View style={styles.statsBox}>
        <Text style={styles.steps}>{item.steps.toLocaleString()} Steps</Text>
        <Text style={styles.distance}>| {item.distance}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.appBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft color={colors.textPrimary} size={24} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Group Leaderboard</Text>
        <View style={{ width: 70 }} />
      </View>

      <FlatList
        data={mockData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={() => (
          <Text style={styles.sectionTitle}>Today's Progress</Text>
        )}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  appBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', width: 70 },
  backText: { color: colors.textPrimary, fontSize: 16, marginLeft: 4, fontFamily: 'Inter-Regular' },
  appBarTitle: { color: colors.primary, fontFamily: 'Inter-SemiBold', fontSize: 17 },

  list: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionTitle: {
    color: colors.primary, fontFamily: 'Inter-Bold',
    fontSize: 22, marginBottom: 20,
  },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: 16,
    padding: 16, marginBottom: 14,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    borderWidth: 2, borderColor: colors.accent,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  initial: { color: colors.textPrimary, fontFamily: 'Inter-Bold', fontSize: 22 },
  name: { flex: 1, color: colors.textPrimary, fontFamily: 'Inter-SemiBold', fontSize: 16 },
  statsBox: { alignItems: 'flex-end' },
  steps: { color: colors.accent, fontFamily: 'Inter-Bold', fontSize: 18 },
  distance: { color: colors.textSecondary, fontSize: 13, fontFamily: 'Inter-Regular', marginTop: 2 },
});
