import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

// We'll use a simple placeholder "G" for the Google logo since we don't have SVGs set up yet.
export default function GoogleButton({ onPress, disabled }) {
  const pulseAnim = useRef(new Animated.Value(0.15)).current;

  // Pulse effect loops every ~2s
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.15,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <Animated.View style={[styles.haloContainer, { opacity: pulseAnim }]}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={onPress}
        disabled={disabled}
      >
        <Text style={styles.googleIcon}>G</Text>
        <Text style={[typography.buttonText, styles.label]}>Sign in with Google</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  haloContainer: {
    width: '100%',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
    backgroundColor: 'transparent',
    borderRadius: 32,
    marginVertical: 16,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 32,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 12,
  },
  label: {
    letterSpacing: 0.5,
  },
});
