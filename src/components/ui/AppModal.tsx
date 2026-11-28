import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../../theme/tokens';
import { IconButton } from './IconButton';
import { AppText } from './AppText';

interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: 'sheet' | 'dialog';
  dismissable?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  scrollable?: boolean;
}

export function AppModal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  variant = 'sheet',
  dismissable = true,
  contentStyle,
  scrollable = false,
}: AppModalProps) {
  const insets = useSafeAreaInsets();
  const isSheet = variant === 'sheet';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={dismissable ? onClose : undefined}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={[styles.root, isSheet ? styles.rootSheet : styles.rootDialog]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            onPress={dismissable ? onClose : undefined}
            style={styles.scrim}
          />
          <View
            style={[
              styles.card,
              isSheet ? styles.sheet : styles.dialog,
              isSheet
                ? { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.sm }
                : null,
              contentStyle,
            ]}
          >
            {isSheet ? <View style={styles.grabber} /> : null}
            {title ? (
              <View style={styles.header}>
                <View style={styles.headerText}>
                  <AppText variant="titleLarge">{title}</AppText>
                  {subtitle ? (
                    <AppText variant="bodySmall" color={colors.textMuted}>
                      {subtitle}
                    </AppText>
                  ) : null}
                </View>
                <IconButton name="close" accessibilityLabel="Fechar" onPress={onClose} />
              </View>
            ) : null}

            {scrollable ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {children}
              </ScrollView>
            ) : (
              <View style={styles.body}>{children}</View>
            )}

            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: {
    flex: 1,
  },
  rootSheet: {
    justifyContent: 'flex-end',
  },
  rootDialog: {
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  card: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  sheet: {
    borderTopLeftRadius: radius.xxxl,
    borderTopRightRadius: radius.xxxl,
    maxHeight: '92%',
  },
  dialog: {
    borderRadius: radius.xxl,
    paddingTop: spacing.lg,
    maxHeight: '88%',
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.outlineVariant,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  body: {
    gap: spacing.md,
  },
  scrollContent: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.lg,
  },
});
