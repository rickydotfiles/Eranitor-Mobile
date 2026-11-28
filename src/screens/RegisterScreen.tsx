import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { normalizeApiError } from '../api/errors';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { useLoginMutation, useRegisterMutation } from '../hooks/mutations';
import type { RootStackParamList } from '../navigation/types';
import { spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const schema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Informe seu nome completo.')
    .max(100, 'O nome pode ter até 100 caracteres.'),
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: z
    .string()
    .min(8, 'A senha precisa ter ao menos 8 caracteres.')
    .regex(/[A-Z]/, 'Inclua ao menos uma letra maiúscula.')
    .regex(/[a-z]/, 'Inclua ao menos uma letra minúscula.')
    .regex(/\d/, 'Inclua ao menos um número.')
    .regex(/[!@#$%^&*+=]/, 'Inclua um caractere especial (!@#$%^&*+=).'),
  instituicao: z
    .string()
    .trim()
    .min(3, 'Informe sua instituição.')
    .max(150, 'A instituição pode ter até 150 caracteres.'),
  serie: z
    .string()
    .trim()
    .min(1, 'Informe sua série.')
    .max(20, 'A série pode ter até 20 caracteres.'),
});

type FormValues = z.infer<typeof schema>;

export function RegisterScreen() {
  const navigation = useNavigation<Nav>();
  const register = useRegisterMutation();
  const login = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nome: '', email: '', password: '', instituicao: '', serie: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setInfo(null);
    try {
      await register.mutateAsync({
        ...values,
        confirmPassword: values.password,
      });
      try {
        await login.mutateAsync({ email: values.email, password: values.password });
      } catch {
        setInfo('Conta criada com sucesso. Entre com seu e-mail e senha.');
        navigation.navigate('Login');
      }
    } catch (error) {
      const normalized = normalizeApiError(error);
      setServerError(normalized.message);
      const fields: (keyof FormValues)[] = ['nome', 'email', 'password', 'instituicao', 'serie'];
      for (const field of fields) {
        if (normalized.fieldErrors[field]) {
          setError(field, { message: normalized.fieldErrors[field] });
        }
      }
    }
  });

  const loading = register.isPending || login.isPending;

  return (
    <Screen
      keyboard
      header={
        <AppHeader
          variant="auth"
          right={<Button title="Entrar" size="sm" onPress={() => navigation.goBack()} />}
        />
      }
      contentContainerStyle={styles.content}
    >
      <Banner
        tone="neutral"
        icon="bulb"
        message="Preencha as informações conforme o solicitado em cada caixa de texto."
        style={styles.banner}
      />

      {info ? <Banner tone="success" message={info} /> : null}
      {serverError ? <Banner tone="error" message={serverError} /> : null}

      <View style={styles.form}>
        <Controller
          control={control}
          name="nome"
          render={({ field: { value, onChange } }) => (
            <TextField
              label="Nome Completo"
              value={value}
              onChangeText={onChange}
              placeholder="Exemplo: Guilherme Neres Souza"
              error={errors.nome?.message}
              autoCapitalize="words"
              onClear={() => onChange('')}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange } }) => (
            <TextField
              label="E-mail"
              value={value}
              onChangeText={onChange}
              placeholder="Exemplo: guisouza@gmail.com"
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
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
              placeholder="Exemplo: lov3@Dogs310-2"
              helper="Mín. 8 caracteres, com maiúscula, minúscula, número e especial (!@#$%^&*+=)."
              error={errors.password?.message}
              secureToggle
              autoCapitalize="none"
            />
          )}
        />

        <Controller
          control={control}
          name="instituicao"
          render={({ field: { value, onChange } }) => (
            <TextField
              label="Instituição"
              required
              value={value}
              onChangeText={onChange}
              placeholder="Exemplo: Etec Prof. Horacio Augusto da Silveira"
              error={errors.instituicao?.message}
              autoCapitalize="words"
              onClear={() => onChange('')}
            />
          )}
        />

        <Controller
          control={control}
          name="serie"
          render={({ field: { value, onChange } }) => (
            <TextField
              label="Série"
              required
              value={value}
              onChangeText={onChange}
              placeholder="Exemplo: Terceiro EM"
              error={errors.serie?.message}
              onClear={() => onChange('')}
            />
          )}
        />
      </View>

      <Button
        title="Cadastrar-se"
        size="lg"
        fullWidth
        loading={loading}
        onPress={onSubmit}
        style={styles.submit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
    gap: spacing.lg,
  },
  banner: {
    marginBottom: spacing.xs,
  },
  form: {
    gap: spacing.xl,
  },
  submit: {
    marginTop: spacing.sm,
  },
});
