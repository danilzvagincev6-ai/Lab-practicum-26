import React from 'react';
import { Alert, View, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import TaskCard from './TaskCard';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { Task } from '../../types/task';

interface SwipeableTaskCardProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenDetails: (id: string) => void;
  onEdit: (id: string) => void;
}

const SWIPE_ACTION_THRESHOLD = 80;
const MAX_SWIPE_DISTANCE = 120;
const SWIPE_ACTIVATION_OFFSET = 10;
const SPRING_CONFIG = { damping: 50, stiffness: 250 };

export default function SwipeableTaskCard({
  task,
  onToggleStatus,
  onDelete,
  onOpenDetails,
  onEdit,
}: SwipeableTaskCardProps) {
  const { colors } = useTheme();
  const isCompleted = task.status === 'completed';

  // translateX хранит только смещение карточки во время жеста.
  // Данные задачи по-прежнему меняются через useTasks().
  const translateX = useSharedValue(0);

  const handleComplete = () => {
    onToggleStatus(task.id);
  };

  const handleDeleteRequest = () => {
    Alert.alert('Удалить задачу?', task.title, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => onDelete(task.id) },
    ]);
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-SWIPE_ACTIVATION_OFFSET, SWIPE_ACTIVATION_OFFSET])
    .failOffsetY([-SWIPE_ACTIVATION_OFFSET, SWIPE_ACTIVATION_OFFSET])
    .onUpdate((event) => {
      translateX.value = Math.min(
        Math.max(event.translationX, -MAX_SWIPE_DISTANCE),
        MAX_SWIPE_DISTANCE
      );
    })
    .onEnd((_event, success) => {
      if (success) {
        if (translateX.value >= SWIPE_ACTION_THRESHOLD) {
          runOnJS(handleComplete)();
        } else if (translateX.value <= -SWIPE_ACTION_THRESHOLD) {
          runOnJS(handleDeleteRequest)();
        }
      }
      translateX.value = withSpring(0, SPRING_CONFIG);
    });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const completeAreaAnimatedStyle = useAnimatedStyle(() => ({
    width: Math.max(translateX.value, 0),
    opacity: interpolate(
      translateX.value,
      [0, SWIPE_ACTION_THRESHOLD],
      [0.35, 1],
      Extrapolation.CLAMP
    ),
  }));

  const deleteAreaAnimatedStyle = useAnimatedStyle(() => ({
    width: Math.max(-translateX.value, 0),
    opacity: interpolate(
      -translateX.value,
      [0, SWIPE_ACTION_THRESHOLD],
      [0.35, 1],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <View>
      <Animated.View
        style={[
          styles.actionArea,
          styles.completeArea,
          { backgroundColor: colors.primary },
          completeAreaAnimatedStyle,
        ]}
      >
        <View style={styles.actionContent}>
          <Text style={[styles.actionLabel, { color: colors.primaryText }]}>
            {isCompleted ? 'Вернуть' : 'Выполнить'}
          </Text>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.actionArea,
          styles.deleteArea,
          { backgroundColor: colors.error },
          deleteAreaAnimatedStyle,
        ]}
      >
        <View style={[styles.actionContent, styles.actionContentRight]}>
          <Text style={[styles.actionLabel, { color: colors.primaryText }]}>Удалить</Text>
        </View>
      </Animated.View>

      <GestureDetector gesture={panGesture}>
        <Animated.View style={cardAnimatedStyle}>
          <TaskCard
            task={task}
            onToggleStatus={onToggleStatus}
            onDelete={onDelete}
            onOpenDetails={onOpenDetails}
            onEdit={onEdit}
          />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  actionArea: {
    position: 'absolute',
    top: 0,
    // нижний отступ карточки (marginBottom в TaskCard), чтобы область не выступала
    bottom: spacing.sm,
    borderRadius: 14,
    overflow: 'hidden',
  },
  completeArea: {
    left: 0,
  },
  deleteArea: {
    right: 0,
  },
  actionContent: {
    width: MAX_SWIPE_DISTANCE,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionContentRight: {
    alignSelf: 'flex-end',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
});
