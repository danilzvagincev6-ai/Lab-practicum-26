import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../../src/components/ui/screen';
import EmptyState from '../../../src/components/ui/emptystate';
import TaskForm from '../../../src/components/task/TaskForm';
import { useTasks } from '../../../src/hooks/useTask';
import type { TaskRouteParams } from '../../../src/types/navigation';
import type { CreateTaskInput } from '../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const router = useRouter();
  const { getTaskById, updateTask } = useTasks();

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

  const handleSubmit = (input: CreateTaskInput) => {
    updateTask(task.id, input);
    router.back();
  };

  return (
    <Screen>
      <TaskForm
        initialValues={{
          title: task.title,
          subject: task.subject,
          priority: task.priority,
        }}
        onSubmit={handleSubmit}
        submitLabel="Сохранить"
      />
    </Screen>
  );
}