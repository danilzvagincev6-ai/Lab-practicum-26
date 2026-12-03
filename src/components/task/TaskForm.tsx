import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppButton from '../ui/appbutton';
import AppInput from '../ui/appinput';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { CreateTaskInput, TaskFormValues, TaskPriority } from '../../types/task';
import { PRIORITY_LABELS } from '../../utils/task';

interface TaskFormProps {
  initialValues?: TaskFormValues;
  onSubmit: (input: CreateTaskInput) => void | Promise<void>;
  onValuesChange?: (values: TaskFormValues) => void;
  submitLabel?: string;
  submitError?: string | null;
  isSubmitting?: boolean;
}

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export default function TaskForm({
  initialValues,
  onSubmit,
  onValuesChange,
  submitLabel = 'Добавить',
  submitError,
  isSubmitting = false,
}: TaskFormProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [subject, setSubject] = useState(initialValues?.subject ?? '');
  const [priority, setPriority] = useState<TaskPriority>(
    initialValues?.priority ?? 'medium'
  );
  const [titleError, setTitleError] = useState('');
  const [subjectError, setSubjectError] = useState('');

  useEffect(() => {
    onValuesChange?.({ title, subject, priority });
  }, [title, subject, priority]);

  const handleSubmit = () => {
    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    const nextTitleError = trimmedTitle === '' ? 'Введите название задачи' : '';
    const nextSubjectError = trimmedSubject === '' ? 'Введите предмет' : '';

    setTitleError(nextTitleError);
    setSubjectError(nextSubjectError);

    if (nextTitleError || nextSubjectError) {
      return;
    }

    onSubmit({ title: trimmedTitle, subject: trimmedSubject, priority });
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.heading, { color: colors.text }]}>Детали задачи</Text>
      <Text style={[styles.description, { color: colors.mutedText }]}>
        Название, предмет и приоритет
      </Text>

      <AppInput
        label="Название задачи"
        value={title}
        onChangeText={setTitle}
        placeholder="Например: сдать лабораторную"
        error={titleError}
      />

      <AppInput
        label="Предмет"
        value={subject}
        onChangeText={setSubject}
        placeholder="Например: Математика"
        error={subjectError}
      />

      <Text style={[styles.label, { color: colors.text }]}>Приоритет</Text>
      <View style={styles.priorityRow}>
        {PRIORITIES.map((option) => (
          <AppButton
            key={option}
            title={PRIORITY_LABELS[option]}
            variant={priority === option ? 'primary' : 'secondary'}
            onPress={() => setPriority(option)}
            style={styles.priorityButton}
          />
        ))}
      </View>

      {submitError ? (
        <Text style={[styles.error, { color: colors.error }]}>{submitError}</Text>
      ) : null}
      <AppButton
        title={isSubmitting ? 'Сохранение…' : submitLabel}
        onPress={handleSubmit}
        disabled={isSubmitting}
        style={styles.submitButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  error: {
    fontSize: 13,
    marginTop: spacing.sm,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  priorityButton: {
    flex: 1,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});