import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { addMonths } from 'date-fns';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { AGENDA_TYPES, type AgendaEvent, type AgendaType, type TarefaResponse } from '../api/types';
import { Calendar } from '../components/Calendar';
import { DateField } from '../components/DateField';
import { Icon } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppModal } from '../components/ui/AppModal';
import { AppText } from '../components/ui/AppText';
import { Badge, type BadgeTone } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { IconButton } from '../components/ui/IconButton';
import { TextField } from '../components/ui/TextField';
import {
  useCompleteTarefaMutation,
  useCreateAgendaMutation,
  useDeleteAgendaMutation,
  useReopenTarefaMutation,
  useUpdateAgendaMutation,
} from '../hooks/mutations';
import { useAgenda, useMaterias, useTarefas } from '../hooks/queries';
import {
  addDaysISO,
  formatDate,
  formatLongDate,
  formatWeekday,
  monthName,
  parseLocalDate,
  todayISO,
} from '../lib/dates';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const TYPE_TONE: Record<string, BadgeTone> = {
  Prova: 'danger',
  Atividade: 'info',
  Apresentação: 'purple',
  Trabalho: 'warning',
};

/**
 * A agenda do site mostra prazos de tarefas junto com os compromissos. A API
 * guarda as duas entidades separadas, então o app as une só para exibição.
 */
interface AgendaItem {
  uid: string;
  data: string;
  titulo: string;
  tipo: string;
  fonte: 'agenda' | 'tarefa';
  evento?: AgendaEvent;
  tarefa?: TarefaResponse;
  cor?: string;
  concluida?: boolean;
}

function currentWeek(): { start: string; end: string } {
  const today = parseLocalDate(todayISO());
  const start = addDaysISO(todayISO(), -today.getDay());
  return { start, end: addDaysISO(start, 6) };
}

export function AgendaScreen() {
  const navigation = useNavigation<Nav>();
  const week = useMemo(currentWeek, []);
  const today = parseLocalDate(todayISO());

  const [cursor, setCursor] = useState({ mes: today.getMonth() + 1, ano: today.getFullYear() });
  const [committed, setCommitted] = useState(week);
  const [draft, setDraft] = useState<{ start: string | null; end: string | null }>({
    start: week.start,
    end: week.end,
  });

  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<AgendaEvent | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState(todayISO());
  const [formType, setFormType] = useState<AgendaType>('Prova');
  const [formError, setFormError] = useState<string | null>(null);

  const agenda = useAgenda();
  const tarefas = useTarefas();
  const materias = useMaterias();
  const createEvent = useCreateAgendaMutation();
  const updateEvent = useUpdateAgendaMutation();
  const deleteEvent = useDeleteAgendaMutation();
  const completeTask = useCompleteTarefaMutation();
  const reopenTask = useReopenTarefaMutation();

  const subjectMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const subject of materias.data ?? []) map.set(subject.idMateria, subject.nome);
    return map;
  }, [materias.data]);

  const next = addMonths(new Date(cursor.ano, cursor.mes - 1, 1), 1);

  const items = useMemo<AgendaItem[]>(() => {
    const fromAgenda: AgendaItem[] = (agenda.data ?? []).map((event) => ({
      uid: `agenda:${event.id}`,
      data: event.data,
      titulo: event.titulo,
      tipo: event.tipo,
      fonte: 'agenda',
      evento: event,
    }));
    const fromTasks: AgendaItem[] = (tarefas.data ?? [])
      .filter((task) => Boolean(task.dataVencimento))
      .map((task) => ({
        uid: `tarefa:${task.idTarefa}`,
        data: task.dataVencimento,
        titulo: task.titulo,
        tipo: 'Atividade',
        fonte: 'tarefa',
        tarefa: task,
        cor: task.cor,
        concluida: task.concluida,
      }));
    return [...fromAgenda, ...fromTasks].sort(
      (a, b) => a.data.localeCompare(b.data) || a.titulo.localeCompare(b.titulo),
    );
  }, [agenda.data, tarefas.data]);

  const markedDates = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const item of items) map[item.data] = true;
    return map;
  }, [items]);

  const events = useMemo(() => {
    if (!committed.start || !committed.end) return [];
    return items.filter(
      (item) => item.data >= committed.start! && item.data <= committed.end!,
    );
  }, [items, committed]);

  const selectDay = (iso: string) => {
    setDraft((current) => {
      if (!current.start || (current.start && current.end)) return { start: iso, end: null };
      if (iso < current.start) return { start: iso, end: current.start };
      return { start: current.start, end: iso };
    });
  };

  const shiftCursor = (delta: number) => {
    const date = addMonths(new Date(cursor.ano, cursor.mes - 1, 1), delta);
    setCursor({ mes: date.getMonth() + 1, ano: date.getFullYear() });
  };

  const resetToWeek = () => {
    setDraft({ start: week.start, end: week.end });
    setCommitted(week);
    setCursor({ mes: today.getMonth() + 1, ano: today.getFullYear() });
  };

  const clearRange = () => {
    setDraft({ start: null, end: null });
    setCommitted({ start: '', end: '' });
  };

  const cancelRange = () => {
    setDraft({ start: committed.start || null, end: committed.end || null });
  };

  const confirmRange = () => {
    setCommitted({
      start: draft.start ?? '',
      end: draft.end ?? draft.start ?? '',
    });
  };

  const openCreate = () => {
    setEditing(null);
    setFormTitle('');
    setFormDate(draft.start ?? todayISO());
    setFormType('Prova');
    setFormError(null);
    setFormVisible(true);
  };

  const openEdit = (event: AgendaEvent) => {
    setEditing(event);
    setFormTitle(event.titulo);
    setFormDate(event.data);
    setFormType((AGENDA_TYPES as readonly string[]).includes(event.tipo) ? (event.tipo as AgendaType) : 'Atividade');
    setFormError(null);
    setFormVisible(true);
  };

  const saveEvent = async () => {
    if (!formTitle.trim()) {
      setFormError('Informe um título para o evento.');
      return;
    }
    setFormError(null);
    try {
      if (editing) {
        await updateEvent.mutateAsync({
          eventoId: editing.id,
          payload: { titulo: formTitle.trim(), data: formDate, tipo: formType },
        });
      } else {
        await createEvent.mutateAsync({ titulo: formTitle.trim(), data: formDate, tipo: formType });
      }
      setFormVisible(false);
    } catch (error) {
      setFormError(normalizeApiError(error).message);
    }
  };

  const confirmDelete = () => {
    if (!editing) return;
    Alert.alert('Excluir evento', `Deseja excluir “${editing.titulo}”?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEvent.mutateAsync(editing.id);
            setFormVisible(false);
          } catch (error) {
            setFormError(normalizeApiError(error).message);
          }
        },
      },
    ]);
  };

  const toggleTask = (task: TarefaResponse) => {
    const action = task.concluida ? reopenTask : completeTask;
    void action.mutateAsync(task.idTarefa).catch((error) => {
      Alert.alert('Não foi possível atualizar a tarefa', normalizeApiError(error).message);
    });
  };

  const rangeLabel = buildRangeLabel(draft.start, draft.end);
  const saving = createEvent.isPending || updateEvent.isPending;

  const footer = (
    <View style={styles.footer}>
      <View style={styles.footerLine} />
      <View style={styles.footerRow}>
        <Pressable accessibilityRole="button" onPress={clearRange} style={styles.footerButton}>
          <AppText variant="labelLarge" color={colors.primary}>
            Limpar
          </AppText>
        </Pressable>
        <View style={styles.footerSpacer} />
        <Pressable accessibilityRole="button" onPress={cancelRange} style={styles.footerButton}>
          <AppText variant="labelLarge" color={colors.primary}>
            Cancelar
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={confirmRange}
          style={styles.footerButton}
          disabled={!draft.start}
        >
          <AppText
            variant="labelLarge"
            color={draft.start ? colors.primary : colors.textSubtle}
          >
            OK
          </AppText>
        </Pressable>
      </View>
    </View>
  );

  return (
    <Screen
      header={
        <AppHeader
          onMenu={() => navigation.navigate('Home')}
          menuLabel="Voltar ao início"
          right={
            <View style={styles.headerActions}>
              <IconButton
                name="chevronLeft"
                accessibilityLabel="Mês anterior"
                size={18}
                onPress={() => shiftCursor(-1)}
              />
              <IconButton
                name="chevronRight"
                accessibilityLabel="Próximo mês"
                size={18}
                onPress={() => shiftCursor(1)}
              />
            </View>
          }
        />
      }
      footer={footer}
      contentContainerStyle={styles.content}
    >
      <View style={styles.rangeHeader}>
        <View style={styles.rangeText}>
          <AppText variant="labelMedium" color={colors.primary} style={styles.rangeLabel}>
            Período
          </AppText>
          <AppText style={styles.rangeValue} numberOfLines={1}>
            {rangeLabel}
          </AppText>
        </View>
        <IconButton
          name="pencil"
          accessibilityLabel="Voltar para a semana atual"
          size={20}
          onPress={resetToWeek}
        />
      </View>

      <View style={styles.rule} />

      <View style={styles.calendars}>
        <Calendar
          year={cursor.ano}
          month={cursor.mes}
          start={draft.start}
          end={draft.end}
          onSelectDay={selectDay}
          markedDates={markedDates}
        />
        <View style={styles.calendarGap} />
        <Calendar
          year={next.getFullYear()}
          month={next.getMonth() + 1}
          start={draft.start}
          end={draft.end}
          onSelectDay={selectDay}
          markedDates={markedDates}
        />
      </View>

      <View style={styles.eventsHeader}>
        <View style={styles.eventsTitle}>
          <AppText variant="titleMedium">Eventos no período</AppText>
          <AppText variant="bodySmall" color={colors.textMuted}>
            {committed.start
              ? `${formatDate(committed.start)} a ${formatDate(committed.end || committed.start)}`
              : 'Nenhum período selecionado'}
          </AppText>
        </View>
        <IconButton
          name="plus"
          accessibilityLabel="Novo evento"
          variant="soft"
          onPress={openCreate}
        />
      </View>

      {events.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Nada marcado por aqui"
          message="Adicione provas, trabalhos e apresentações. Tarefas com prazo também aparecem nesta agenda."
          actionLabel="Novo evento"
          onAction={openCreate}
          compact
        />
      ) : (
        <View style={styles.eventsList}>
          {events.map((item) => {
            const task = item.tarefa;
            const isTask = item.fonte === 'tarefa';
            const subjectName =
              task?.materiaId != null ? subjectMap.get(task.materiaId) : undefined;
            return (
              <Card
                key={item.uid}
                variant="cream"
                padding={spacing.md}
                style={[styles.eventCard, item.concluida && styles.eventDone]}
                onPress={() => {
                  if (task) {
                    navigation.navigate('TaskForm', { taskId: task.idTarefa });
                  } else if (item.evento) {
                    openEdit(item.evento);
                  }
                }}
                accessibilityLabel={`${item.titulo}, ${formatDate(item.data)}${
                  isTask ? ', tarefa' : ''
                }`}
              >
                <View style={styles.eventTop}>
                  <View style={styles.eventBadges}>
                    <Badge
                      label={isTask ? 'Tarefa' : item.tipo}
                      tone={isTask ? 'blue' : TYPE_TONE[item.tipo] ?? 'info'}
                    />
                    {isTask ? <Badge label="Atividade" tone="muted" /> : null}
                  </View>
                  {task ? (
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: task.concluida }}
                      accessibilityLabel={
                        task.concluida ? 'Reabrir tarefa' : 'Concluir tarefa'
                      }
                      onPress={() => toggleTask(task)}
                      hitSlop={8}
                      style={[styles.taskCheck, task.concluida && styles.taskCheckDone]}
                    >
                      {task.concluida ? (
                        <Icon name="check" size={14} color={colors.onPrimary} strokeWidth={2.4} />
                      ) : null}
                    </Pressable>
                  ) : (
                    <Icon name="chevronRight" size={16} color={colors.primary} />
                  )}
                </View>
                <View style={styles.eventTitleRow}>
                  {item.cor ? (
                    <View style={[styles.colorDot, { backgroundColor: item.cor }]} />
                  ) : null}
                  <AppText
                    variant="titleSmall"
                    numberOfLines={2}
                    style={[styles.eventTitle, item.concluida && styles.doneText]}
                  >
                    {item.titulo}
                  </AppText>
                </View>
                <AppText variant="bodySmall" color={colors.textMuted}>
                  {formatWeekday(item.data, 'EEEE')}, {formatLongDate(item.data)}
                  {isTask && subjectName ? ` · ${subjectName}` : ''}
                </AppText>
              </Card>
            );
          })}
        </View>
      )}

      <AppModal
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        title={editing ? 'Editar evento' : 'Novo evento'}
        subtitle={editing ? formatLongDate(editing.data) : 'Agenda do ERANITOR'}
        scrollable
        footer={
          <>
            {editing ? (
              <Button
                title="Excluir"
                variant="danger"
                size="sm"
                onPress={confirmDelete}
                loading={deleteEvent.isPending}
              />
            ) : null}
            <View style={styles.modalSpacer} />
            <Button title="Cancelar" variant="ghost" size="sm" onPress={() => setFormVisible(false)} />
            <Button title="Salvar" size="sm" loading={saving} onPress={saveEvent} />
          </>
        }
      >
        <TextField
          label="Título"
          value={formTitle}
          onChangeText={setFormTitle}
          placeholder="Exemplo: Prova de História"
          error={formError}
          autoCapitalize="sentences"
          onClear={() => setFormTitle('')}
        />
        <DateField label="Data" value={formDate} onChange={setFormDate} required />
        <View style={styles.typeBlock}>
          <AppText variant="titleMedium" color={colors.primary}>
            Tipo
          </AppText>
          <View style={styles.typeRow}>
            {AGENDA_TYPES.map((type) => (
              <Chip
                key={type}
                label={type}
                selected={formType === type}
                onPress={() => setFormType(type)}
              />
            ))}
          </View>
        </View>
        <Banner
          tone="neutral"
          icon="info"
          message="Eventos da agenda são independentes das tarefas. Use as tarefas para o que precisa ser entregue."
        />
      </AppModal>
    </Screen>
  );
}

function buildRangeLabel(start: string | null, end: string | null): string {
  if (!start) return 'Selecione um período';
  if (!end || start === end) return formatLongDate(start);
  const startDate = parseLocalDate(start);
  const endDate = parseLocalDate(end);
  if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
    return `${formatDate(start, 'dd')} – ${formatDate(end, 'dd')} de ${monthName(
      startDate.getMonth() + 1,
    )}`;
  }
  return `${formatDate(start, 'dd/MM')} – ${formatDate(end, 'dd/MM')}`;
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rangeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rangeText: {
    flex: 1,
    gap: 2,
  },
  rangeLabel: {
    fontFamily: fontFamily.medium,
  },
  rangeValue: {
    fontFamily: fontFamily.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.primary,
  },
  rule: {
    height: 1.2,
    backgroundColor: colors.primary,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  calendars: {
    gap: spacing.sm,
  },
  calendarGap: {
    height: spacing.xxl,
  },
  eventsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  eventsTitle: {
    flex: 1,
    gap: 2,
  },
  eventsList: {
    gap: spacing.sm,
  },
  eventCard: {
    gap: 6,
  },
  eventDone: {
    opacity: 0.72,
  },
  eventTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  eventBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  eventTitle: {
    flex: 1,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    marginTop: 6,
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  taskCheck: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 1.6,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCheckDone: {
    backgroundColor: colors.primary,
  },
  footer: {
    backgroundColor: colors.background,
  },
  footerLine: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.outlineVariant,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    minHeight: 56,
  },
  footerButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  footerSpacer: {
    flex: 1,
  },
  typeBlock: {
    gap: spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modalSpacer: {
    flex: 1,
  },
});
