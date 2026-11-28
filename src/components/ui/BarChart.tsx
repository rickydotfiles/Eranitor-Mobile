import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius } from '../../theme/tokens';

interface BarChartProps {
  data: number[];
  height?: number;
  barColor?: string;
  minBarHeight?: number;
  gap?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function BarChart({
  data,
  height = 64,
  barColor = colors.secondary,
  minBarHeight = 6,
  gap = 6,
  style,
  accessibilityLabel,
}: BarChartProps) {
  const max = Math.max(1, ...data);
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, { height, gap }, style]}
    >
      {data.map((value, index) => {
        const barHeight = Math.max(minBarHeight, (Math.max(0, value) / max) * height);
        return (
          <View
            key={index}
            style={[
              styles.bar,
              {
                height: barHeight,
                backgroundColor: barColor,
                opacity: value <= 0 ? 0.35 : 1,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    width: '100%',
  },
  bar: {
    flex: 1,
    borderTopLeftRadius: radius.xs,
    borderTopRightRadius: radius.xs,
    minWidth: 6,
  },
});
