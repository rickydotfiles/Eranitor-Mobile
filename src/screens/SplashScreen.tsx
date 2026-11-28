import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

/**
 * Brand splash shown while the session hydrates. Mirrors Telas/SplashScreen.png:
 * cream canvas with the ERANITOR wordmark centered.
 */
export function SplashScreen() {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 14,
        stiffness: 140,
        mass: 0.8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  return (
    <View style={styles.container}>
      <Animated.Text
        accessibilityRole="header"
        accessibilityLabel="ERANITOR"
        style={[styles.wordmark, { opacity, transform: [{ scale }] }]}
      >
        ERANITOR
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: fontFamily.bold,
    fontSize: 40,
    letterSpacing: 9,
    color: colors.primary,
  },
});
