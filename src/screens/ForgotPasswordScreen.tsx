import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppModal } from '../components/ui/AppModal';
import { AppText } from '../components/ui/AppText';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TextField } from '../components/ui/TextField';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ForgotPasswordScreen() {
  const navigation = useNavigation<Nav>();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const submit = () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Informe um e-mail válido.');
      return;
    }
    setError(null);
    setModalVisible(true);
  };

  return (
    <Screen keyboard header={<AppHeader variant="auth" />} contentContainerStyle={styles.content}>
      <Card variant="dark" padding={spacing.xl}>
        <AppText variant="bodyMedium" color={colors.onPrimary} align="center" style={styles.cardText}>
          A recuperação de senha por e-mail ainda não está disponível neste servidor. Se você já
          tem acesso à conta, altere a senha em Conta → Alterar senha.
        </AppText>
      </Card>

      <View style={styles.spacer} />

      <TextField
        label="E-mail"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          if (error) setError(null);
        }}
        placeholder="Exemplo: guisouza@gmail.com"
        helper="Use o e-mail cadastrado na sua conta."
        error={error}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        onClear={() => setEmail('')}
      />

      <View style={styles.footer}>
        <Button title="Enviar e-mail" size="lg" onPress={submit} style={styles.button} />
        <Button
          title="Voltar para entrar"
          variant="ghost"
          size="sm"
          onPress={() => navigation.navigate('Login')}
        />
      </View>

      <AppModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Recuperação indisponível"
        variant="dialog"
        footer={
          <>
            <Button
              title="Voltar ao login"
              size="sm"
              onPress={() => {
                setModalVisible(false);
                navigation.navigate('Login');
              }}
            />
          </>
        }
      >
        <AppText variant="bodyMedium" color={colors.textMuted}>
          O servidor do ERANITOR ainda não expõe um endpoint de recuperação de senha. Nada foi
          enviado para {email.trim() || 'seu e-mail'}.
        </AppText>
        <AppText variant="bodyMedium" color={colors.textMuted}>
          Se você esqueceu a senha, procure a instituição responsável pelo cadastro. Se ainda
          consegue entrar, use “Alterar senha” na tela de Conta.
        </AppText>
      </AppModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
  },
  cardText: {
    lineHeight: 22,
  },
  spacer: {
    height: 140,
  },
  footer: {
    marginTop: 120,
    alignItems: 'center',
    gap: spacing.md,
  },
  button: {
    minWidth: 180,
  },
});
