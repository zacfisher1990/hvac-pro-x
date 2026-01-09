import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Palette, Zap, Info } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';

const voltageSystemOptions = [
  { value: '120/208', label: '120/208V System' },
  { value: '277/480', label: '277/480V System' }
];

const PhaseColorCalculator = ({ isDarkMode = false }) => {
  const [voltageSystem, setVoltageSystem] = useState('120/208');
  const [circuitNumber, setCircuitNumber] = useState('');

  const colors = isDarkMode ? 
    { text: '#f9fafb', subtext: '#9ca3af' } : 
    { text: '#111827', subtext: '#6b7280' };

  const phaseColors = {
    '120/208': {
      A: { name: 'Black', hex: '#000000', textColor: '#ffffff' },
      B: { name: 'Red', hex: '#dc2626', textColor: '#ffffff' },
      C: { name: 'Blue', hex: '#2563eb', textColor: '#ffffff' }
    },
    '277/480': {
      A: { name: 'Brown', hex: '#92400e', textColor: '#ffffff' },
      B: { name: 'Orange', hex: '#ea580c', textColor: '#ffffff' },
      C: { name: 'Yellow', hex: '#facc15', textColor: '#000000' }
    }
  };

  const getPhaseFromCircuit = (circuitNum) => {
    if (!circuitNum || circuitNum < 1) return null;
    const num = parseInt(circuitNum);
    const position = Math.ceil(num / 2) - 1;
    const phaseIndex = position % 3;
    const phaseMap = ['A', 'B', 'C'];
    return phaseMap[phaseIndex];
  };

  const phase = getPhaseFromCircuit(circuitNumber);
  const colorInfo = phase ? phaseColors[voltageSystem][phase] : null;

  const getPanelLayout = () => {
    const layout = [];
    for (let i = 1; i <= 42; i += 2) {
      const leftPhase = getPhaseFromCircuit(i);
      const rightPhase = getPhaseFromCircuit(i + 1);
      layout.push({
        left: { num: i, phase: leftPhase },
        right: { num: i + 1, phase: rightPhase }
      });
    }
    return layout;
  };

  const panelLayout = getPanelLayout();

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Voltage System Selection */}
      <Section 
        title="Voltage System" 
        icon={Zap} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <InputGroup label="System Type" isDarkMode={isDarkMode}>
          <Select
            value={voltageSystem}
            onValueChange={setVoltageSystem}
            options={voltageSystemOptions}
            isDarkMode={isDarkMode}
          />
        </InputGroup>

        {/* Phase Color Legend */}
        <InfoBox type="info" isDarkMode={isDarkMode} title="Phase Colors">
          <View style={styles.phaseColorLegend}>
            {Object.entries(phaseColors[voltageSystem]).map(([phaseKey, color]) => (
              <View key={phaseKey} style={styles.phaseColorItem}>
                <View style={[
                  styles.colorSwatch,
                  { backgroundColor: color.hex }
                ]} />
                <Text style={{ color: colors.text }}>
                  Phase {phaseKey}: {color.name}
                </Text>
              </View>
            ))}
          </View>
        </InfoBox>
      </Section>

      {/* Circuit Number Input */}
      <Section 
        title="Circuit Number" 
        icon={Palette} 
        color="#8b5cf6" 
        isDarkMode={isDarkMode}
      >
        <InputGroup 
          label="Enter Circuit Number" 
          helpText="Enter the circuit breaker number from the panel"
          isDarkMode={isDarkMode}
        >
          <Input
            value={circuitNumber}
            onChangeText={setCircuitNumber}
            placeholder="1, 2, 3..."
            keyboardType="numeric"
            isDarkMode={isDarkMode}
          />
        </InputGroup>

        {/* Result Display */}
        {circuitNumber && phase && colorInfo && (
          <View style={[
            styles.resultDisplay,
            { backgroundColor: colorInfo.hex }
          ]}>
            <Text style={[styles.resultCircuitLabel, { color: colorInfo.textColor }]}>
              Circuit {circuitNumber} • Phase {phase}
            </Text>
            <Text style={[styles.resultColorName, { color: colorInfo.textColor }]}>
              {colorInfo.name}
            </Text>
            <Text style={[styles.resultSystemLabel, { color: colorInfo.textColor }]}>
              {voltageSystem}V System
            </Text>
          </View>
        )}
      </Section>

      {/* Panel Layout Reference */}
      <Section 
        title="Panel Layout Reference" 
        icon={Info} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        <View style={[styles.panelLayout, isDarkMode && styles.panelLayoutDark]}>
          {panelLayout.slice(0, 21).map((row, index) => (
            <View key={index} style={styles.panelRow}>
              <View style={[
                styles.circuitItem,
                styles.circuitItemLeft,
                circuitNumber == row.left.num && styles.circuitItemHighlight
              ]}>
                <Text style={[styles.circuitNumber, { color: colors.subtext }]}>
                  {row.left.num}
                </Text>
                <View style={[
                  styles.circuitColorBox,
                  { backgroundColor: phaseColors[voltageSystem][row.left.phase].hex }
                ]} />
              </View>

              <View style={[styles.panelDivider, isDarkMode && styles.panelDividerDark]} />

              <View style={[
                styles.circuitItem,
                styles.circuitItemRight,
                circuitNumber == row.right.num && styles.circuitItemHighlight
              ]}>
                <View style={[
                  styles.circuitColorBox,
                  { backgroundColor: phaseColors[voltageSystem][row.right.phase].hex }
                ]} />
                <Text style={[styles.circuitNumber, { color: colors.subtext }]}>
                  {row.right.num}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <InfoBox type="info" isDarkMode={isDarkMode} title="Standard Panel Pattern">
          <Text style={{ color: colors.text }}>
            Circuits follow A-B-C rotation down each side. Odd numbers on left, even on right.
          </Text>
        </InfoBox>
      </Section>

      {/* NEC Reference */}
      <InfoBox type="info" isDarkMode={isDarkMode} title="Color Code Reference">
        <Text style={{ color: colors.text }}>
          120/208V: Black (A) • Red (B) • Blue (C){'\n'}
          277/480V: Brown (A) • Orange (B) • Yellow (C){'\n'}
          Neutral: White/Gray • Ground: Green/Bare
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  phaseColorLegend: {
    gap: 12
  },
  phaseColorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  resultDisplay: {
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginTop: 12
  },
  resultCircuitLabel: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.8,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  resultColorName: {
    fontSize: 48,
    fontWeight: '700',
    lineHeight: 52
  },
  resultSystemLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 8
  },
  panelLayout: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 12
  },
  panelLayoutDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#2a2a2a'
  },
  panelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  circuitItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 4
  },
  circuitItemLeft: {
    justifyContent: 'flex-end',
    gap: 8
  },
  circuitItemRight: {
    justifyContent: 'flex-start',
    gap: 8
  },
  circuitItemHighlight: {
    backgroundColor: '#f3f4f6'
  },
  circuitNumber: {
    fontSize: 12,
    fontWeight: '600'
  },
  circuitColorBox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  panelDivider: {
    width: 2,
    height: '100%',
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8
  },
  panelDividerDark: {
    backgroundColor: '#2a2a2a'
  }
});

export default PhaseColorCalculator;