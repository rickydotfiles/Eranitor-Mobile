import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { TarefaResponse } from '../api/types';
import { relativeDue } from '../lib/dates';
import { prioritySignals } from '../lib/priority';
import { colors, radius, spacing } from '../theme/tokens';
import { Icon } from './Icon';
import { AppText } from './ui/AppText';
import { Badge } from './ui/Badge';

interface TaskCardProps {
  task: TarefaResponse;
  subjectName?: string | null;
  difficulty?: number;
  progress?: number;
  onPress?: () => void;
  onToggle?: () => void;
  showSignals?: boolean;
}

export function TaskCard({
  task,
  subjectName,
  difficulty = 1,
  progress = 0,
  onPress,
  onToggle,
  showSignals = true,
}: TaskCardProps) {
  const due = relativeDue(task.dataVencimento);
  const signals =
    showSignals && !task.concluida ? prioritySignals(task, difficulty, progress) : [];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.titulo}${subjectName ? `, ${subjectName}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.colorBar, { backgroundColor: task.cor || colors.secondary }]} />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.concluida }}
        accessibilityLabel={task.concluida ? 'Reabrir tarefa' : 'Concluir tarefa'}
        onPress={onToggle}
        hitSlop={8}
        style={[styles.checkbox, task.concluida && styles.checkboxDone]}
      >
        {task.concluida ? <Icon name="check" size={14} color={colors.onPrimary} strokeWidth={2.4} /> : null}
      </Pressable>

      <View style={styles.content}>
        <AppText
          variant="titleSmall"
          numberOfLines={2}
          style={task.concluida ? styles.doneText : undefined}
        >
          {task.titulo}
        </AppText>
        {task.descricao && task.descricao !== task.titulo ? (
          <AppText variant="bodySmall" color={colors.textMuted} numberOfLines={1}>
            {task.descricao}
          </AppText>
        ) : null}
        <AppText variant="bodySmall" color={colors.textMuted} numberOfLines={1}>
          {subjectName ?? 'Sem matéria'} · {due.label}
        </AppText>
        {signals.length > 0 ? (
          <View style={styles.signals}>
            {signals.map((signal) => (
              <Badge key={signal.label} label={signal.label} tone={signal.tone} />
            ))}
          </View>
        ) : null}
        {task.concluida ? (
          <View style={styles.signals}>
            <Badge label="Concluída" tone="success" icon="check" />
          </View>
        ) : null}
      </View>

      <Icon name="chevronRight" size={16} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.outlineVariant,
    borderRadius: radius.lg,
    paddingRight: spacing.md,
    overflow: 'hidden',
  },
  colorBar: {
    width: 6,
    alignSelf: 'stretch',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 1.6,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    gap: 3,
    paddingVertical: spacing.md,
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  signals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
});
