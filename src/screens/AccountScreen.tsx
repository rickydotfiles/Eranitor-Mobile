import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Icon, type IconName } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Divider } from '../components/layout/Divider';
import { useMe, useMaterias, useTarefas, useTempo } from '../hooks/queries';
import { formatNumber } from '../lib/numbers';
import { cancelDailyReminder, scheduleDailyReminder } from '../lib/notifications';
import type { RootStackParamList } from '../navigation/types';
import { usePreferences } from '../stores/preferences';
import { useSession } from '../stores/session';
import { colors, radius, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function AccountScreen() {
  const navigation = useNavigation<Nav>();
  const me = useMe();
  const materias = useMaterias();
  const tarefas = useTarefas();
  const tempo = useTempo();
  const sessionUser = useSession((state) => state.usuario);
  const signOut = useSession((state) => state.signOut);
  const user = me.data ?? sessionUser;

  const now = new Date();
  const activeSubjects = (materias.data ?? []).filter((subject) => subject.ativa).length;
  const allTasks = tarefas.data ?? [];
  const doneTasks = allTasks.filter((task) => task.concluida).length;
  const monthMinutes = (tempo.data ?? [])
    .filter((row) => row.mes === now.getMonth() + 1 && row.ano === now.getFullYear())
    .reduce((total, row) => total + row.minutosAtividade + row.minutosVideo + row.minutosApostila, 0);

  const notificationsEnabled = usePreferences((state) => state.notificationsEnabled);
  const setNotificationsEnabled = usePreferences((state) => state.setNotificationsEnabled);
  const [notificationBusy, setNotificationBusy] = useState(false);

  const toggleNotifications = async (value: boolean) => {
    setNotificationBusy(true);
    try {
      if (value) {
        const granted = await scheduleDailyReminder();
        if (granted) {
          setNotificationsEnabled(true);
          Alert.alert(
            'Lembrete diário ativado',
            'Você receberá um lembrete local às 19h. Ele não é um push em tempo real de tarefas criadas em outro dispositivo.',
          );
        } else {
          setNotificationsEnabled(false);
          Alert.alert(
            'Permissão necessária',
            'Autorize as notificações do ERANITOR nas configurações do Android para ativar o lembrete.',
          );
        }
      } else {
        await cancelDailyReminder();
        setNotificationsEnabled(false);
      }
    } catch {
      setNotificationsEnabled(false);
      Alert.alert(
        'Não foi possível ativar',
        'As notificações não estão disponíveis neste ambiente. Tente em um build instalado no Android.',
      );
    } finally {
      setNotificationBusy(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Sair da conta', 'Deseja encerrar a sessão neste dispositivo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <Screen
      header={<AppHeader onMenu={() => navigation.navigate('Menu')} />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.avatar}>
        <Icon name="user" size={80} color={colors.onPrimary} strokeWidth={1.4} />
      </View>

      <View style={styles.identity}>
        <AppText variant="headlineSmall" align="center">
          {user?.nome ?? 'Estudante'}
        </AppText>
        <AppText variant="titleMedium" color={colors.primary} align="center">
          {user?.serie || 'Série não informada'}
        </AppText>
        <AppText variant="bodyLarge" align="center" style={styles.institution}>
          {user?.instituicao || 'Instituição não informada'}
        </AppText>
        <AppText variant="bodySmall" color={colors.textMuted} align="center">
          {user?.email}
        </AppText>
      </View>

      <Button
        title="Editar Informações"
        size="lg"
        onPress={() => navigation.navigate('EditProfile')}
        style={styles.editButton}
      />

      <View style={styles.statsRow}>
        <Card variant="cream" padding={spacing.md} style={styles.stat}>
          <AppText variant="titleLarge" numberOfLines={1}>
            {activeSubjects}
          </AppText>
          <AppText variant="labelSmall" color={colors.textMuted}>
            matérias ativas
          </AppText>
        </Card>
        <Card variant="cream" padding={spacing.md} style={styles.stat}>
          <AppText variant="titleLarge" numberOfLines={1}>
            {doneTasks}/{allTasks.length}
          </AppText>
          <AppText variant="labelSmall" color={colors.textMuted}>
            tarefas concluídas
          </AppText>
        </Card>
        <Card variant="dark" padding={spacing.md} style={styles.stat}>
          <AppText variant="titleLarge" color={colors.onPrimary} numberOfLines={1}>
            {formatNumber(monthMinutes / 60, monthMinutes % 60 === 0 ? 0 : 1)} h
          </AppText>
          <AppText variant="labelSmall" color={colors.secondary}>
            estudados no mês
          </AppText>
        </Card>
      </View>

      <Card variant="cream" padding={0} style={styles.settings}>
        <SettingsRow
          icon="target"
          label="Meta semanal"
          hint="Definida neste dispositivo"
          onPress={() => navigation.navigate('WeeklyGoal')}
        />
        <Divider style={styles.divider} />
        <SettingsRow
          icon="key"
          label="Alterar senha"
          onPress={() => navigation.navigate('ChangePassword')}
        />
        <Divider style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <Icon name="bell" size={18} color={colors.primary} />
          </View>
          <View style={styles.rowText}>
            <AppText variant="titleSmall">Lembrete diário</AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              Notificação local às 19h
            </AppText>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            disabled={notificationBusy}
            trackColor={{ false: colors.outlineVariant, true: colors.secondary }}
            thumbColor={notificationsEnabled ? colors.primary : colors.surface}
            accessibilityLabel="Ativar lembrete diário"
          />
        </View>
        <Divider style={styles.divider} />
        <Pressable
          accessibilityRole="button"
          onPress={confirmLogout}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
        >
          <View style={[styles.rowIcon, styles.logoutIcon]}>
            <Icon name="logout" size={18} color={colors.error} />
          </View>
          <View style={styles.rowText}>
            <AppText variant="titleSmall" color={colors.error}>
              Sair da conta
            </AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              Os dados permanecem no servidor
            </AppText>
          </View>
          <Icon name="chevronRight" size={16} color={colors.error} />
        </Pressable>
      </Card>

      <AppText variant="bodySmall" color={colors.textMuted} align="center" style={styles.footerNote}>
        Conta criada em {user?.criadoEm ? formatCreatedAt(user.criadoEm) : '—'}
      </AppText>
    </Screen>
  );
}

function SettingsRow({
  icon,
  label,
  hint,
  onPress,
}: {
  icon: IconName;
  label: string;
  hint?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.rowIcon}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.rowText}>
        <AppText variant="titleSmall">{label}</AppText>
        {hint ? (
          <AppText variant="bodySmall" color={colors.textMuted}>
            {hint}
          </AppText>
        ) : null}
      </View>
      <Icon name="chevronRight" size={16} color={colors.primary} />
    </Pressable>
  );
}

function formatCreatedAt(value: string): string {
  const [date] = value.split('T');
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  avatar: {
    width: 144,
    height: 144,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  identity: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  institution: {
    maxWidth: 280,
  },
  editButton: {
    alignSelf: 'center',
    minWidth: 210,
    marginTop: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stat: {
    flex: 1,
    gap: 2,
    alignItems: 'center',
  },
  settings: {
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 64,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutIcon: {
    backgroundColor: colors.errorContainer,
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  divider: {
    marginVertical: 0,
    marginHorizontal: spacing.lg,
  },
  footerNote: {
    marginTop: spacing.lg,
  },
});
