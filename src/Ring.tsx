import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useGlide } from './motion';
import { useColors } from './theme';

/** The calorie ring. It fills from the top; past 1, a dark second lap shows how far over. */
export function Ring({ part, size, width, children }: { part: number; size: number; width: number; children: ReactNode }) {
  const c = useColors();
  const now = useGlide(Math.min(2, Math.max(0, part)));
  const mid = size / 2, r = (size - width) / 2, around = 2 * Math.PI * r;
  const lap = (fill: number, stroke: string) => (fill > 0.002 ? (
    <Circle cx={mid} cy={mid} r={r} strokeWidth={width} fill="none" stroke={stroke} strokeLinecap="round"
      strokeDasharray={[around * Math.min(1, fill), around]} transform={`rotate(-90 ${mid} ${mid})`} />
  ) : null);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={mid} cy={mid} r={r} strokeWidth={width} fill="none" stroke={c.raised} />
        {lap(now, c.accent)}
        {lap(now - 1, c.ink)}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  );
}
