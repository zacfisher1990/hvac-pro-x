import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Text as SvgText, G } from 'react-native-svg';

const FourWaySwitch = ({ isDarkMode = false, width = 360 }) => {
  const scale = width / 360;
  const height = 200 * scale;
  
  const colors = {
    background: isDarkMode ? '#1f2937' : '#ffffff',
    stroke: isDarkMode ? '#e5e5e5' : '#1f2937',
    fill: isDarkMode ? '#e5e5e5' : '#1f2937',
    text: isDarkMode ? '#e5e5e5' : '#1f2937',
    lampFill: isDarkMode ? '#1f2937' : '#ffffff',
  };

  const dotR = 4 * scale;
  const lampR = 16 * scale;

  // Connection dot (filled circle)
  const Dot = ({ cx, cy }) => (
    <Circle cx={cx} cy={cy} r={dotR} fill={colors.fill} />
  );

  // Lamp symbol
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
        fontSize={12 * scale}
        fontWeight="600"
        fill={colors.text}
        textAnchor="middle"
      >
        L
      </SvgText>
      {/* Light rays */}
      <Line x1={cx - lampR - 3*scale} y1={cy - 6*scale} x2={cx - lampR - 8*scale} y2={cy - 11*scale} stroke={colors.stroke} strokeWidth={1.5 * scale} />
      <Line x1={cx - lampR - 2*scale} y1={cy} x2={cx - lampR - 8*scale} y2={cy} stroke={colors.stroke} strokeWidth={1.5 * scale} />
      <Line x1={cx - lampR - 3*scale} y1={cy + 6*scale} x2={cx - lampR - 8*scale} y2={cy + 11*scale} stroke={colors.stroke} strokeWidth={1.5 * scale} />
    </G>
  );

  // Solid wire
  const Wire = ({ x1, y1, x2, y2 }) => (
    <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors.stroke} strokeWidth={1.5 * scale} />
  );

  // Dashed line (for alternate switch positions)
  const DashedWire = ({ x1, y1, x2, y2 }) => (
    <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors.stroke} strokeWidth={1.5 * scale} strokeDasharray={`${3*scale},${3*scale}`} />
  );

  // Positions
  const leftMargin = 15 * scale;
  const hotLineY = 45 * scale;
  const neutralLineY = 155 * scale;
  
  // Traveler Y positions
  const traveler1Y = hotLineY;
  const traveler2Y = hotLineY + 20 * scale;
  
  // Switch X positions
  const sw1X = 55 * scale;        // First 3-way
  const sw4wayX = 140 * scale;    // 4-way switch
  const sw2X = 225 * scale;       // Second 3-way
  
  // Lamp position
  const lampX = 310 * scale;
  const lampY = 100 * scale;

  // 4-way switch terminal spacing
  const sw4dotSpacing = 20 * scale;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Svg width={width} height={height} viewBox={`0 0 ${360 * scale} ${200 * scale}`}>
        
        {/* === HOT LINE (115V) === */}
        <Wire x1={leftMargin} y1={hotLineY} x2={sw1X} y2={hotLineY} />
        
        {/* 115V Label */}
        <SvgText x={leftMargin} y={hotLineY - 8 * scale} fontSize={9 * scale} fontWeight="600" fill={colors.text}>
          115 V
        </SvgText>

        {/* === FIRST 3-WAY SWITCH === */}
        {/* Common terminal dot */}
        <Dot cx={sw1X} cy={hotLineY} />
        
        {/* Traveler terminal dots */}
        <Dot cx={sw1X + 22*scale} cy={traveler1Y} />
        <Dot cx={sw1X + 22*scale} cy={traveler2Y} />
        
        {/* Switch toggle line (solid - current position) */}
        <Wire x1={sw1X} y1={hotLineY} x2={sw1X + 22*scale} y2={traveler2Y} />
        
        {/* Dashed line (alternate position) */}
        <DashedWire x1={sw1X} y1={hotLineY} x2={sw1X + 22*scale} y2={traveler1Y} />
        
        {/* Common Terminal Label */}
        <SvgText x={sw1X - 8*scale} y={hotLineY - 20 * scale} fontSize={6 * scale} fill={colors.text}>
          COMMON
        </SvgText>
        <SvgText x={sw1X - 8*scale} y={hotLineY - 13 * scale} fontSize={6 * scale} fill={colors.text}>
          TERMINAL
        </SvgText>
        <Wire x1={sw1X} y1={hotLineY - 8*scale} x2={sw1X} y2={hotLineY - 5*scale} />
        
        {/* 3-WAY SW label */}
        <SvgText x={sw1X + 10*scale} y={traveler2Y + 28 * scale} fontSize={8 * scale} fontWeight="500" fill={colors.text} textAnchor="middle">
          3-WAY SW
        </SvgText>

        {/* === TRAVELER WIRES TO 4-WAY === */}
        <Wire x1={sw1X + 22*scale} y1={traveler1Y} x2={sw4wayX} y2={traveler1Y} />
        <Wire x1={sw1X + 22*scale} y1={traveler2Y} x2={sw4wayX} y2={traveler2Y} />

        {/* === 4-WAY SWITCH === */}
        {/* Left side terminals */}
        <Dot cx={sw4wayX} cy={traveler1Y} />
        <Dot cx={sw4wayX} cy={traveler2Y} />
        
        {/* Right side terminals */}
        <Dot cx={sw4wayX + sw4dotSpacing} cy={traveler1Y} />
        <Dot cx={sw4wayX + sw4dotSpacing} cy={traveler2Y} />
        
        {/* 4-way internal connections - crossed pattern */}
        {/* Solid lines (current position - straight through) */}
        <Wire x1={sw4wayX} y1={traveler1Y} x2={sw4wayX + sw4dotSpacing} y2={traveler1Y} />
        <Wire x1={sw4wayX} y1={traveler2Y} x2={sw4wayX + sw4dotSpacing} y2={traveler2Y} />
        
        {/* Dashed lines (alternate position - crossed) */}
        <DashedWire x1={sw4wayX} y1={traveler1Y} x2={sw4wayX + sw4dotSpacing} y2={traveler2Y} />
        <DashedWire x1={sw4wayX} y1={traveler2Y} x2={sw4wayX + sw4dotSpacing} y2={traveler1Y} />
        
        {/* 4-WAY SW label */}
        <SvgText x={sw4wayX + sw4dotSpacing/2} y={traveler2Y + 28 * scale} fontSize={8 * scale} fontWeight="500" fill={colors.text} textAnchor="middle">
          4-WAY SW
        </SvgText>

        {/* === TRAVELER WIRES TO SECOND 3-WAY === */}
        <Wire x1={sw4wayX + sw4dotSpacing} y1={traveler1Y} x2={sw2X} y2={traveler1Y} />
        <Wire x1={sw4wayX + sw4dotSpacing} y1={traveler2Y} x2={sw2X} y2={traveler2Y} />

        {/* === SECOND 3-WAY SWITCH === */}
        {/* Traveler terminal dots */}
        <Dot cx={sw2X} cy={traveler1Y} />
        <Dot cx={sw2X} cy={traveler2Y} />
        
        {/* Common terminal dot */}
        <Dot cx={sw2X + 22*scale} cy={traveler1Y} />
        
        {/* Switch toggle line (solid - current position) */}
        <Wire x1={sw2X} y1={traveler1Y} x2={sw2X + 22*scale} y2={traveler1Y} />
        
        {/* Dashed line (alternate position) */}
        <DashedWire x1={sw2X} y1={traveler2Y} x2={sw2X + 22*scale} y2={traveler1Y} />
        
        {/* Common Terminal Label */}
        <SvgText x={sw2X + 15*scale} y={hotLineY - 20 * scale} fontSize={6 * scale} fill={colors.text}>
          COMMON
        </SvgText>
        <SvgText x={sw2X + 15*scale} y={hotLineY - 13 * scale} fontSize={6 * scale} fill={colors.text}>
          TERMINAL
        </SvgText>
        <Wire x1={sw2X + 22*scale} y1={hotLineY - 8*scale} x2={sw2X + 22*scale} y2={hotLineY - 5*scale} />
        
        {/* 3-WAY SW label */}
        <SvgText x={sw2X + 10*scale} y={traveler2Y + 28 * scale} fontSize={8 * scale} fontWeight="500" fill={colors.text} textAnchor="middle">
          3-WAY SW
        </SvgText>

        {/* === WIRE TO LAMP === */}
        <Wire x1={sw2X + 22*scale} y1={traveler1Y} x2={lampX} y2={traveler1Y} />
        <Wire x1={lampX} y1={traveler1Y} x2={lampX} y2={lampY - lampR} />
        
        {/* === LAMP === */}
        <Lamp cx={lampX} cy={lampY} />
        
        {/* LAMP label */}
        <SvgText x={lampX + 22*scale} y={lampY + 5*scale} fontSize={8 * scale} fontWeight="500" fill={colors.text}>
          LAMP
        </SvgText>

        {/* === NEUTRAL CONNECTION FROM LAMP === */}
        <Wire x1={lampX} y1={lampY + lampR} x2={lampX} y2={neutralLineY} />

        {/* === NEUTRAL LINE === */}
        <Wire x1={leftMargin} y1={neutralLineY} x2={lampX} y2={neutralLineY} />
        
        {/* NEUTRAL Label */}
        <SvgText x={leftMargin} y={neutralLineY - 8 * scale} fontSize={9 * scale} fontWeight="500" fill={colors.text}>
          NEUTRAL
        </SvgText>

        {/* === TITLE === */}
        <SvgText x={180 * scale} y={178 * scale} fontSize={10 * scale} fontWeight="700" fill={colors.text} textAnchor="middle">
          TWO 3-WAY SWITCHES
        </SvgText>
        <SvgText x={180 * scale} y={190 * scale} fontSize={10 * scale} fontWeight="700" fill={colors.text} textAnchor="middle">
          ONE 4-WAY SWITCH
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

export default FourWaySwitch;