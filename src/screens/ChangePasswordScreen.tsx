import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { useChangePasswordMutation } from '../hooks/mutations';
import type { RootStackParamList } from '../navigation/types';
import { useSession } from '../stores/session';
import { colors, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ChangePasswordScreen() {
  const navigation = useNavigation<Nav>();
  const usuarioId = useSession((state) => state.usuario?.idUsuario);
  const changePassword = useChangePasswordMutation();

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    if (!usuarioId) return;
    if (!senhaAtual) {
      setError('Informe sua senha atual.');
      return;
    }
    if (novaSenha.length < 8) {
      setError('A nova senha precisa ter ao menos 8 caracteres.');
      return;
    }
    if (novaSenha !== confirmar) {
      setError('A confirmação não confere com a nova senha.');
      return;
    }
    if (novaSenha === senhaAtual) {
      setError('Escolha uma senha diferente da atual.');
      return;
    }
    try {
      await changePassword.mutateAsync({
        usuarioId,
        payload: { senhaAtual, novaSenha, confirmarSenha: confirmar },
      });
      Alert.alert('Senha alterada', 'Sua nova senha já está valendo.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(
        normalized.status === 500
          ? 'Não foi possível alterar. Verifique a senha atual e tente novamente.'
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
        <AppText variant="headlineSmall">Alterar senha</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          Use ao menos 8 caracteres. Você continuará conectado neste dispositivo.
        </AppText>
      </View>

      {error ? <Banner tone="error" message={error} /> : null}

      <TextField
        label="Senha atual"
        value={senhaAtual}
        onChangeText={setSenhaAtual}
        placeholder="Sua senha atual"
        secureToggle
        autoCapitalize="none"
      />
      <TextField
        label="Nova senha"
        value={novaSenha}
        onChangeText={setNovaSenha}
        placeholder="Nova senha"
        helper="Mínimo de 8 caracteres."
        secureToggle
        autoCapitalize="none"
      />
      <TextField
        label="Confirmar nova senha"
        value={confirmar}
        onChangeText={setConfirmar}
        placeholder="Repita a nova senha"
        secureToggle
        autoCapitalize="none"
      />

      <Button
        title="Salvar nova senha"
        size="lg"
        fullWidth
        loading={changePassword.isPending}
        onPress={save}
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
});
