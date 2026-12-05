import React, { useRef, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import Screen from '../../src/components/ui/screen';
import AppInput from '../../src/components/ui/appinput';
import AppButton from '../../src/components/ui/appbutton';
import { ApiError } from '../../src/api/client';
import { useAuth } from '../../src/auth/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { spacing } from '../../src/theme/spacing';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { colors } = useTheme();

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const handleSubmit = async () => {
    if (isSubmittingRef.current) {
      return;
    }

    const trimmedLogin = login.trim();
    const nextLoginError = trimmedLogin === '' ? 'Введите логин' : '';
    const nextPasswordError = password === '' ? 'Введите пароль' : '';

    setLoginError(nextLoginError);
    setPasswordError(nextPasswordError);
    setSubmitError('');

    if (nextLoginError || nextPasswordError) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      await signIn({ login: trimmedLogin, password });
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Не удалось выполнить вход. Попробуйте ещё раз.'
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.text }]}>Вход</Text>

      <AppInput
        label="Логин"
        value={login}
        onChangeText={setLogin}
        error={loginError}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <AppInput
        label="Пароль"
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />

      {submitError ? (
        <Text style={[styles.submitError, { color: colors.error }]}>{submitError}</Text>
      ) : null}

      <AppButton
        title={isSubmitting ? 'Вход…' : 'Войти'}
        onPress={() => {
          void handleSubmit();
        }}
        disabled={isSubmitting}
        style={styles.submitButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  submitError: {
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
});
