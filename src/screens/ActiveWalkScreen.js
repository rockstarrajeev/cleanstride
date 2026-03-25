import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, StatusBar, Platform, Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Pedometer, Accelerometer } from 'expo-sensors';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { Pause, Play, Square, Crosshair } from 'lucide-react-native';
import { saveWalk } from '../lib/walkStorage';

const { height } = Dimensions.get('window');
const STATUSBAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight || 32) : 0;

import { mapDarkStyle } from '../theme/mapStyle';

/** Default region centred on India (shown before GPS locks) */
// Zoomed in region (roughly city level)
const DEFAULT_REGION = { latitude: 20.5937, longitude: 78.9629, latitudeDelta: 0.05, longitudeDelta: 0.05 };

/** Format milliseconds to HH:MM or MM:SS */
const formatElapsed = (ms) => {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export default function ActiveWalkScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  // Subs
  const locationSubRef = useRef(null);
  const sensorSubRef = useRef(null);
  const accelLastMagnitude = useRef(0);
  const accelStepCooldown = useRef(0);

  const [location, setLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [steps, setSteps] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsed, setElapsed] = useState(0); // ms
  const [pedometerStatus, setPedometerStatus] = useState('Checking...');

  // ─── Timer ────────────────────────────────────────────────────────────────
  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      if (!isPaused) setElapsed(Date.now() - startTimeRef.current);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [isPaused]);

  // ─── Sensors ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let locationSub;
    let stepSub;

    (async () => {
      if (Platform.OS === 'web') {
        const mockC = { latitude: 20.5937, longitude: 78.9629 };
        setLocation(mockC);
        setRouteCoordinates([mockC, { latitude: 20.5940, longitude: 78.9635 }]);
        return;
      }

      const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
      console.log('Location permission:', locStatus);
      if (locStatus !== 'granted') {
        Alert.alert('Permission required', 'Location access is needed to track your walk.');
        return;
      }

      // Immediately set a last-known position so map renders fast
      try {
        const last = await Location.getLastKnownPositionAsync();
        if (last) {
          const c = { latitude: last.coords.latitude, longitude: last.coords.longitude };
          setLocation(c);
          mapRef.current?.animateToRegion({ ...c, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 600);
        }
      } catch (_) {}

      // Continuous high-accuracy tracking
      locationSubRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 3 },
        (loc) => {
          if (!isPaused) {
            const c = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
            setLocation(c);
            setRouteCoordinates((prev) => {
              // Calculate real distance increment from last coord
              if (prev.length > 0) {
                const last = prev[prev.length - 1];
                const R = 6371;
                const dLat = ((c.latitude - last.latitude) * Math.PI) / 180;
                const dLon = ((c.longitude - last.longitude) * Math.PI) / 180;
                const a = Math.sin(dLat / 2) ** 2 +
                  Math.cos((last.latitude * Math.PI) / 180) *
                  Math.cos((c.latitude * Math.PI) / 180) *
                  Math.sin(dLon / 2) ** 2;
                const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                setDistanceKm((d) => d + dist);
              }
              return [...prev, c];
            });
          }
        }
      );

      // Pedometer (best-effort, non-blocking)
      initPedometer();
    })();

    return () => {
      locationSubRef.current?.remove();
      sensorSubRef.current?.remove();
    };
  }, []);

  const initPedometer = async () => {
    try {
      if (Platform.OS === 'web') {
        setPedometerStatus('Web Simulated');
        return;
      }
      // First, check Pedometer
      const isAvailable = await Pedometer.isAvailableAsync();
      console.log('Pedometer available:', isAvailable);
      
      if (isAvailable) {
        const ps = await Pedometer.requestPermissionsAsync();
        console.log('Pedometer permission:', ps.status);
        setPedometerStatus(ps.status);
        
        if (ps.status === 'granted') {
          sensorSubRef.current = Pedometer.watchStepCount((r) => {
            if (!isPaused) setSteps(r.steps);
          });
          return;
        }
      } else {
        setPedometerStatus('No Pedometer');
      }

      // FALLBACK: Accelerometer (doesn't need Activity Recognition permission)
      console.log('Using Accelerometer Fallback...');
      setPedometerStatus('Auto-detect (Fallback)');
      Accelerometer.setUpdateInterval(100);
      sensorSubRef.current = Accelerometer.addListener((data) => {
        if (isPaused) return;
        const { x, y, z } = data;
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        
        // Simple peak detection: if magnitude > 1.4g and not in cooldown
        if (magnitude > 1.4 && accelStepCooldown.current === 0) {
          setSteps(s => s + 1);
          accelStepCooldown.current = 5; // 500ms cooldown (5 * 100ms)
        }
        if (accelStepCooldown.current > 0) {
          accelStepCooldown.current -= 1;
        }
      });

    } catch (e) {
      console.log('Sensor error:', e);
      setPedometerStatus('Error');
    }
  };

  // ─── Recenter map ─────────────────────────────────────────────────────────
  const handleRecenter = () => {
    if (location) {
      mapRef.current?.animateToRegion(
        { ...location, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 600
      );
    }
  };

  // ─── Calculate pace ───────────────────────────────────────────────────────
  const getPace = () => {
    if (distanceKm < 0.01) return "--'--\"";
    const mins = elapsed / 60000 / distanceKm;
    const m = Math.floor(mins);
    const s = Math.floor((mins - m) * 60).toString().padStart(2, '0');
    return `${m}'${s}"`;
  };

  // ─── Stop walk ────────────────────────────────────────────────────────────
  const handleStop = async () => {
    clearInterval(timerRef.current);
    const walkData = {
      id: Date.now().toString(),
      name: 'Walk',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      steps,
      distanceKm: parseFloat(distanceKm.toFixed(2)),
      timeMs: elapsed,
      routeCoordinates,
    };
    await saveWalk(walkData);
    navigation.replace('WalkSummary', walkData);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ── Map ── */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFillObject}
          provider={PROVIDER_GOOGLE}
          customMapStyle={mapDarkStyle}
          initialRegion={DEFAULT_REGION}
          showsUserLocation={false}
          showsMyLocationButton={false}
          showsCompass={false}
          pitchEnabled={false}
        >
          {location && (
            <Marker coordinate={location} anchor={{ x: 0.5, y: 0.5 }}>
              <View style={{
                width: 20, height: 20, borderRadius: 10,
                backgroundColor: colors.primary, borderWidth: 3,
                borderColor: 'rgba(255,255,255,0.8)'
              }} />
            </Marker>
          )}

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

        {/* Debug Overlay (Temporary) */}
        <View style={styles.debugOverlay}>
          <Text style={styles.debugText}>GPS: {location ? 'Fixed' : 'Searching...'}</Text>
          <Text style={styles.debugText}>Sensor: {pedometerStatus}</Text>
          <Text style={styles.debugText}>Motion: {steps > 0 ? 'Detected' : 'None'}</Text>
          <TouchableOpacity onPress={initPedometer} style={styles.debugBtn}>
            <Text style={styles.debugBtnText}>Retry Perms</Text>
          </TouchableOpacity>
        </View>

        {/* Status bar spacer overlay */}
        <View style={[styles.statusBarShield, { height: insets.top }]} />

        {/* App bar */}
        <View style={[styles.appBar, { top: insets.top + 8 }]}>
          <View style={styles.timerBadge}>
            <Text style={styles.timerText}>{formatElapsed(elapsed)}</Text>
          </View>
          <View style={styles.liveBadge}>
            <Text style={styles.liveText}>👥 Live</Text>
          </View>
        </View>

        {/* Recenter button */}
        <TouchableOpacity style={styles.recenterBtn} onPress={handleRecenter} activeOpacity={0.8}>
          <Crosshair size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Stats Bottom Sheet ── */}
      <View style={styles.bottomSheet}>
        <View style={styles.pill} />

        <Text style={styles.stepsLabel}>Total Steps</Text>
        <Text style={styles.stepsValue}>{steps.toLocaleString()}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>{distanceKm.toFixed(2)}</Text>
            <Text style={styles.statUnit}>km</Text>
          </View>
          <View style={[styles.statItem, styles.statBorder]}>
            <Text style={styles.statLabel}>Pace</Text>
            <Text style={styles.statValue}>{getPace()}</Text>
            <Text style={styles.statUnit}>min/km</Text>
          </View>
        </View>

        <View style={styles.fabRow}>
          <TouchableOpacity
            style={[styles.fab, isPaused && styles.fabPaused]}
            onPress={() => setIsPaused(!isPaused)}
            activeOpacity={0.85}
          >
            {isPaused
              ? <Play fill={colors.background} color={colors.background} size={28} />
              : <Pause fill={colors.background} color={colors.background} size={28} />}
          </TouchableOpacity>

          <TouchableOpacity style={styles.stopFab} onPress={handleStop} activeOpacity={0.85}>
            <Square fill={colors.background} color={colors.background} size={28} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // Map
  mapContainer: { height: height * 0.58, width: '100%' },
  statusBarShield: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: STATUSBAR_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  appBar: {
    position: 'absolute', width: '100%',
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 16, zIndex: 10,
  },
  timerBadge: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  timerText: { color: '#FFF', fontFamily: 'Inter-SemiBold', fontSize: 16 },
  liveBadge: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  liveText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  recenterBtn: {
    position: 'absolute', bottom: 16, right: 16,
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: colors.surface,
    justifyContent: 'center', alignItems: 'center',
    elevation: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },

  // Bottom Sheet
  bottomSheet: {
    flex: 1, backgroundColor: colors.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 28, alignItems: 'center',
    marginTop: -24, elevation: 24,
  },
  pill: {
    width: 40, height: 4,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 2, marginTop: 14,
  },
  stepsLabel: {
    color: colors.textSecondary,
    fontFamily: 'Inter-Regular', fontSize: 14,
    marginTop: 18, letterSpacing: 1, textTransform: 'uppercase',
  },
  stepsValue: {
    color: colors.accent,
    fontFamily: 'Inter-Bold', fontSize: 58,
    lineHeight: 66,
  },
  statsRow: {
    flexDirection: 'row', width: '100%',
    marginTop: 8, marginBottom: 8,
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  statBorder: {
    borderLeftWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  statLabel: { color: colors.textSecondary, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase' },
  statValue: { color: colors.accent, fontFamily: 'Inter-Bold', fontSize: 30 },
  statUnit: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },

  // FABs
  fabRow: {
    flexDirection: 'row', gap: 16,
    position: 'absolute', bottom: 36, right: 28,
  },
  fab: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
    elevation: 6, shadowColor: colors.primary, shadowOpacity: 0.4,
  },
  fabPaused: { backgroundColor: colors.accent },
  stopFab: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#FF4444',
    justifyContent: 'center', alignItems: 'center',
    elevation: 6,
  },

  debugOverlay: {
    position: 'absolute', top: 100, left: 16,
    backgroundColor: 'rgba(0,0,0,0.75)', padding: 12, borderRadius: 12,
  },
  debugText: { color: colors.primary, fontSize: 10, fontWeight: 'bold', marginBottom: 2 },
  debugBtn: { marginTop: 6, backgroundColor: colors.accent, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6 },
  debugBtnText: { color: colors.background, fontSize: 9, fontWeight: 'bold' },
});
