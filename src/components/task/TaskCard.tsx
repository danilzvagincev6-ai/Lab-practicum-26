import React, { useEffect, useState } from 'react';
import { Alert, View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import AppButton from '../ui/appbutton';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { PRIORITY_LABELS, STATUS_LABELS, formatTaskDate } from '../../utils/task';

interface TaskCardProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenDetails: (id: string) => void;
  onEdit: (id: string) => void;
  isUpdating?: boolean;
  isDeleting?: boolean;
}

const SPRING_CONFIG = { damping: 14, stiffness: 180 };
const EXPAND_DURATION = 250;

export default function TaskCard({
  task,
  onToggleStatus,
  onDelete,
  onOpenDetails,
  onEdit,
  isUpdating = false,
  isDeleting = false,
}: TaskCardProps) {
  const { colors } = useTheme();
  const isCompleted = task.status === 'completed';
  const isBusy = isUpdating || isDeleting;
  const [isExpanded, setIsExpanded] = useState(false);

  const statusProgress = useSharedValue(isCompleted ? 1 : 0);
  const expandProgress = useSharedValue(0);
  const detailsHeight = useSharedValue(0);

  useEffect(() => {
    statusProgress.value = withSpring(isCompleted ? 1 : 0, SPRING_CONFIG);
  }, [isCompleted]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(statusProgress.value, [0, 1], [1, 0.55], Extrapolation.CLAMP),
    backgroundColor: interpolateColor(
      statusProgress.value,
      [0, 1],
      [colors.card, colors.background]
    ),
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(statusProgress.value, [0, 1], [0.9, 1.1]) }],
    backgroundColor: interpolateColor(
      statusProgress.value,
      [0, 1],
      [colors.card, colors.primary]
    ),
    borderColor: interpolateColor(
      statusProgress.value,
      [0, 1],
      [colors.border, colors.primary]
    ),
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(statusProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
  }));

  const detailsAnimatedStyle = useAnimatedStyle(() => ({
    height: interpolate(
      expandProgress.value,
      [0, 1],
      [0, detailsHeight.value],
      Extrapolation.CLAMP
    ),
    opacity: expandProgress.value,
  }));

  const handleToggleDetails = () => {
    const nextExpanded = !isExpanded;
    setIsExpanded(nextExpanded);
    expandProgress.value = withTiming(nextExpanded ? 1 : 0, {
      duration: EXPAND_DURATION,
    });
  };

  const handleDeleteRequest = () => {
    Alert.alert('Удалить задачу?', task.title, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => onDelete(task.id) },
    ]);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          borderColor: colors.border,
          borderLeftColor: colors.priority[task.priority],
        },
        cardAnimatedStyle,
      ]}
    >
      <Pressable style={styles.info} onPress={() => onOpenDetails(task.id)}>
        <View style={styles.titleRow}>
          <Animated.View style={[styles.statusIcon, iconAnimatedStyle]}>
            <Animated.Text
              style={[styles.statusCheck, { color: colors.primaryText }, checkAnimatedStyle]}
            >
              ✓
            </Animated.Text>
          </Animated.View>
          <Text style={[styles.title, { color: colors.text }]}>
            {task.title}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: colors.priority[task.priority] },
            ]}
          >
            <Text style={[styles.priorityText, { color: colors.badgeText }]}>
              {PRIORITY_LABELS[task.priority]}
            </Text>
          </View>
          <Text style={[styles.status, { color: colors.mutedText }]}>
            {STATUS_LABELS[task.status]}
          </Text>
        </View>
      </Pressable>

      <Animated.View
        style={[styles.detailsWrapper, detailsAnimatedStyle]}
        pointerEvents={isExpanded ? 'auto' : 'none'}
      >
        <View
          style={styles.detailsContent}
          onLayout={(event) => {
            detailsHeight.value = event.nativeEvent.layout.height;
          }}
        >
          <Text style={[styles.detailText, { color: colors.text }]}>
            Предмет: {task.subject}
          </Text>
          <Text style={[styles.detailText, { color: colors.mutedText }]}>
            Создана: {formatTaskDate(task.createdAt)}
          </Text>
          {task.dueDate ? (
            <Text style={[styles.detailText, { color: colors.mutedText }]}>
              Срок: {formatTaskDate(task.dueDate)}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <AppButton
              title="Открыть"
              variant="secondary"
              onPress={() => onOpenDetails(task.id)}
              style={styles.actionButton}
            />
            <AppButton
              title="Редактировать"
              variant="secondary"
              onPress={() => onEdit(task.id)}
              style={styles.actionButton}
            />
          </View>
        </View>
      </Animated.View>

      <View style={styles.actions}>
        <AppButton
          title={isCompleted ? 'Вернуть' : 'Готово'}
          variant="secondary"
          onPress={() => onToggleStatus(task.id)}
          style={styles.actionButton}
        />
        <AppButton
          title="Удалить"
          variant="secondary"
          onPress={handleDeleteRequest}
          style={styles.actionButton}
        />
        <AppButton
          title={isExpanded ? 'Скрыть' : 'Подробнее'}
          variant="secondary"
          onPress={handleToggleDetails}
          style={styles.actionButton}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  info: {
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    marginRight: spacing.sm,
  },
  statusCheck: {
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 23,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 8,
    marginRight: spacing.sm,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
  },
  detailsWrapper: {
    overflow: 'hidden',
  },
  detailsContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: spacing.md,
  },
  detailText: {
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionButton: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 96,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
});
