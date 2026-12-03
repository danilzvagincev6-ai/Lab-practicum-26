import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../../../src/components/ui/screen';
import AppButton from '../../../src/components/ui/appbutton';
import TaskForm from '../../../src/components/task/TaskForm';
import { useTasks } from '../../../src/hooks/useTask';
import { useTheme } from '../../../src/context/ThemeContext';
import { loadDraft, saveDraft, clearDraft } from '../../../src/storage/draftStorage';
import { spacing } from '../../../src/theme/spacing';
import { CreateTaskInput, TaskFormValues } from '../../../src/types/task';

export default function NewTaskScreen() {
  const router = useRouter();
  const { createTask, error, clearError } = useTasks();
  const { colors } = useTheme();

  const [isDraftChecked, setIsDraftChecked] = useState(false);
  const [draftFound, setDraftFound] = useState<TaskFormValues | null>(null);
  const [formInitialValues, setFormInitialValues] = useState<TaskFormValues | undefined>(
    undefined
  );
  const [formKey, setFormKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadDraft().then((draft) => {
      if (isMounted) {
        setDraftFound(draft);
        setIsDraftChecked(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleValuesChange = (values: TaskFormValues) => {
    if (values.title.trim() === '' && values.subject.trim() === '') {
      return;
    }
    saveDraft(values);
  };

  const handleSubmit = async (input: CreateTaskInput) => {
    setIsSubmitting(true);
    clearError();
    try {
      if (await createTask(input)) {
        await clearDraft();
        router.back();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestoreDraft = () => {
    if (!draftFound) {
      return;
    }
    setFormInitialValues(draftFound);
    setFormKey((prevKey) => prevKey + 1);
    setDraftFound(null);
  };

  const handleDiscardDraft = () => {
    clearDraft();
    setDraftFound(null);
  };

  if (!isDraftChecked) {
    return null;
  }

  return (
    <Screen>
      {draftFound && (
        <View style={[styles.draftBanner, { backgroundColor: colors.card }]}>
          <Text style={[styles.draftText, { color: colors.text }]}>
            Найден черновик незавершённой задачи
          </Text>
          <View style={styles.draftButtons}>
            <AppButton
              title="Восстановить"
              onPress={handleRestoreDraft}
              style={styles.draftButton}
            />
            <AppButton
              title="Начать заново"
              variant="secondary"
              onPress={handleDiscardDraft}
              style={styles.draftButton}
            />
          </View>
        </View>
      )}

      <TaskForm
        key={formKey}
        initialValues={formInitialValues}
        onSubmit={handleSubmit}
        onValuesChange={handleValuesChange}
        submitLabel="Добавить"
        submitError={error}
        isSubmitting={isSubmitting}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  draftBanner: {
    padding: spacing.sm + spacing.xs,
    borderRadius: 10,
    marginBottom: spacing.md,
  },
  draftText: {
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  draftButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  draftButton: {
    flex: 1,
  },
});