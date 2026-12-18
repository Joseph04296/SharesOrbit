import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useReducedMotion } from '@/hooks/useReducedMotion';

interface OrbitVisualProps {
  /** Square size of the composition. */
  size?: number;
}

/**
 * Brand-led orbital composition built from SVG shapes and native Animated
 * transforms. No image assets: the "investment ecosystem" is suggested through
 * rings, nodes, and small market-inspired marks.
 */
export function OrbitVisual({ size = 320 }: OrbitVisualProps) {
  const reduceMotion = useReducedMotion();
  const [spinA] = useState(() => new Animated.Value(0));
  const [spinB] = useState(() => new Animated.Value(0));
  const [spinC] = useState(() => new Animated.Value(0));
  const [float] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [drift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) {
      spinA.setValue(0);
      spinB.setValue(0);
      spinC.setValue(0);
      float.setValue(0);
      pulse.setValue(0);
      drift.setValue(0);
      return;
    }

    const loop = (value: Animated.Value, duration: number, toValue = 1) =>
      Animated.loop(
        Animated.timing(value, {
          toValue,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const driftLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const a = loop(spinA, 28000);
    const b = loop(spinB, 36000);
    const c = loop(spinC, 22000);
    a.start();
    b.start();
    c.start();
    floatLoop.start();
    pulseLoop.start();
    driftLoop.start();

    return () => {
      a.stop();
      b.stop();
      c.stop();
      floatLoop.stop();
      pulseLoop.stop();
      driftLoop.stop();
    };
  }, [drift, float, pulse, reduceMotion, spinA, spinB, spinC]);

  const rotateA = spinA.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const rotateB = spinB.interpolate({ inputRange: [0, 1], outputRange: ['360deg', '0deg'] });
  const rotateC = spinC.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const floatY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });
  const floatYSoft = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 6] });
  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] });

  const c = size / 2;
  const rOuter = size * 0.44;
  const rMid = size * 0.33;
  const rInner = size * 0.22;

  return (
    <View style={[styles.wrap, { width: size, height: size }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* Soft ambient glows */}
      <Animated.View
        style={[
          styles.glow,
          {
            width: size * 0.56,
            height: size * 0.56,
            borderRadius: size * 0.28,
            backgroundColor: 'rgba(0, 191, 165, 0.10)',
            transform: [{ scale: pulseScale }],
            opacity: pulseOpacity,
          },
        ]}
      />
      <View
        style={[
          styles.glow,
          {
            width: size * 0.28,
            height: size * 0.28,
            borderRadius: size * 0.14,
            backgroundColor: 'rgba(117, 247, 255, 0.07)',
            top: size * 0.18,
            left: size * 0.58,
          },
        ]}
      />

      {/* Outer orbital ring */}
      <Animated.View style={[styles.ringLayer, { transform: [{ rotate: rotateA }] }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={c} cy={c} r={rOuter} stroke="rgba(255,255,255,0.10)" strokeWidth={1} fill="none" />
          <Circle cx={c} cy={c} r={rOuter} stroke="rgba(0,232,186,0.18)" strokeWidth={1} fill="none" strokeDasharray="6 10" />
          {/* Nodes on outer ring */}
          <Circle cx={c + rOuter} cy={c} r={4.5} fill="#00E8BA" />
          <Circle cx={c - rOuter * 0.5} cy={c - rOuter * 0.866} r={3.5} fill="#75F7FF" />
          <Circle cx={c - rOuter * 0.35} cy={c + rOuter * 0.937} r={3} fill="#2DD4B8" />
          <Circle cx={c + rOuter * 0.92} cy={c - rOuter * 0.39} r={2.5} fill="rgba(160,185,181,0.8)" />
        </Svg>
      </Animated.View>

      {/* Middle orbital ring (tilted ellipse feel via scale) */}
      <Animated.View style={[styles.ringLayer, { transform: [{ rotate: rotateB }] }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={c} cy={c} r={rMid} stroke="rgba(0,232,186,0.35)" strokeWidth={1} fill="none" />
          <Circle cx={c} cy={c} r={rMid} stroke="#00E8BA" strokeWidth={1.2} fill="none" strokeDasharray="28 18 6 18" />
          {/* Nodes on middle ring */}
          <Circle cx={c} cy={c - rMid} r={5} fill="#2DD4B8" />
          <Circle cx={c} cy={c - rMid} r={9} fill="rgba(45,212,184,0.12)" />
          <Circle cx={c + rMid * 0.94} cy={c + rMid * 0.34} r={3.5} fill="#FFFFFF" />
          <Circle cx={c - rMid * 0.87} cy={c + rMid * 0.5} r={3} fill="#75F7FF" />
        </Svg>
      </Animated.View>

      {/* Inner orbital ring */}
      <Animated.View style={[styles.ringLayer, { transform: [{ rotate: rotateC }] }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={c} cy={c} r={rInner} stroke="rgba(255,255,255,0.10)" strokeWidth={1} fill="none" />
          <Circle cx={c} cy={c} r={rInner} stroke="rgba(117,247,255,0.28)" strokeWidth={1} fill="none" strokeDasharray="3 7" />
          <Circle cx={c - rInner} cy={c} r={3.5} fill="#00E8BA" />
          <Circle cx={c + rInner * 0.6} cy={c + rInner * 0.8} r={2.5} fill="#A0B9B5" />
        </Svg>
      </Animated.View>

      {/* Static connection arcs / market accents */}
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={styles.ringLayer}>
        <Defs>
          <LinearGradient id="arc" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#00E8BA" stopOpacity="0" />
            <Stop offset="0.5" stopColor="#2DD4B8" stopOpacity="0.9" />
            <Stop offset="1" stopColor="#75F7FF" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {/* Accent arc on outer ring */}
        <Path
          d={describeArc(c, c, rOuter, -55, 35)}
          stroke="url(#arc)"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
        {/* Accent arc on middle ring */}
        <Path
          d={describeArc(c, c, rMid, 140, 210)}
          stroke="rgba(117,247,255,0.55)"
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>

      {/* Central symbol */}
      <Animated.View style={[styles.centerLayer, { transform: [{ translateY: floatY }] }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Core glow ring */}
          <Circle cx={c} cy={c} r={size * 0.145} fill="rgba(0,232,186,0.08)" />
          <Circle cx={c} cy={c} r={size * 0.145} stroke="rgba(45,212,184,0.45)" strokeWidth={1} fill="none" />
          <Circle cx={c} cy={c} r={size * 0.105} fill="#1A1B1C" stroke="#00E8BA" strokeWidth={1.5} />
          {/* Abstract orbit mark inside core */}
          <Circle cx={c} cy={c} r={size * 0.058} stroke="#2DD4B8" strokeWidth={1.4} fill="none" />
          <Path
            d={describeArc(c, c, size * 0.058, -40, 140)}
            stroke="#75F7FF"
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
          />
          <Circle cx={c + size * 0.058 * Math.cos((-40 * Math.PI) / 180)} cy={c + size * 0.058 * Math.sin((-40 * Math.PI) / 180)} r={3.2} fill="#2DD4B8" />
          <Circle cx={c} cy={c} r={3.5} fill="#FFFFFF" />
        </Svg>
      </Animated.View>

      {/* Floating market-inspired elements */}
      <Animated.View style={[styles.ringLayer, { transform: [{ translateY: floatYSoft }] }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Mini rising bars (top right) */}
          <G opacity={0.9}>
            <Rect x={c + rOuter * 0.52} y={c - rOuter * 0.78} width={5} height={10} rx={1.5} fill="rgba(0,232,186,0.35)" />
            <Rect x={c + rOuter * 0.52 + 8} y={c - rOuter * 0.78 - 6} width={5} height={16} rx={1.5} fill="rgba(45,212,184,0.55)" />
            <Rect x={c + rOuter * 0.52 + 16} y={c - rOuter * 0.78 - 14} width={5} height={24} rx={1.5} fill="#00E8BA" />
          </G>

          {/* Small trend line (bottom left) */}
          <G opacity={0.85}>
            <Path
              d={`M ${c - rOuter * 0.88} ${c + rOuter * 0.28} L ${c - rOuter * 0.76} ${c + rOuter * 0.18} L ${c - rOuter * 0.66} ${c + rOuter * 0.24} L ${c - rOuter * 0.54} ${c + rOuter * 0.1} L ${c - rOuter * 0.44} ${c + rOuter * 0.14}`}
              stroke="#75F7FF"
              strokeWidth={1.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle cx={c - rOuter * 0.44} cy={c + rOuter * 0.14} r={2.5} fill="#75F7FF" />
          </G>

          {/* Diamond / opportunity marker */}
          <G transform={`translate(${c + rOuter * 0.7}, ${c + rOuter * 0.55})`}>
            <Path d="M 0 -7 L 6 0 L 0 7 L -6 0 Z" fill="rgba(45,212,184,0.12)" stroke="#2DD4B8" strokeWidth={1} />
            <Circle cx={0} cy={0} r={1.8} fill="#2DD4B8" />
          </G>

          {/* Small plus sparkle */}
          <G transform={`translate(${c - rOuter * 0.62}, ${c - rOuter * 0.62})`} opacity={0.9}>
            <Path d="M 0 -6 L 0 6 M -6 0 L 6 0" stroke="#A0B9B5" strokeWidth={1.2} strokeLinecap="round" />
          </G>

          {/* Tiny dots */}
          <Circle cx={c + rOuter * 0.18} cy={c - rOuter * 0.96} r={2} fill="rgba(117,247,255,0.7)" />
          <Circle cx={c - rOuter * 0.15} cy={c + rOuter * 0.98} r={1.8} fill="rgba(0,232,186,0.55)" />
          <Circle cx={c + rOuter * 0.95} cy={c + rOuter * 0.05} r={1.5} fill="rgba(160,185,181,0.7)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  centerLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  glow: {
    position: 'absolute',
  },
});
