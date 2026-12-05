import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../../src/components/ui/screen';
import AppButton from '../../../src/components/ui/appbutton';
import TaskLoadState from '../../../src/components/task/TaskLoadState';
import { showMutationError } from '../../../src/features/tasks/showMutationError';
import { useUpdateTask } from '../../../src/features/tasks/useTaskMutations';
import { useTaskQuery } from '../../../src/features/tasks/useTasksQuery';
import { useTheme } from '../../../src/context/ThemeContext';
import { spacing } from '../../../src/theme/spacing';
import { TaskRouteParams } from '../../../src/types/navigation';
import { PRIORITY_LABELS, STATUS_LABELS, getToggledStatus } from '../../../src/utils/task';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const router = useRouter();
  const { colors } = useTheme();
  const { data: task, isPending, isFetching, error, refetch } = useTaskQuery(id);
  const updateTask = useUpdateTask();

  if (!task) {
    return (
      <Screen>
        <TaskLoadState
          isLoading={isPending || isFetching}
          error={error}
          onRetry={() => {
            void refetch();
          }}
          onBack={() => router.back()}
        />
      </Screen>
    );
  }

  const handleToggleStatus = () => {
    updateTask.mutate(
      { id: task.id, input: { status: getToggledStatus(task.status) } },
      { onError: showMutationError }
    );
  };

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

      <AppButton
        title={
          updateTask.isPending
            ? 'Сохранение…'
            : task.status === 'completed'
              ? 'Отметить как активную'
              : 'Отметить выполненной'
        }
        onPress={handleToggleStatus}
        disabled={updateTask.isPending}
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
});