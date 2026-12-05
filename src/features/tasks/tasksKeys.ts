export type UserId = string | number | undefined;

export const tasksKeys = {
  list: (userId: UserId) => ['tasks', userId] as const,
  detail: (userId: UserId, id: string) => ['tasks', userId, id] as const,
};