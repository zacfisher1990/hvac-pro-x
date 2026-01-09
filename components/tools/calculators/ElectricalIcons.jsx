import React from 'react';
import Svg, { Path, Line, Polygon } from 'react-native-svg';

/**
 * Grounding Symbol - The standard electrical ground symbol
 * Three horizontal lines decreasing in width
 */
export const GroundingIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* Vertical line down */}
    <Line 
      x1="12" y1="4" x2="12" y2="10" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Top horizontal line (widest) */}
    <Line 
      x1="5" y1="10" x2="19" y2="10" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Middle horizontal line */}
    <Line 
      x1="7" y1="14" x2="17" y2="14" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Bottom horizontal line (narrowest) */}
    <Line 
      x1="9" y1="18" x2="15" y2="18" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
  </Svg>
);

/**
 * Right Triangle - For power triangle calculations
 * Shows a proper right angle triangle with the right angle at bottom left
 */
export const RightTriangleIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* Triangle outline */}
    <Polygon
      points="4,20 4,6 20,20"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {/* Right angle indicator (small square in corner) */}
    <Path
      d="M4,16 L8,16 L8,20"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * 3-Point Saddle - Single hump for going over an obstacle
 * Used in conduit bending for crossing a single pipe/obstruction
 */
export const ThreePointSaddleIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* 3-point saddle shape - single peak */}
    <Path
      d="M2,18 L6,18 L9,8 L12,8 L15,8 L18,18 L22,18"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * 4-Point Saddle - Flat-top hump for going over a wider obstacle
 * Used in conduit bending for crossing wider obstructions
 */
export const FourPointSaddleIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* 4-point saddle shape - flat top plateau */}
    <Path
      d="M2,18 L5,18 L7,8 L17,8 L19,18 L22,18"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * Offset Bend - Zigzag shape for parallel offset
 * Used in conduit bending for moving conduit to a different plane
 */
export const OffsetBendIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* Offset bend shape */}
    <Path
      d="M2,18 L8,18 L16,6 L22,6"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * 90° Stub - Right angle bend
 * Used in conduit bending for stub-ups
 */
export const StubBendIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* 90 degree stub shape */}
    <Path
      d="M4,20 L4,10 Q4,6 8,6 L20,6"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * Earth Ground Symbol - Alternative ground symbol with earth element
 * Used sometimes for protective earth ground
 */
export const EarthGroundIcon = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {/* Vertical line down */}
    <Line 
      x1="12" y1="3" x2="12" y2="9" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Top horizontal line (widest) */}
    <Line 
      x1="5" y1="9" x2="19" y2="9" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Middle horizontal line */}
    <Line 
      x1="7" y1="13" x2="17" y2="13" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Bottom horizontal line (narrowest) */}
    <Line 
      x1="9" y1="17" x2="15" y2="17" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
    {/* Bottom point/earth */}
    <Line 
      x1="11" y1="20" x2="13" y2="20" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
    />
  </Svg>
);

/**
 * Conduit Bender - Hand bender tool icon
 * Simple side profile showing curved shoe and handle
 */
export const ConduitBenderIcon = ({ size = 24, color = 'currentColor' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Handle */}
    <Path
      d="M6 3 L6 12"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
    />
    {/* Bender shoe/head - curved part that bends the conduit */}
    <Path
      d="M6 12 Q6 18 12 20 L18 20"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Hook */}
    <Path
      d="M18 20 Q21 20 21 17"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </Svg>
);
// Back-to-Back 90° Icon - elongated U shape representing back-to-back 90s
export const BackToBackIcon = ({ size = 24, color = 'currentColor' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Elongated U shape - conduit going down, across, and back up */}
    <Path
      d="M6 4 L6 16 Q6 20 10 20 L14 20 Q18 20 18 16 L18 4"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export default {
  GroundingIcon,
  RightTriangleIcon,
  EarthGroundIcon,
  ThreePointSaddleIcon,
  FourPointSaddleIcon,
  OffsetBendIcon,
  StubBendIcon,
  ConduitBenderIcon,
  BackToBackIcon
};