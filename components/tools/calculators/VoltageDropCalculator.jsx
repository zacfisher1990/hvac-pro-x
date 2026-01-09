import React, { useState, forwardRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Zap, Info, AlertTriangle, CheckCircle } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  Button
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const VoltageDropCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [voltage, setVoltage] = useState('');
  const [current, setCurrent] = useState('');
  const [distance, setDistance] = useState('');
  const [wireSize, setWireSize] = useState('12');
  const [phaseType, setPhaseType] = useState('single');
  const [conductorType, setConductorType] = useState('copper');
  const [powerFactor, setPowerFactor] = useState('1.0');

  const colors = getColors(isDarkMode);

  const circularMils = {
    '14': 4110,
    '12': 6530,
    '10': 10380,
    '8': 16510,
    '6': 26240,
    '4': 41740,
    '3': 52620,
    '2': 66360,
    '1': 83690,
    '1/0': 105600,
    '2/0': 133100,
    '3/0': 167800,
    '4/0': 211600,
    '250': 250000,
    '300': 300000,
    '350': 350000,
    '400': 400000,
    '500': 500000,
    '600': 600000,
    '750': 750000,
    '1000': 1000000
  };

  const kConstants = {
    copper: {
      dc: 10.8,
      ac: 12.9
    },
    aluminum: {
      dc: 17.4,
      ac: 21.2
    }
  };

  const calculateDrop = () => {
    if (!voltage || !current || !distance) return { drop: '0.00', percentage: '0.00', excessive: false };
    
    const V = parseFloat(voltage);
    const I = parseFloat(current);
    const L = parseFloat(distance);
    const CM = circularMils[wireSize];
    const PF = parseFloat(powerFactor);
    const K = kConstants[conductorType].ac;
    
    let voltageDrop;
    
    if (phaseType === 'single') {
      voltageDrop = (2 * K * I * L * PF) / CM;
    } else {
      voltageDrop = (1.732 * K * I * L * PF) / CM;
    }
    
    const percentage = (voltageDrop / V) * 100;
    const isExcessive = percentage > 3;
    
    return {
      drop: voltageDrop.toFixed(2),
      percentage: percentage.toFixed(2),
      excessive: isExcessive
    };
  };

  const result = calculateDrop();

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Circuit Parameters */}
        <Section 
          title="Circuit Parameters" 
          icon={Zap} 
          color="#3b82f6" 
          isDarkMode={isDarkMode}
        >
          {/* Row 1: System Type & Conductor */}
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="System Type" isDarkMode={isDarkMode}>
                <Select 
                  value={phaseType} 
                  onValueChange={setPhaseType}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'single', label: 'Single Phase' },
                    { value: 'three', label: 'Three Phase' }
                  ]}
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Conductor" isDarkMode={isDarkMode}>
                <Select 
                  value={conductorType} 
                  onValueChange={setConductorType}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'copper', label: 'Copper' },
                    { value: 'aluminum', label: 'Aluminum' }
                  ]}
                />
              </InputGroup>
            </View>
          </View>

          {/* Row 2: Voltage & Current */}
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="System Voltage" isDarkMode={isDarkMode}>
                <Input 
                  keyboardType="numeric" 
                  value={voltage} 
                  onChangeText={setVoltage}
                  placeholder="120, 240..."
                  isDarkMode={isDarkMode}
                  unit="V"
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Load Current" isDarkMode={isDarkMode}>
                <Input 
                  keyboardType="decimal-pad" 
                  value={current} 
                  onChangeText={setCurrent}
                  placeholder="Amps"
                  isDarkMode={isDarkMode}
                  unit="A"
                />
              </InputGroup>
            </View>
          </View>

          {/* Row 3: Distance & Wire Size */}
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="One-Way Distance" isDarkMode={isDarkMode}>
                <Input 
                  keyboardType="decimal-pad" 
                  value={distance} 
                  onChangeText={setDistance}
                  placeholder="Feet"
                  isDarkMode={isDarkMode}
                  unit="ft"
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Wire Size" isDarkMode={isDarkMode}>
                <Select 
                  value={wireSize} 
                  onValueChange={setWireSize}
                  isDarkMode={isDarkMode}
                  options={Object.keys(circularMils).map(size => {
                    const isKcmil = !size.includes('/') && parseInt(size) >= 250;
                    const unit = isKcmil ? 'kcmil' : 'AWG';
                    return {
                      value: size,
                      label: `${size} ${unit}`
                    };
                  })}
                />
              </InputGroup>
            </View>
          </View>

          {/* Row 4: Power Factor (single item) */}
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Power Factor" isDarkMode={isDarkMode}>
                <Select 
                  value={powerFactor} 
                  onValueChange={setPowerFactor}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: '1.0', label: '1.0 (Unity)' },
                    { value: '0.95', label: '0.95' },
                    { value: '0.9', label: '0.90' },
                    { value: '0.85', label: '0.85' },
                    { value: '0.8', label: '0.80' }
                  ]}
                />
              </InputGroup>
            </View>
            <View style={styles.inputHalf} />
          </View>
        </Section>

        {/* Results */}
        {voltage && current && distance && (
          <Section isDarkMode={isDarkMode}>
            <View style={styles.resultsGrid}>
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Voltage Drop"
                  value={result.drop}
                  unit="Volts"
                  color={result.excessive ? '#ef4444' : '#3b82f6'}
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
              
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Percentage Drop"
                  value={`${result.percentage}%`}
                  unit="Max: 3%"
                  color={result.excessive ? '#ef4444' : '#10b981'}
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>

            {/* Calculation Details */}
            <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Calculation Details">
              <View style={styles.detailsContainer}>
                <Text style={[styles.detailText, { color: colors.subtext }]}>
                  <Text style={[styles.boldText, { color: colors.text }]}>Formula:</Text> {phaseType === 'single' ? '2 × K × I × L × PF ÷ CM' : '1.732 × K × I × L × PF ÷ CM'}
                </Text>
                <Text style={[styles.detailText, { color: colors.subtext }]}>
                  <Text style={[styles.boldText, { color: colors.text }]}>K constant:</Text> {kConstants[conductorType].ac} ({conductorType} AC)
                </Text>
                <Text style={[styles.detailText, { color: colors.subtext }]}>
                  <Text style={[styles.boldText, { color: colors.text }]}>Circular mils:</Text> {circularMils[wireSize].toLocaleString()}
                </Text>
                <Text style={[styles.detailText, { color: colors.subtext }]}>
                  <Text style={[styles.boldText, { color: colors.text }]}>Power factor:</Text> {powerFactor}
                </Text>
                <Text style={[styles.detailText, { color: colors.subtext }]}>
                  <Text style={[styles.boldText, { color: colors.text }]}>System:</Text> {phaseType === 'single' ? 'Single' : 'Three'} phase
                </Text>
              </View>
            </InfoBox>

            {/* Status Message */}
            {result.excessive ? (
              <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
                <View>
                  <Text style={[styles.warningTitle, { color: colors.text }]}>
                    WARNING: Exceeds NEC 3% Limit
                  </Text>
                  <Text style={[styles.warningText, { color: colors.subtext }]}>
                    Consider using larger wire size to reduce voltage drop. Excessive voltage drop can cause equipment malfunction and reduced efficiency.
                  </Text>
                </View>
              </InfoBox>
            ) : (
              <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode}>
                <View>
                  <Text style={[styles.successTitle, { color: colors.text }]}>
                    Voltage drop is within NEC limits
                  </Text>
                  <Text style={[styles.successText, { color: colors.subtext }]}>
                    This circuit meets the NEC recommended 3% maximum voltage drop for branch circuits.
                  </Text>
                </View>
              </InfoBox>
            )}
          </Section>
        )}

        {/* NEC Guidelines */}
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.necTitle, { color: colors.text }]}>NEC Guidelines:</Text>
            <Text style={[styles.necText, { color: colors.subtext }]}>
              Branch circuits: 3% max • Feeders: 3% max • Combined: 5% max
            </Text>
          </View>
        </InfoBox>
      </CalculatorLayout>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  inputHalf: {
    flex: 1,
  },
  resultsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  resultHalf: {
    flex: 1,
    minWidth: 0,
  },
  detailsContainer: {
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    marginBottom: 4,
  },
  boldText: {
    fontWeight: '600',
  },
  warningTitle: {
    fontWeight: '600',
    marginBottom: 4,
    fontSize: 15,
  },
  warningText: {
    fontSize: 13,
  },
  successTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  successText: {
    fontSize: 13,
  },
  necTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  necText: {
    fontSize: 13,
  },
});

export default VoltageDropCalculator;