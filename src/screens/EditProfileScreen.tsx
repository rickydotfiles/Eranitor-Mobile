import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { useChangeEmailMutation, useUpdateProfileMutation } from '../hooks/mutations';
import { useMe } from '../hooks/queries';
import type { RootStackParamList } from '../navigation/types';
import { useSession } from '../stores/session';
import { colors, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function EditProfileScreen() {
  const navigation = useNavigation<Nav>();
  const me = useMe();
  const sessionUser = useSession((state) => state.usuario);
  const user = me.data ?? sessionUser;

  const updateProfile = useUpdateProfileMutation();
  const changeEmail = useChangeEmailMutation();

  const [nome, setNome] = useState('');
  const [instituicao, setInstituicao] = useState('');
  const [serie, setSerie] = useState('');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [novoEmail, setNovoEmail] = useState('');
  const [senhaAtual, setSenhaAtual] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    if (user && !hydrated) {
      setNome(user.nome);
      setInstituicao(user.instituicao);
      setSerie(user.serie);
      setHydrated(true);
    }
  }, [user, hydrated]);

  const saveProfile = async () => {
    setProfileError(null);
    setProfileSuccess(null);
    if (!user) return;
    if (nome.trim().length < 3) {
      setProfileError('Informe seu nome completo.');
      return;
    }
    try {
      await updateProfile.mutateAsync({
        email: user.email,
        payload: { nome: nome.trim(), instituicao: instituicao.trim(), serie: serie.trim() },
      });
      setProfileSuccess('Informações atualizadas.');
    } catch (error) {
      setProfileError(normalizeApiError(error).message);
    }
  };

  const saveEmail = async () => {
    setEmailError(null);
    if (!user) return;
    if (!novoEmail.trim() || !novoEmail.includes('@')) {
      setEmailError('Informe um novo e-mail válido.');
      return;
    }
    if (!senhaAtual) {
      setEmailError('Informe sua senha atual para confirmar.');
      return;
    }
    try {
      await changeEmail.mutateAsync({
        emailAtual: user.email,
        payload: { novoEmail: novoEmail.trim(), senhaAtual },
      });
      Alert.alert('E-mail alterado', 'Entre novamente usando o novo e-mail.');
    } catch (error) {
      const normalized = normalizeApiError(error);
      setEmailError(
        normalized.status === 500
          ? 'Não foi possível trocar o e-mail. Verifique a senha atual.'
          : normalized.message,
      );
    }
  };

  return (
    <Screen
      keyboard
      header={<AppHeader onBack={() => navigation.goBack()} />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.heading}>
        <AppText variant="headlineSmall">Editar informações</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          O e-mail atual é {user?.email ?? '—'}.
        </AppText>
      </View>

      {profileError ? <Banner tone="error" message={profileError} /> : null}
      {profileSuccess ? (
        <Banner tone="success" message={profileSuccess} onClose={() => setProfileSuccess(null)} />
      ) : null}

      <TextField
        label="Nome completo"
        value={nome}
        onChangeText={setNome}
        placeholder="Seu nome"
        autoCapitalize="words"
        onClear={() => setNome('')}
      />
      <TextField
        label="Instituição"
        value={instituicao}
        onChangeText={setInstituicao}
        placeholder="Sua instituição"
        autoCapitalize="words"
        onClear={() => setInstituicao('')}
      />
      <TextField
        label="Série"
        value={serie}
        onChangeText={setSerie}
        placeholder="Exemplo: Terceiro EM"
        onClear={() => setSerie('')}
      />

      <Button
        title="Salvar informações"
        size="lg"
        fullWidth
        loading={updateProfile.isPending}
        onPress={saveProfile}
      />

      <View style={styles.separator} />

      <View style={styles.heading}>
        <AppText variant="titleLarge">Trocar e-mail</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          Depois da troca você será desconectado e precisará entrar com o novo e-mail.
        </AppText>
      </View>

      {emailError ? <Banner tone="error" message={emailError} /> : null}

      <TextField
        label="Novo e-mail"
        value={novoEmail}
        onChangeText={setNovoEmail}
        placeholder="novo@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        onClear={() => setNovoEmail('')}
      />
      <TextField
        label="Senha atual"
        value={senhaAtual}
        onChangeText={setSenhaAtual}
        placeholder="Sua senha atual"
        secureToggle
        autoCapitalize="none"
      />

      <Button
        title="Trocar e-mail"
        variant="outline"
        size="md"
        fullWidth
        loading={changeEmail.isPending}
        onPress={saveEmail}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.lg,
  },
  heading: {
    gap: 3,
  },
  separator: {
    height: 1,
    backgroundColor: colors.outlineVariant,
    marginVertical: spacing.md,
  },
});
