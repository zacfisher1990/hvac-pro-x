import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText, G, Path } from 'react-native-svg';

const ThreeWaySwitch = ({ isDarkMode = false, width = 360 }) => {
  const scale = width / 360;
  const height = 220 * scale;
  
  const colors = {
    background: isDarkMode ? '#1f2937' : '#ffffff',
    stroke: isDarkMode ? '#e5e5e5' : '#1f2937',
    fill: isDarkMode ? '#e5e5e5' : '#1f2937',
    text: isDarkMode ? '#e5e5e5' : '#1f2937',
    lampFill: isDarkMode ? '#1f2937' : '#ffffff',
  };

  const dotR = 4 * scale; // Connection dot radius
  const lampR = 18 * scale; // Lamp circle radius

  // Connection dot (filled circle)
  const Dot = ({ cx, cy }) => (
    <Circle
      cx={cx}
      cy={cy}
      r={dotR}
      fill={colors.fill}
    />
  );

  // Lamp symbol (circle with L inside and rays)
  const Lamp = ({ cx, cy }) => (
    <G>
      <Circle
        cx={cx}
        cy={cy}
        r={lampR}
        fill={colors.lampFill}
        stroke={colors.stroke}
        strokeWidth={1.5 * scale}
      />
      <SvgText
        x={cx}
        y={cy + 5 * scale}
        fontSize={14 * scale}
        fontWeight="600"
        fill={colors.text}
        textAnchor="middle"
      >
        L
      </SvgText>
      {/* Light rays */}
      <Line x1={cx - lampR - 4*scale} y1={cy - 8*scale} x2={cx - lampR - 10*scale} y2={cy - 14*scale} stroke={colors.stroke} strokeWidth={1.5 * scale} />
      <Line x1={cx - lampR - 2*scale} y1={cy} x2={cx - lampR - 10*scale} y2={cy} stroke={colors.stroke} strokeWidth={1.5 * scale} />
      <Line x1={cx - lampR - 4*scale} y1={cy + 8*scale} x2={cx - lampR - 10*scale} y2={cy + 14*scale} stroke={colors.stroke} strokeWidth={1.5 * scale} />
    </G>
  );

  // Wire line
  const Wire = ({ x1, y1, x2, y2 }) => (
    <Line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={colors.stroke}
      strokeWidth={1.5 * scale}
    />
  );

  // Positions
  const leftMargin = 25 * scale;
  const hotLineY = 50 * scale;
  const neutralLineY = 180 * scale;
  const switchY = 95 * scale; // Bottom of switch position
  
  // Switch 1 position
  const sw1X = 80 * scale;
  // Switch 2 position  
  const sw2X = 175 * scale;
  // Lamps position
  const lamp1X = 280 * scale;
  const lampY = 115 * scale;

  // Traveler line Y positions
  const traveler1Y = hotLineY;
  const traveler2Y = hotLineY + 22 * scale;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Svg width={width} height={height} viewBox={`0 0 ${360 * scale} ${220 * scale}`}>
        
        {/* === HOT LINE (115V) === */}
        <Wire x1={leftMargin} y1={hotLineY} x2={sw1X} y2={hotLineY} />
        
        {/* 115V Label */}
        <SvgText
          x={leftMargin}
          y={hotLineY + 20 * scale}
          fontSize={10 * scale}
          fontWeight="600"
          fill={colors.text}
        >
          115 V
        </SvgText>

        {/* === SWITCH 1 === */}
        {/* Common terminal dot (top, on hot line) */}
        <Dot cx={sw1X} cy={hotLineY} />
        
        {/* Traveler terminal dots */}
        <Dot cx={sw1X + 25*scale} cy={traveler1Y} />
        <Dot cx={sw1X + 25*scale} cy={traveler2Y} />
        
        {/* Switch 1 toggle line (showing one position) */}
        <Wire x1={sw1X} y1={hotLineY} x2={sw1X + 25*scale} y2={traveler2Y} />
        
        {/* Common Terminal Label */}
        <SvgText
          x={sw1X - 5*scale}
          y={hotLineY - 20 * scale}
          fontSize={7 * scale}
          fill={colors.text}
        >
          COMMON
        </SvgText>
        <SvgText
          x={sw1X - 5*scale}
          y={hotLineY - 12 * scale}
          fontSize={7 * scale}
          fill={colors.text}
        >
          TERMINAL
        </SvgText>
        
        {/* Arrow pointing to common */}
        <Wire x1={sw1X + 2*scale} y1={hotLineY - 8*scale} x2={sw1X} y2={hotLineY - 5*scale} />
        
        {/* 3-WAY SW label */}
        <SvgText
          x={sw1X + 12*scale}
          y={switchY + 5 * scale}
          fontSize={9 * scale}
          fontWeight="500"
          fill={colors.text}
          textAnchor="middle"
        >
          3-WAY SW
        </SvgText>

        {/* === TRAVELER WIRES === */}
        {/* Traveler 1 (top) */}
        <Wire x1={sw1X + 25*scale} y1={traveler1Y} x2={sw2X} y2={traveler1Y} />
        <Dot cx={sw2X} cy={traveler1Y} />
        
        {/* Traveler 2 (bottom) */}
        <Wire x1={sw1X + 25*scale} y1={traveler2Y} x2={sw2X} y2={traveler2Y} />
        <Dot cx={sw2X} cy={traveler2Y} />

        {/* === SWITCH 2 === */}
        
        {/* Common terminal dot */}
        <Dot cx={sw2X + 25*scale} cy={traveler1Y} />
        
        {/* Switch 2 toggle line */}
        <Wire x1={sw2X} y1={traveler1Y} x2={sw2X + 25*scale} y2={traveler1Y} />
        
        {/* Common Terminal Label */}
        <SvgText
          x={sw2X + 18*scale}
          y={hotLineY - 20 * scale}
          fontSize={7 * scale}
          fill={colors.text}
        >
          COMMON
        </SvgText>
        <SvgText
          x={sw2X + 18*scale}
          y={hotLineY - 12 * scale}
          fontSize={7 * scale}
          fill={colors.text}
        >
          TERMINAL
        </SvgText>
        
        {/* Arrow pointing to common */}
        <Wire x1={sw2X + 22*scale} y1={hotLineY - 8*scale} x2={sw2X + 25*scale} y2={hotLineY - 5*scale} />
        
        {/* 3-WAY SW label */}
        <SvgText
          x={sw2X + 12*scale}
          y={switchY + 5 * scale}
          fontSize={9 * scale}
          fontWeight="500"
          fill={colors.text}
          textAnchor="middle"
        >
          3-WAY SW
        </SvgText>

        {/* === WIRE TO LAMP === */}
        {/* From switch 2 common to above lamp */}
        <Wire x1={sw2X + 25*scale} y1={traveler1Y} x2={lamp1X} y2={traveler1Y} />
        
        {/* Down to lamp */}
        <Wire x1={lamp1X} y1={traveler1Y} x2={lamp1X} y2={lampY - lampR} />
        
        {/* === LAMP === */}
        <Lamp cx={lamp1X} cy={lampY} />
        
        {/* LAMP label */}
        <SvgText
          x={lamp1X + 30*scale}
          y={lampY + 5*scale}
          fontSize={9 * scale}
          fontWeight="500"
          fill={colors.text}
        >
          LAMP
        </SvgText>

        {/* === NEUTRAL CONNECTION FROM LAMP === */}
        <Wire x1={lamp1X} y1={lampY + lampR} x2={lamp1X} y2={neutralLineY} />

        {/* === NEUTRAL LINE === */}
        <Wire x1={leftMargin} y1={neutralLineY} x2={lamp1X} y2={neutralLineY} />
        
        {/* NEUTRAL Label */}
        <SvgText
          x={leftMargin}
          y={neutralLineY - 8 * scale}
          fontSize={10 * scale}
          fontWeight="500"
          fill={colors.text}
        >
          NEUTRAL
        </SvgText>

        {/* === TITLE === */}
        <SvgText
          x={180 * scale}
          y={205 * scale}
          fontSize={12 * scale}
          fontWeight="700"
          fill={colors.text}
          textAnchor="middle"
        >
          TWO 3-WAY SWITCHES
        </SvgText>

      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 8,
  },
});

export default ThreeWaySwitch;