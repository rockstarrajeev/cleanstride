import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, StatusBar
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { ChevronLeft } from 'lucide-react-native';
import { loadWalks } from '../lib/walkStorage';

/** Format ms to MM:SS */
const formatTime = (ms) => {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [walks, setWalks] = useState([]);

  // Reload walks every time this screen is focused
  useFocusEffect(
    useCallback(() => {
      loadWalks().then(setWalks);
    }, [])
  );

  const totalKm = walks.reduce((sum, w) => sum + (w.distanceKm || 0), 0);
  const totalSteps = walks.reduce((sum, w) => sum + (w.steps || 0), 0);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* Map thumbnail placeholder with gradient effect */}
      <View style={styles.mapThumb}>
        <View style={styles.mapThumbInner} />
      </View>

      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name || 'Walk'}</Text>
        <Text style={styles.cardSub}>{item.date}</Text>
        <Text style={styles.cardSub}>{(item.steps || 0).toLocaleString()} steps</Text>
      </View>

      <Text style={styles.cardDist}>{(item.distanceKm || 0).toFixed(1)} km</Text>
    </View>
  );

  const ListHeader = () => (
    <View style={styles.header}>
      <Text style={styles.pageTitle}>History</Text>
      {walks.length > 0 && (
        <View style={styles.aggregateRow}>
          <View>
            <Text style={styles.aggValue}>{totalKm.toFixed(1)} km</Text>
            <Text style={styles.aggLabel}>Total monthly distance</Text>
          </View>
          <View style={styles.aggRight}>
            <Text style={styles.aggValue}>{totalSteps.toLocaleString()}</Text>
            <Text style={styles.aggLabel}>Total steps</Text>
          </View>
        </View>
      )}
    </View>
  );

  const Empty = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>No walks yet.</Text>
      <Text style={styles.emptySubText}>Complete a walk to see it here!</Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <ChevronLeft color={colors.textPrimary} size={28} />
      </TouchableOpacity>

      <FlatList
        data={walks}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={Empty}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backBtn: { paddingHorizontal: 16, paddingVertical: 12 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },

  header: { marginBottom: 24 },
  pageTitle: {
    color: colors.primary, fontFamily: 'Inter-Bold',
    fontSize: 36, marginBottom: 16,
  },
  aggregateRow: { flexDirection: 'row', justifyContent: 'space-between' },
  aggRight: { alignItems: 'flex-end' },
  aggValue: { color: colors.primary, fontFamily: 'Inter-Bold', fontSize: 26 },
  aggLabel: { color: colors.textSecondary, fontSize: 13, fontFamily: 'Inter-Regular' },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16, padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  mapThumb: {
    width: 64, height: 64, borderRadius: 10,
    overflow: 'hidden', backgroundColor: '#1a2030',
    justifyContent: 'center', alignItems: 'center',
  },
  mapThumbInner: {
    width: 40, height: 30, borderRadius: 4,
    borderWidth: 2, borderColor: colors.accent, opacity: 0.7,
  },
  cardInfo: { flex: 1, marginLeft: 14 },
  cardTitle: { color: colors.textPrimary, fontFamily: 'Inter-SemiBold', fontSize: 15, marginBottom: 3 },
  cardSub: { color: colors.textSecondary, fontSize: 13, fontFamily: 'Inter-Regular' },
  cardDist: { color: colors.accent, fontFamily: 'Inter-Bold', fontSize: 20 },

  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: colors.textPrimary, fontFamily: 'Inter-SemiBold', fontSize: 18, marginBottom: 8 },
  emptySubText: { color: colors.textSecondary, fontSize: 14 },
});
