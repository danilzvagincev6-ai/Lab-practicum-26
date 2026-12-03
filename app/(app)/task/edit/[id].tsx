import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../../../src/components/ui/screen';
import EmptyState from '../../../../src/components/ui/emptystate';
import TaskForm from '../../../../src/components/task/TaskForm';
import { useTheme } from '../../../../src/context/ThemeContext';
import { useTasks } from '../../../../src/hooks/useTask';
import { spacing } from '../../../../src/theme/spacing';
import type { TaskRouteParams } from '../../../../src/types/navigation';
import type { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const router = useRouter();
  const { getTaskById, updateTask, error, clearError } = useTasks();
  const { colors } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (input: CreateTaskInput) => {
    setIsSubmitting(true);
    clearError();
    try {
      if (await updateTask(task.id, input)) {
        router.back();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen>
      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
      <TaskForm
        initialValues={{
          title: task.title,
          subject: task.subject,
          priority: task.priority,
        }}
        onSubmit={handleSubmit}
        submitLabel="Сохранить"
        submitError={error}
        isSubmitting={isSubmitting}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: {
    fontSize: 13,
    marginBottom: spacing.sm,
  },
});