import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const ITEMS: { label: string; icon: IconName; route: keyof RootStackParamList }[] = [
  { label: 'AGENDA', icon: 'calendar', route: 'Agenda' },
  { label: 'DESEMPENHO', icon: 'star', route: 'Performance' },
  { label: 'TAREFAS', icon: 'task', route: 'Tasks' },
  { label: 'TEMPO DE ESTUDO', icon: 'timer', route: 'StudyTime' },
  { label: 'CRONÔMETRO', icon: 'clock', route: 'Timer' },
  { label: 'PORCENTAGEM', icon: 'chart', route: 'Percentage' },
  { label: 'MATÉRIA', icon: 'heart', route: 'Subjects' },
  { label: 'CONTA', icon: 'user', route: 'Account' },
];

export function MenuScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <Screen
      header={<AppHeader onMenu={() => navigation.navigate('Home')} menuLabel="Voltar ao início" />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.list}>
        {ITEMS.map((item) => (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => navigation.navigate(item.route as never)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <Icon name={item.icon} size={24} color={colors.primary} />
            <View style={styles.pill}>
              <AppText style={styles.pillText} color={colors.onPrimary} numberOfLines={1}>
                {item.label}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
  },
  list: {
    alignItems: 'center',
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  item: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  pill: {
    minWidth: 150,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  pillText: {
    fontFamily: fontFamily.bold,
    fontSize: 13,
    letterSpacing: 0.6,
  },
});
