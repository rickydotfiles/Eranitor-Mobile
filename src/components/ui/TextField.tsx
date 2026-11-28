import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { fontFamily } from '../../theme/typography';
import { Icon } from '../Icon';
import { AppText } from './AppText';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  helper?: string;
  error?: string | null;
  required?: boolean;
  secureToggle?: boolean;
  onClear?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  right?: React.ReactNode;
}

export function TextField({
  label,
  helper,
  error,
  required,
  secureToggle,
  onClear,
  containerStyle,
  right,
  value,
  multiline,
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const showClear = Boolean(onClear) && Boolean(value) && !secureToggle && editable;
  const showEye = Boolean(secureToggle);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText variant="titleMedium" color={colors.primary} style={styles.label}>
          {label}
          {required ? <AppText color={colors.error}> *</AppText> : null}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputRow,
          multiline && styles.multilineRow,
          {
            borderBottomColor: error ? colors.error : focused ? colors.primary : colors.outline,
            borderBottomWidth: focused || error ? 2 : 1,
          },
        ]}
      >
        <TextInput
          {...rest}
          value={value}
          multiline={multiline}
          editable={editable}
          secureTextEntry={secureToggle ? !revealed : rest.secureTextEntry}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            { color: editable ? colors.primary : colors.textMuted },
          ]}
          accessibilityLabel={label}
        />

        {right}
        {showClear ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpar campo"
            onPress={onClear}
            hitSlop={10}
            style={styles.action}
          >
            <Icon name="close" size={18} color={colors.primary} />
          </Pressable>
        ) : null}
        {showEye ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Ocultar senha' : 'Mostrar senha'}
            onPress={() => setRevealed((current) => !current)}
            hitSlop={10}
            style={styles.action}
          >
            <Icon name={revealed ? 'eyeOff' : 'eye'} size={19} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText variant="bodySmall" color={colors.error} style={styles.helper}>
          {error}
        </AppText>
      ) : helper ? (
        <AppText variant="bodySmall" color={colors.textMuted} style={styles.helper}>
          {helper}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
  },
  multilineRow: {
    alignItems: 'flex-start',
    borderRadius: radius.sm,
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: spacing.sm,
    paddingHorizontal: 0,
  },
  multilineInput: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  action: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  helper: {
    marginTop: 6,
    marginLeft: 2,
  },
});
