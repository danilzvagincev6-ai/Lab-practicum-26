import { useQuery } from '@tanstack/react-query';
import { requireToken } from '../../api/client';
import { getTaskById, getTasks } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { tasksKeys } from './tasksKeys';

export function useTasksQuery() {
  const { user, accessToken } = useAuth();

  return useQuery({
    queryKey: tasksKeys.list(user?.id),
    queryFn: () => getTasks(requireToken(accessToken)),
    enabled: Boolean(accessToken && user),
  });
}

export function useTaskQuery(id: string) {
  const { user, accessToken } = useAuth();

  return useQuery({
    queryKey: tasksKeys.detail(user?.id, id),
    queryFn: () => getTaskById(id, requireToken(accessToken)),
    enabled: Boolean(accessToken && user),
  });
}