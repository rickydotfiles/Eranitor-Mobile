import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors } from '../../theme/tokens';
import { fontFamily, type, type TypeVariant } from '../../theme/typography';

type Weight = 'regular' | 'medium' | 'bold' | 'black';

interface AppTextProps extends TextProps {
  variant?: TypeVariant;
  color?: string;
  weight?: Weight;
  align?: TextStyle['textAlign'];
  opacity?: number;
}

export function AppText({
  variant = 'bodyMedium',
  color = colors.onBackground,
  weight,
  align,
  opacity,
  style,
  children,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        type[variant],
        { color },
        weight ? { fontFamily: fontFamily[weight] } : null,
        align ? { textAlign: align } : null,
        opacity !== undefined ? { opacity } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}
