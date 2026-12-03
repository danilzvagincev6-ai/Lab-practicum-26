import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../../src/components/ui/screen';
import AppButton from '../../../src/components/ui/appbutton';
import EmptyState from '../../../src/components/ui/emptystate';
import { useTasks } from '../../../src/hooks/useTask';
import { useTheme } from '../../../src/context/ThemeContext';
import { spacing } from '../../../src/theme/spacing';
import { TaskRouteParams } from '../../../src/types/navigation';
import { PRIORITY_LABELS, STATUS_LABELS } from '../../../src/utils/task';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const router = useRouter();
  const { getTaskById, toggleTaskStatus, error } = useTasks();
  const { colors } = useTheme();

  const task = getTaskById(id);

  if (!task) {
    return (
      <Screen>
        <EmptyState
          title="Задача не найдена"
          actionLabel="Вернуться к списку"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>
      <Text style={[styles.detail, { color: colors.text }]}>Предмет: {task.subject}</Text>
      <Text style={[styles.detail, { color: colors.text }]}>
        Приоритет: {PRIORITY_LABELS[task.priority]}
      </Text>
      <Text style={[styles.detail, { color: colors.text }]}>
        Статус: {STATUS_LABELS[task.status]}
      </Text>
      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

      <AppButton
        title={task.status === 'completed' ? 'Отметить как активную' : 'Отметить выполненной'}
        onPress={() => toggleTaskStatus(task.id)}
        style={styles.button}
      />
      <AppButton
        title="Редактировать"
        variant="secondary"
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
        style={styles.button}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  detail: {
    fontSize: 15,
    marginBottom: spacing.sm,
  },
  button: {
    marginTop: spacing.sm + spacing.xs,
  },
  error: {
    fontSize: 13,
    marginTop: spacing.sm,
  },
});