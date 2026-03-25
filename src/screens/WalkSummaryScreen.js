import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { mapDarkStyle } from '../theme/mapStyle';
import { colors } from '../theme/colors';
import { CheckCircle2 } from 'lucide-react-native';

/** Format ms → MM:SS */
const formatTime = (ms) => {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export default function WalkSummaryScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const {
    steps = 0,
    distanceKm = 0,
    timeMs = 0,
    routeCoordinates = [],
  } = route?.params || {};

  const getAvgPace = () => {
    if (distanceKm < 0.01) return '--:--';
    const mins = timeMs / 60000 / distanceKm;
    const m = Math.floor(mins);
    const s = Math.floor((mins - m) * 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getInitialRegion = () => {
    if (routeCoordinates.length > 0) {
      const lat = routeCoordinates.reduce((s, c) => s + c.latitude, 0) / routeCoordinates.length;
      const lng = routeCoordinates.reduce((s, c) => s + c.longitude, 0) / routeCoordinates.length;
      return { latitude: lat, longitude: lng, latitudeDelta: 0.01, longitudeDelta: 0.01 };
    }
    return { latitude: 20.5937, longitude: 78.9629, latitudeDelta: 0.05, longitudeDelta: 0.05 };
  };

  const initialRegion = getInitialRegion();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Walk Summary</Text>
          <CheckCircle2 color={colors.accent} size={48} strokeWidth={2.5} />
        </View>

        {/* Map Preview */}
        <View style={styles.mapCard}>
          <MapView
            style={StyleSheet.absoluteFillObject}
            provider={PROVIDER_GOOGLE}
            customMapStyle={mapDarkStyle}
            initialRegion={initialRegion}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
          >
            {routeCoordinates.length > 0 && (
              <Polyline
                coordinates={routeCoordinates}
                strokeColor={colors.primary}
                strokeWidth={5}
                lineJoin="round"
                lineCap="round"
              />
            )}
          </MapView>
          {!routeCoordinates.length && (
            <View style={styles.mapPlaceholder}>
              <Text style={styles.mapPlaceholderText}>Route map unavailable</Text>
            </View>
          )}
        </View>

        {/* Stats 2x2 Grid */}
        <View style={styles.grid}>
          <View style={[styles.cell, styles.cellRight, styles.cellBottom]}>
            <Text style={styles.cellLabel}>Total Time</Text>
            <Text style={styles.cellValue}>{formatTime(timeMs)}</Text>
          </View>
          <View style={[styles.cell, styles.cellBottom]}>
            <Text style={styles.cellLabel}>Distance</Text>
            <Text style={styles.cellValue}>{distanceKm.toFixed(1)}<Text style={styles.cellUnit}> km</Text></Text>
          </View>
          <View style={[styles.cell, styles.cellRight]}>
            <Text style={styles.cellLabel}>Steps</Text>
            <Text style={styles.cellValue}>{steps.toLocaleString()}</Text>
          </View>
          <View style={styles.cell}>
            <Text style={styles.cellLabel}>Average Pace</Text>
            <Text style={styles.cellValue}>{getAvgPace()}<Text style={styles.cellUnit}> /km</Text></Text>
          </View>
        </View>

        {/* Sync badge */}
        <View style={styles.syncRow}>
          <CheckCircle2 color={colors.primary} size={20} />
          <Text style={styles.syncText}>Data saved successfully</Text>
        </View>

        {/* Done */}
        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.navigate('Home')} activeOpacity={0.85}>
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 24, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 28, gap: 12 },
  title: {
    color: colors.primary,
    fontFamily: 'Inter-Bold', fontSize: 26,
    letterSpacing: 0.5,
  },
  mapCard: {
    width: '100%', height: 220, borderRadius: 16,
    overflow: 'hidden', backgroundColor: '#1a1f2e', marginBottom: 28,
  },
  mapPlaceholder: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1f2e' },
  mapPlaceholderText: { color: colors.textSecondary, fontSize: 13 },
  grid: {
    width: '100%', flexDirection: 'row', flexWrap: 'wrap',
    backgroundColor: colors.surface, borderRadius: 20,
    overflow: 'hidden', marginBottom: 32,
  },
  cell: { width: '50%', paddingVertical: 24, paddingHorizontal: 16, alignItems: 'center' },
  cellRight: { borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  cellBottom: { borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  cellLabel: { color: colors.textSecondary, fontSize: 13, marginBottom: 6, fontFamily: 'Inter-Regular' },
  cellValue: { color: colors.accent, fontFamily: 'Inter-Bold', fontSize: 36, lineHeight: 42 },
  cellUnit: { fontSize: 18, color: colors.accent },
  syncRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 36 },
  syncText: { color: colors.primary, fontSize: 14, marginLeft: 8, fontFamily: 'Inter-Regular' },
  doneBtn: {
    width: '100%', backgroundColor: colors.primary,
    paddingVertical: 18, borderRadius: 32, alignItems: 'center',
    marginBottom: 40,
  },
  doneBtnText: { color: colors.background, fontFamily: 'Inter-Bold', fontSize: 18 },
});
