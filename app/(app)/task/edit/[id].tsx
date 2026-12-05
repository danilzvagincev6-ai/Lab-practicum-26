import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../../../src/components/ui/screen';
import TaskForm from '../../../../src/components/task/TaskForm';
import TaskLoadState from '../../../../src/components/task/TaskLoadState';
import { showMutationError } from '../../../../src/features/tasks/showMutationError';
import { useUpdateTask } from '../../../../src/features/tasks/useTaskMutations';
import { useTaskQuery } from '../../../../src/features/tasks/useTasksQuery';
import type { TaskRouteParams } from '../../../../src/types/navigation';
import type { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const router = useRouter();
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

  const handleSubmit = (input: CreateTaskInput) => {
    updateTask.mutate(
      { id: task.id, input },
      { onSuccess: () => router.back(), onError: showMutationError }
    );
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
        isSubmitting={updateTask.isPending}
        submitLabel="Сохранить"
      />
    </Screen>
  );
}