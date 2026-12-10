import { useEffect, useId, useMemo, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

interface MiniSparklineProps {
  values: number[];
  width?: number;
  height?: number;
  positive?: boolean;
  animate?: boolean;
  bleed?: boolean;
  showFill?: boolean;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

function approximateLength(points: { x: number; y: number }[]) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return total;
}

export function MiniSparkline({
  values,
  width = 88,
  height = 36,
  positive = true,
  animate = true,
  bleed = false,
  showFill = false,
}: MiniSparklineProps) {
  const { colors } = useTheme();
  const [progress] = useState(() => new Animated.Value(animate ? 0 : 1));
  const gradientId = useId().replace(/:/g, '');

  const { d, areaD, length } = useMemo(() => {
    if (values.length < 2) return { d: '', areaD: '', length: 0 };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const padX = bleed ? 0 : 3;
    const padTop = bleed ? 4 : 3;
    const padBottom = bleed ? 0 : 3;
    const stepX = (width - padX * 2) / (values.length - 1);
    const pts = values.map((v, i) => {
      const x = padX + i * stepX;
      const y = padTop + (1 - (v - min) / range) * (height - padTop - padBottom);
      return { x, y };
    });
    const line = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const last = pts[pts.length - 1];
    const first = pts[0];
    const area = `${line} L ${last.x.toFixed(1)} ${height.toFixed(1)} L ${first.x.toFixed(1)} ${height.toFixed(1)} Z`;
    return { d: line, areaD: area, length: Math.max(1, approximateLength(pts)) };
  }, [values, width, height, bleed]);

  useEffect(() => {
    if (!animate || !d) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // strokeDashoffset is not natively driven on all platforms
    }).start();
  }, [animate, d, progress]);

  if (!d) return null;

  const stroke = positive ? colors.success.main : colors.error.main;
  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [length, 0],
  });
  const fillOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {showFill ? (
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={stroke} stopOpacity="0.28" />
            <Stop offset="1" stopColor={stroke} stopOpacity="0" />
          </LinearGradient>
        </Defs>
      ) : null}
      {showFill ? (
        <AnimatedPath d={areaD} fill={`url(#${gradientId})`} opacity={fillOpacity} />
      ) : null}
      <AnimatedPath
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${length} ${length}`}
        strokeDashoffset={animate ? strokeDashoffset : 0}
      />
    </Svg>
  );
}
