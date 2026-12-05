import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeOutLeft } from 'react-native-reanimated';
import Screen from '../../src/components/ui/screen';
import AppButton from '../../src/components/ui/appbutton';
import EmptyState from '../../src/components/ui/emptystate';
import SwipeableTaskCard from '../../src/components/task/SwipeableTaskCard';
import TaskProgress from '../../src/components/task/TaskProgress';
import { getErrorMessage } from '../../src/api/client';
import { showMutationError } from '../../src/features/tasks/showMutationError';
import { useDeleteTask, useUpdateTask } from '../../src/features/tasks/useTaskMutations';
import { useTasksQuery } from '../../src/features/tasks/useTasksQuery';
import { useTheme } from '../../src/context/ThemeContext';
import { spacing } from '../../src/theme/spacing';
import { TaskStatusFilter } from '../../src/types/task';
import {
  countTasksByStatus,
  filterTasksByStatus,
  getToggledStatus,
  sortTasksByPriority,
} from '../../src/utils/task';

const FILTER_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

export default function TaskListScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { data, isPending, isError, isFetching, error, refetch } = useTasksQuery();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [filter, setFilter] = useState<TaskStatusFilter>('all');
  const [isSortedByPriority, setIsSortedByPriority] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const tasks = data ?? [];
  const showLoader = isPending || (isError && isFetching && !data);
  const showError = isError && !isFetching && !data;
  const updatingId = updateTask.isPending ? updateTask.variables?.id : undefined;
  const deletingId = deleteTask.isPending ? deleteTask.variables : undefined;

  const counts = countTasksByStatus(tasks);
  const filteredTasks = filterTasksByStatus(tasks, filter);
  const visibleTasks = isSortedByPriority
    ? sortTasksByPriority(filteredTasks)
    : filteredTasks;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggleStatus = (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      return;
    }
    updateTask.mutate(
      { id, input: { status: getToggledStatus(task.status) } },
      { onError: showMutationError }
    );
  };

  const handleDelete = (id: string) => {
    deleteTask.mutate(id, { onError: showMutationError });
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.eyebrow, { color: colors.mutedText }]}>
          ПЛАНИРОВЩИК ЗАДАЧ
        </Text>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Campus Planner</Text>
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.text }]}>{counts.total}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedText }]}>Всего задач</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.text }]}>{counts.completed}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedText }]}>Выполнено</Text>
          </View>
        </View>
      </View>

      <TaskProgress completed={counts.completed} total={counts.total} />

      <View style={styles.filters}>
        {FILTER_OPTIONS.map((option) => (
          <AppButton
            key={option.value}
            title={option.label}
            variant={filter === option.value ? 'primary' : 'secondary'}
            onPress={() => setFilter(option.value)}
            style={[
              styles.filterButton,
              option.value === 'all' && styles.allFilterButton,
              option.value === 'active' && styles.activeFilterButton,
              option.value === 'completed' && styles.completedFilterButton,
            ]}
          />
        ))}
      </View>

      <View style={styles.row}>
        <AppButton
          title="+ Добавить задачу"
          onPress={() => router.push('/task/new')}
          style={styles.addButton}
        />
        <AppButton
          title="Настройки"
          variant="secondary"
          onPress={() => router.push('/settings')}
        />
      </View>
      <AppButton
        title={isSortedByPriority ? 'Порядок по умолчанию' : 'Сортировка: по приоритету'}
        variant="secondary"
        onPress={() => setIsSortedByPriority((current) => !current)}
        style={styles.sortButton}
      />

      {showLoader ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : showError ? (
        <EmptyState
          title="Не удалось загрузить задачи"
          description={getErrorMessage(error)}
          actionLabel="Повторить"
          onAction={() => {
            void refetch();
          }}
        />
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={visibleTasks}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <Animated.View entering={FadeInDown} exiting={FadeOutLeft}>
              <SwipeableTaskCard
                task={item}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
                onOpenDetails={(id) =>
                  router.push({ pathname: '/task/[id]', params: { id } })
                }
                onEdit={(id) =>
                  router.push({ pathname: '/task/edit/[id]', params: { id } })
                }
                isUpdating={updatingId === item.id}
                isDeleting={deletingId === item.id}
              />
            </Animated.View>
          )}
          ListEmptyComponent={<EmptyState title="Список пока пуст" />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.md,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: spacing.xs,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: spacing.xs,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  filterButton: {
    flexGrow: 0,
  },
  allFilterButton: {
    width: 80,
  },
  activeFilterButton: {
    width: 112,
  },
  completedFilterButton: {
    width: 132,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    flexWrap: 'wrap',
  },
  addButton: {
    flex: 1,
    minWidth: 150,
  },
  sortButton: {
    marginBottom: spacing.sm,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});