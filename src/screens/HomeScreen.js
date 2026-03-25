import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar, Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Footprints, Play, Clock, Trophy } from 'lucide-react-native';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day! 👋</Text>
          <Text style={styles.subtitle}>Ready for a walk?</Text>
        </View>
        <View style={styles.logoMark}>
          <Footprints size={28} color={colors.primary} />
        </View>
      </View>

      {/* Hero Start Button */}
      <TouchableOpacity
        style={styles.startCard}
        onPress={() => navigation.navigate('ActiveWalk')}
        activeOpacity={0.88}
      >
        <View style={styles.startIconWrap}>
          <Play fill={colors.background} color={colors.background} size={32} />
        </View>
        <Text style={styles.startTitle}>Start Walk</Text>
        <Text style={styles.startSub}>Tap to begin tracking your route</Text>
      </TouchableOpacity>

      {/* Secondary Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('History')}
          activeOpacity={0.85}
        >
          <Clock size={28} color={colors.accent} />
          <Text style={styles.actionLabel}>History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Leaderboard')}
          activeOpacity={0.85}
        >
          <Trophy size={28} color={colors.accent} />
          <Text style={styles.actionLabel}>Leaderboard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: colors.background, paddingHorizontal: 24,
  },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 24, marginBottom: 40,
  },
  greeting: { color: colors.textPrimary, fontFamily: 'Inter-Bold', fontSize: 22 },
  subtitle: { color: colors.textSecondary, fontFamily: 'Inter-Regular', fontSize: 14, marginTop: 4 },
  logoMark: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: `${colors.primary}33`,
  },

  startCard: {
    backgroundColor: colors.surface,
    borderRadius: 24, padding: 32,
    alignItems: 'center', marginBottom: 24,
    borderWidth: 1, borderColor: `${colors.primary}22`,
    shadowColor: colors.primary, shadowOpacity: 0.12,
    shadowRadius: 20, elevation: 6,
  },
  startIconWrap: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
    shadowColor: colors.primary, shadowOpacity: 0.45, shadowRadius: 16, elevation: 10,
  },
  startTitle: {
    color: colors.primary, fontFamily: 'Inter-Bold', fontSize: 26, marginBottom: 8,
  },
  startSub: { color: colors.textSecondary, fontSize: 14, fontFamily: 'Inter-Regular' },

  actionsRow: { flexDirection: 'row', gap: 16 },
  actionCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 20,
    paddingVertical: 28, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', gap: 10,
  },
  actionLabel: { color: colors.textPrimary, fontFamily: 'Inter-SemiBold', fontSize: 15 },
});
