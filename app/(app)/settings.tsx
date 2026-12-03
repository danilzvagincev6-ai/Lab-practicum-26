import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Screen from '../../src/components/ui/screen';
import AppButton from '../../src/components/ui/appbutton';
import { useAuth } from '../../src/auth/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { spacing } from '../../src/theme/spacing';

export default function SettingsScreen() {
  const { theme, colors, setTheme } = useTheme();
  const { signOut } = useAuth();

  return (
    <Screen>
      <Text style={[styles.label, { color: colors.text }]}>Тема оформления</Text>

      <AppButton
        title="Светлая"
        variant={theme === 'light' ? 'primary' : 'secondary'}
        onPress={() => setTheme('light')}
        style={styles.option}
      />
      <AppButton
        title="Тёмная"
        variant={theme === 'dark' ? 'primary' : 'secondary'}
        onPress={() => setTheme('dark')}
        style={styles.option}
      />

      <AppButton
        title="Выйти"
        variant="secondary"
        onPress={() => {
          void signOut();
        }}
        style={styles.signOutButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  option: {
    marginBottom: spacing.sm,
  },
  signOutButton: {
    marginTop: spacing.md,
  },
});