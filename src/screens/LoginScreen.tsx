import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { USE_DEMO } from '../config';
import { normalizeApiError } from '../api/errors';
import { Icon } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { useLoginMutation } from '../hooks/mutations';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const schema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.'),
});

type FormValues = z.infer<typeof schema>;

export function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const login = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: USE_DEMO
      ? { email: 'demo@eranitor.app', password: 'demo1234' }
      : { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login.mutateAsync(values);
    } catch (error) {
      const normalized = normalizeApiError(error);
      setServerError(normalized.message);
      if (normalized.fieldErrors.email) {
        setError('email', { message: normalized.fieldErrors.email });
      }
      if (normalized.fieldErrors.password) {
        setError('password', { message: normalized.fieldErrors.password });
      }
    }
  });

  return (
    <Screen
      keyboard
      header={
        <AppHeader
          variant="auth"
          right={
            <Button
              title="Criar Conta"
              size="sm"
              onPress={() => navigation.navigate('Register')}
            />
          }
        />
      }
      contentContainerStyle={styles.content}
    >
      {USE_DEMO ? (
        <View style={styles.demoRow}>
          <Badge label="Modo demonstração" tone="blue" icon="sparkle" />
        </View>
      ) : null}

      <View style={styles.avatar}>
        <Icon name="user" size={92} color={colors.onPrimary} strokeWidth={1.4} />
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange } }) => (
            <TextField
              label="E-mail"
              value={value}
              onChangeText={onChange}
              placeholder="Exemplo: gustavo@email.com"
              helper={USE_DEMO ? 'Demo: demo@eranitor.app' : 'Use o e-mail cadastrado na sua conta.'}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              onClear={() => onChange('')}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange } }) => (
            <TextField
              label="Senha"
              value={value}
              onChangeText={onChange}
              placeholder="Exemplo: sua senha"
              helper={USE_DEMO ? 'Demo: demo1234' : 'Mínimo de 6 caracteres.'}
              error={errors.password?.message}
              secureToggle
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
            />
          )}
        />

        <Button
          title="Esqueceu a Senha?"
          variant="outline"
          size="sm"
          icon="info"
          onPress={() => navigation.navigate('ForgotPassword')}
          style={styles.forgot}
        />

        {serverError ? <Banner tone="error" message={serverError} /> : null}

        <Button
          title="Entrar"
          size="lg"
          fullWidth
          loading={login.isPending}
          onPress={onSubmit}
          style={styles.submit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
  },
  demoRow: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 168,
    height: 168,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.xl,
  },
  form: {
    marginTop: spacing.huge,
    gap: spacing.xxl,
  },
  forgot: {
    alignSelf: 'center',
  },
  submit: {
    marginTop: spacing.sm,
  },
});
