import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { formatClock, remainingPhaseMs, studyTotalMs, timerPhaseLabel } from '../lib/timer';
import type { RootStackParamList } from '../navigation/types';
import { useTimer } from '../stores/timer';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';
import { Icon } from './Icon';
import { AppText } from './ui/AppText';
import { Card } from './ui/Card';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface StudyTimerCardProps {
  /** Render a prompt card even when no session is running. */
  alwaysShow?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Compact view of the study timer. The clock is derived from timestamps, so it
 * stays correct across screens and while the app is in the background.
 */
export function StudyTimerCard({ alwaysShow = false, style }: StudyTimerCardProps) {
  const navigation = useNavigation<Nav>();
  const timer = useTimer((state) => state.timer);
  const pendingMinutes = useTimer((state) => state.pendingMinutes);
  const [now, setNow] = useState(() => Date.now());

  const active = timer.estado !== 'parado' || pendingMinutes !== null;

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  if (!active && !alwaysShow) return null;

  const displayMs =
    timer.modo === 'pomodoro' ? remainingPhaseMs(timer, now) : studyTotalMs(timer, now);
  const label = pendingMinutes !== null ? 'Confirmar tempo' : timerPhaseLabel(timer, now);

  return (
    <Card
      variant="dark"
      padding={spacing.lg}
      style={[styles.card, style]}
      onPress={() => navigation.navigate('Timer')}
      accessibilityLabel={
        pendingMinutes !== null
          ? 'Sessão finalizada. Confirmar o tempo estudado.'
          : `Cronômetro: ${label}, ${formatClock(displayMs)}. Abrir cronômetro.`
      }
    >
      <View style={styles.iconWrap}>
        <Icon name="timer" size={22} color={colors.onPrimary} strokeWidth={2} />
      </View>
      <View style={styles.text}>
        <AppText variant="labelMedium" color={colors.secondary}>
          {pendingMinutes !== null ? 'SESSÃO FINALIZADA' : label.toUpperCase()}
        </AppText>
        <AppText style={styles.clock} color={colors.onPrimary}>
          {pendingMinutes !== null ? `${pendingMinutes} min` : formatClock(displayMs)}
        </AppText>
      </View>
      <View style={styles.action}>
        <AppText variant="labelLarge" color={colors.onPrimary}>
          {pendingMinutes !== null ? 'Revisar' : active ? 'Abrir' : 'Iniciar'}
        </AppText>
        <Icon name="chevronRight" size={16} color={colors.onPrimary} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 1,
  },
  clock: {
    fontFamily: fontFamily.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});
