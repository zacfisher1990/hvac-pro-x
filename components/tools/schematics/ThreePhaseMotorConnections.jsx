import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText, G } from 'react-native-svg';

const ThreePhaseMotorConnections = ({ isDarkMode = false, width = 360 }) => {
  const scale = width / 360;
  const height = 420 * scale;
  
  const colors = {
    background: isDarkMode ? '#1f2937' : '#ffffff',
    stroke: isDarkMode ? '#e5e5e5' : '#1f2937',
    fill: isDarkMode ? '#1f2937' : '#ffffff',
    text: isDarkMode ? '#e5e5e5' : '#1f2937',
    terminalFill: isDarkMode ? '#374151' : '#f3f4f6',
    terminalStroke: isDarkMode ? '#9ca3af' : '#374151',
  };

  const r = 12 * scale; // Terminal radius
  const boxW = 28 * scale;
  const boxH = 18 * scale;

  // Terminal circle component
  const Terminal = ({ cx, cy, label }) => (
    <G>
      <Circle
        cx={cx}
        cy={cy}
        r={r}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={1.5 * scale}
      />
      <SvgText
        x={cx}
        y={cy + 4 * scale}
        fontSize={11 * scale}
        fontWeight="600"
        fill={colors.text}
        textAnchor="middle"
      >
        {label}
      </SvgText>
    </G>
  );

  // Terminal box (T-1, T-2, T-3)
  const TerminalBox = ({ x, y, label }) => (
    <G>
      <Rect
        x={x - boxW/2}
        y={y - boxH/2}
        width={boxW}
        height={boxH}
        fill={colors.terminalFill}
        stroke={colors.terminalStroke}
        strokeWidth={1.5 * scale}
        rx={2 * scale}
      />
      <SvgText
        x={x}
        y={y + 4 * scale}
        fontSize={9 * scale}
        fontWeight="600"
        fill={colors.text}
        textAnchor="middle"
      >
        {label}
      </SvgText>
    </G>
  );

  // Vertical wire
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

  // Horizontal bridge between terminals
  const HBridge = ({ x1, x2, y }) => (
    <Line
      x1={x1}
      y1={y}
      x2={x2}
      y2={y}
      stroke={colors.stroke}
      strokeWidth={2 * scale}
    />
  );

  // Section positions
  const col1 = 90 * scale;  // Y or Star center
  const col2 = 270 * scale; // Delta center
  const colSpacing = 32 * scale;
  
  // Row positions for each section
  const highTitleY = 18 * scale;
  const highSubtitleY = 38 * scale;
  const highRow1 = 62 * scale;
  const highRow2 = 98 * scale;
  const highRow3 = 134 * scale;
  const highRow4 = 170 * scale; // Terminal boxes
  
  const lowTitleY = 210 * scale;
  const lowRow1 = 234 * scale;
  const lowRow2 = 270 * scale;
  const lowRow3 = 306 * scale;
  const lowRow4 = 342 * scale; // Terminal boxes

  // Column X positions for 3 columns
  const leftX = (col) => col - colSpacing;
  const centerX = (col) => col;
  const rightX = (col) => col + colSpacing;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Svg width={width} height={height} viewBox={`0 0 ${360 * scale} ${420 * scale}`}>
        
        {/* ============ Y OR STAR SECTION ============ */}
        <SvgText x={col1} y={highTitleY} fontSize={13 * scale} fontWeight="700" fill={colors.text} textAnchor="middle">
          Y OR STAR
        </SvgText>
        
        {/* --- HIGH VOLTAGE --- */}
        {/* Y High: 6-9, 5-8, 4-7 (vertical pairs), then separate 3-T3, 2-T2, 1-T1 */}
        <SvgText x={col1} y={highSubtitleY} fontSize={10 * scale} fontWeight="600" fill={colors.text} textAnchor="middle">
          HIGH VOLTAGE
        </SvgText>
        
        {/* Row 1: 6, 5, 4 */}
        <Terminal cx={leftX(col1)} cy={highRow1} label="6" />
        <Terminal cx={centerX(col1)} cy={highRow1} label="5" />
        <Terminal cx={rightX(col1)} cy={highRow1} label="4" />
        
        {/* Wires: 6-9, 5-8, 4-7 */}
        <Wire x1={leftX(col1)} y1={highRow1 + r} x2={leftX(col1)} y2={highRow2 - r} />
        <Wire x1={centerX(col1)} y1={highRow1 + r} x2={centerX(col1)} y2={highRow2 - r} />
        <Wire x1={rightX(col1)} y1={highRow1 + r} x2={rightX(col1)} y2={highRow2 - r} />
        
        {/* Row 2: 9, 8, 7 */}
        <Terminal cx={leftX(col1)} cy={highRow2} label="9" />
        <Terminal cx={centerX(col1)} cy={highRow2} label="8" />
        <Terminal cx={rightX(col1)} cy={highRow2} label="7" />
        
        {/* NO wires from row 2 to row 3 in Y high voltage */}
        
        {/* Row 3: 3, 2, 1 */}
        <Terminal cx={leftX(col1)} cy={highRow3} label="3" />
        <Terminal cx={centerX(col1)} cy={highRow3} label="2" />
        <Terminal cx={rightX(col1)} cy={highRow3} label="1" />
        
        {/* Wires: 3-T3, 2-T2, 1-T1 */}
        <Wire x1={leftX(col1)} y1={highRow3 + r} x2={leftX(col1)} y2={highRow4 - boxH/2} />
        <Wire x1={centerX(col1)} y1={highRow3 + r} x2={centerX(col1)} y2={highRow4 - boxH/2} />
        <Wire x1={rightX(col1)} y1={highRow3 + r} x2={rightX(col1)} y2={highRow4 - boxH/2} />
        
        {/* Terminal boxes: T-3, T-2, T-1 */}
        <TerminalBox x={leftX(col1)} y={highRow4} label="T-3" />
        <TerminalBox x={centerX(col1)} y={highRow4} label="T-2" />
        <TerminalBox x={rightX(col1)} y={highRow4} label="T-1" />


        {/* --- LOW VOLTAGE --- */}
        {/* Y Low: 6-5-4 bridged at top, then vertical chains 9-3-T3, 8-2-T2, 7-1-T1 */}
        
        <SvgText x={col1} y={lowTitleY} fontSize={10 * scale} fontWeight="600" fill={colors.text} textAnchor="middle">
          LOW VOLTAGE
        </SvgText>
        
        {/* Row 1: 6, 5, 4 with horizontal bridge across all three */}
        
        <Terminal cx={leftX(col1)} cy={lowRow1} label="6" />
        <Terminal cx={centerX(col1)} cy={lowRow1} label="5" />
        <Terminal cx={rightX(col1)} cy={lowRow1} label="4" />
        
        <HBridge x1={leftX(col1) + r} x2={centerX(col1) - r} y={lowRow1} />
        <HBridge x1={centerX(col1) + r} x2={rightX(col1) - r} y={lowRow1} />
        
        {/* Row 2: 9, 8, 7 */}
        <Terminal cx={leftX(col1)} cy={lowRow2} label="9" />
        <Terminal cx={centerX(col1)} cy={lowRow2} label="8" />
        <Terminal cx={rightX(col1)} cy={lowRow2} label="7" />
        
        {/* Wires down to row 3 */}
        <Wire x1={leftX(col1)} y1={lowRow2 + r} x2={leftX(col1)} y2={lowRow3 - r} />
        <Wire x1={centerX(col1)} y1={lowRow2 + r} x2={centerX(col1)} y2={lowRow3 - r} />
        <Wire x1={rightX(col1)} y1={lowRow2 + r} x2={rightX(col1)} y2={lowRow3 - r} />
        
        {/* Row 3: 3, 2, 1 */}
        <Terminal cx={leftX(col1)} cy={lowRow3} label="3" />
        <Terminal cx={centerX(col1)} cy={lowRow3} label="2" />
        <Terminal cx={rightX(col1)} cy={lowRow3} label="1" />
        
        {/* Wires down to terminal boxes */}
        <Wire x1={leftX(col1)} y1={lowRow3 + r} x2={leftX(col1)} y2={lowRow4 - boxH/2} />
        <Wire x1={centerX(col1)} y1={lowRow3 + r} x2={centerX(col1)} y2={lowRow4 - boxH/2} />
        <Wire x1={rightX(col1)} y1={lowRow3 + r} x2={rightX(col1)} y2={lowRow4 - boxH/2} />
        
        {/* Terminal boxes */}
        <TerminalBox x={leftX(col1)} y={lowRow4} label="T-3" />
        <TerminalBox x={centerX(col1)} y={lowRow4} label="T-2" />
        <TerminalBox x={rightX(col1)} y={lowRow4} label="T-1" />


        {/* ============ DELTA SECTION ============ */}
        <SvgText x={col2} y={highTitleY} fontSize={13 * scale} fontWeight="700" fill={colors.text} textAnchor="middle">
          DELTA
        </SvgText>
        
        {/* --- HIGH VOLTAGE --- */}
        {/* Delta High: vertical pairs 4-7, 9-6, 8-5 then 2-T2, 3-T3, 1-T1 */}
        {/* Layout: [4,9,6] row1, [8,5,7] row2, [2,3,1] row3 */}
        {/* Bridges: 4-9 on row1, 8-5 on row2 */}
        <SvgText x={col2} y={highSubtitleY} fontSize={10 * scale} fontWeight="600" fill={colors.text} textAnchor="middle">
          HIGH VOLTAGE
        </SvgText>
        
        {/* Row 1: 4, 9, 6 */}
        <Terminal cx={leftX(col2)} cy={highRow1} label="4" />
        <Terminal cx={centerX(col2)} cy={highRow1} label="9" />
        <Terminal cx={rightX(col2)} cy={highRow1} label="6" />
        {/* Bridge 4-7 */}

        {/* Vertical down from 4 to midpoint */}
<Wire x1={leftX(col2)} y1={highRow1 + r} x2={leftX(col2)} y2={(highRow1 + highRow2) / 2} />
{/* Horizontal across from left column to right column at midpoint */}
<Wire x1={leftX(col2)} y1={(highRow1 + highRow2) / 2} x2={rightX(col2)} y2={(highRow1 + highRow2) / 2} />
{/* Vertical up from midpoint to 7 */}
<Wire x1={rightX(col2)} y1={(highRow1 + highRow2) / 2} x2={rightX(col2)} y2={highRow2 - r} />

        {/* Bridge 9-6 */}
        <HBridge x1={centerX(col2) + r} x2={rightX(col2) - r} y={highRow1} />
        
        {/* Row 2: 8, 5, 7 */}
        <Terminal cx={leftX(col2)} cy={highRow2} label="8" />
        <Terminal cx={centerX(col2)} cy={highRow2} label="5" />
        <Terminal cx={rightX(col2)} cy={highRow2} label="7" />
        {/* Bridge 8-5 */}
        <HBridge x1={leftX(col2) + r} x2={centerX(col2) - r} y={highRow2} />
        
        {/* Row 3: 2, 3, 1 */}
        <Terminal cx={leftX(col2)} cy={highRow3} label="2" />
        <Terminal cx={centerX(col2)} cy={highRow3} label="3" />
        <Terminal cx={rightX(col2)} cy={highRow3} label="1" />
        
        {/* Wires to terminal boxes */}
        <Wire x1={leftX(col2)} y1={highRow3 + r} x2={leftX(col2)} y2={highRow4 - boxH/2} />
        <Wire x1={centerX(col2)} y1={highRow3 + r} x2={centerX(col2)} y2={highRow4 - boxH/2} />
        <Wire x1={rightX(col2)} y1={highRow3 + r} x2={rightX(col2)} y2={highRow4 - boxH/2} />
        
        {/* Terminal boxes: T-2, T-3, T-1 */}
        <TerminalBox x={leftX(col2)} y={highRow4} label="T-2" />
        <TerminalBox x={centerX(col2)} y={highRow4} label="T-3" />
        <TerminalBox x={rightX(col2)} y={highRow4} label="T-1" />


        {/* --- LOW VOLTAGE --- */}
        {/* Delta Low: 4-8-2-T2, 9-5-3-T3, 6-7-1-T1 - three vertical chains with all rows bridged */}
        <SvgText x={col2} y={lowTitleY} fontSize={10 * scale} fontWeight="600" fill={colors.text} textAnchor="middle">
          LOW VOLTAGE
        </SvgText>
        
        {/* Row 1: 4, 9, 6 with full bridge */}
        <Terminal cx={leftX(col2)} cy={lowRow1} label="4" />
        <Terminal cx={centerX(col2)} cy={lowRow1} label="9" />
        <Terminal cx={rightX(col2)} cy={lowRow1} label="6" />
        
        
        {/* Wires down */}
        <Wire x1={leftX(col2)} y1={lowRow1 + r} x2={leftX(col2)} y2={lowRow2 - r} />
        <Wire x1={centerX(col2)} y1={lowRow1 + r} x2={centerX(col2)} y2={lowRow2 - r} />
        <Wire x1={rightX(col2)} y1={lowRow1 + r} x2={rightX(col2)} y2={lowRow2 - r} />
        
        {/* Row 2: 8, 5, 7 with full bridge */}
        <Terminal cx={leftX(col2)} cy={lowRow2} label="8" />
        <Terminal cx={centerX(col2)} cy={lowRow2} label="5" />
        <Terminal cx={rightX(col2)} cy={lowRow2} label="7" />
        
        
        {/* Wires down */}
        <Wire x1={leftX(col2)} y1={lowRow2 + r} x2={leftX(col2)} y2={lowRow3 - r} />
        <Wire x1={centerX(col2)} y1={lowRow2 + r} x2={centerX(col2)} y2={lowRow3 - r} />
        <Wire x1={rightX(col2)} y1={lowRow2 + r} x2={rightX(col2)} y2={lowRow3 - r} />
        
        {/* Row 3: 2, 3, 1 with full bridge */}
        <Terminal cx={leftX(col2)} cy={lowRow3} label="2" />
        <Terminal cx={centerX(col2)} cy={lowRow3} label="3" />
        <Terminal cx={rightX(col2)} cy={lowRow3} label="1" />
        
        
        {/* Wires to terminal boxes */}
        <Wire x1={leftX(col2)} y1={lowRow3 + r} x2={leftX(col2)} y2={lowRow4 - boxH/2} />
        <Wire x1={centerX(col2)} y1={lowRow3 + r} x2={centerX(col2)} y2={lowRow4 - boxH/2} />
        <Wire x1={rightX(col2)} y1={lowRow3 + r} x2={rightX(col2)} y2={lowRow4 - boxH/2} />
        
        {/* Terminal boxes */}
        <TerminalBox x={leftX(col2)} y={lowRow4} label="T-2" />
        <TerminalBox x={centerX(col2)} y={lowRow4} label="T-3" />
        <TerminalBox x={rightX(col2)} y={lowRow4} label="T-1" />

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

export default ThreePhaseMotorConnections;