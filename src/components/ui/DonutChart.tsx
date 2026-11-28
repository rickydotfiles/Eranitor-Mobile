import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors } from '../../theme/tokens';

export interface DonutSegment {
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  trackColor?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function DonutChart({
  segments,
  size = 180,
  thickness = 36,
  trackColor = colors.primary,
  children,
  style,
  accessibilityLabel,
}: DonutChartProps) {
  const center = size / 2;
  const radiusValue = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radiusValue;
  const total = segments.reduce((acc, segment) => acc + Math.max(0, segment.value), 0);
  let accumulated = 0;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size }, styles.container, style]}
    >
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          <Circle
            cx={center}
            cy={center}
            r={radiusValue}
            stroke={trackColor}
            strokeWidth={thickness}
            fill="none"
          />
          {total > 0
            ? segments.map((segment, index) => {
                const ratio = Math.max(0, segment.value) / total;
                if (ratio <= 0) return null;
                const dash = Math.max(0, ratio * circumference - 1.5);
                const offset = -accumulated * circumference;
                accumulated += ratio;
                return (
                  <Circle
                    key={`${segment.color}-${index}`}
                    cx={center}
                    cy={center}
                    r={radiusValue}
                    stroke={segment.color}
                    strokeWidth={thickness}
                    strokeDasharray={[dash, Math.max(0, circumference - dash)]}
                    strokeDashoffset={offset}
                    fill="none"
                  />
                );
              })
            : null}
        </G>
      </Svg>
      {children ? <View style={styles.center}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
