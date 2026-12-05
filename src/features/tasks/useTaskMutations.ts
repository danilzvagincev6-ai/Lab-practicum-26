import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requireToken } from '../../api/client';
import { createTask, deleteTask, updateTask } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { CreateTaskInput, UpdateTaskInput } from '../../types/task';
import { tasksKeys } from './tasksKeys';

interface UpdateTaskVariables {
  id: string;
  input: UpdateTaskInput;
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { user, accessToken } = useAuth();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input, requireToken(accessToken)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksKeys.list(user?.id) }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { user, accessToken } = useAuth();

  return useMutation({
    mutationFn: ({ id, input }: UpdateTaskVariables) =>
      updateTask(id, input, requireToken(accessToken)),
    onSuccess: (_data, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksKeys.list(user?.id) }),
        queryClient.invalidateQueries({ queryKey: tasksKeys.detail(user?.id, id) }),
      ]),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const { user, accessToken } = useAuth();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id, requireToken(accessToken)),
    onSuccess: (_data, id) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksKeys.list(user?.id) }),
        queryClient.invalidateQueries({ queryKey: tasksKeys.detail(user?.id, id) }),
      ]),
  });
}