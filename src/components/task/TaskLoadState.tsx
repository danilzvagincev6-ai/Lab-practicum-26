import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import EmptyState from '../ui/emptystate';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { ApiError, getErrorMessage } from '../../api/client';

interface TaskLoadStateProps {
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onBack: () => void;
}

export default function TaskLoadState({ isLoading, error, onRetry, onBack }: TaskLoadStateProps) {
  const { colors } = useTheme();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState
        title="Задача не найдена"
        actionLabel="Вернуться к списку"
        onAction={onBack}
      />
    );
  }

  return (
    <EmptyState
      title="Не удалось загрузить задачу"
      description={getErrorMessage(error)}
      actionLabel="Повторить"
      onAction={onRetry}
    />
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
});