import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Radio } from 'lucide-react-native';
import { getTheme } from '../../../../constants/theme';
import { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from '../CalculatorLayout';

const ResonantFrequencyTab = ({ 
  inductance, 
  setInductance, 
  inductanceUnit, 
  setInductanceUnit,
  capacitance, 
  setCapacitance, 
  capacitanceUnit, 
  setCapacitanceUnit,
  result,
  isDarkMode
}) => {
  const theme = getTheme(isDarkMode);
  const styles = getStyles(isDarkMode, theme);

  const inductanceOptions = [
    { value: 'H', label: 'H' },
    { value: 'mH', label: 'mH' },
    { value: 'μH', label: 'μH' }
  ];

  const capacitanceOptions = [
    { value: 'F', label: 'F' },
    { value: 'μF', label: 'μF' },
    { value: 'nF', label: 'nF' },
    { value: 'pF', label: 'pF' }
  ];

  return (
    <>
      {/* LC Circuit Parameters */}
      <Section 
        title="LC Circuit Parameters" 
        icon={Radio} 
        color="#ec4899"
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputGrid}>
          <InputGroup label="Inductance" isDarkMode={isDarkMode}>
            <View style={styles.inputWithUnit}>
              <View style={styles.inputFlex}>
                <Input 
                  keyboardType="numeric"
                  value={inductance} 
                  onChangeText={setInductance}
                  placeholder="Enter value"
                  isDarkMode={isDarkMode}
                />
              </View>
              <View style={styles.selectFlex}>
                <Select 
                  value={inductanceUnit} 
                  onValueChange={setInductanceUnit}
                  isDarkMode={isDarkMode}
                  options={inductanceOptions}
                />
              </View>
            </View>
          </InputGroup>

          <InputGroup label="Capacitance" isDarkMode={isDarkMode}>
            <View style={styles.inputWithUnit}>
              <View style={styles.inputFlex}>
                <Input 
                  keyboardType="numeric"
                  value={capacitance} 
                  onChangeText={setCapacitance}
                  placeholder="Enter value"
                  isDarkMode={isDarkMode}
                />
              </View>
              <View style={styles.selectFlex}>
                <Select 
                  value={capacitanceUnit} 
                  onValueChange={setCapacitanceUnit}
                  isDarkMode={isDarkMode}
                  options={capacitanceOptions}
                />
              </View>
            </View>
          </InputGroup>
        </View>
      </Section>

      {/* Results */}
      {result && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultGrid}>
            <ResultCard
              label="Resonant Frequency (fr)"
              value={result.frequency}
              unit="Hz"
              color="#ec4899"
              variant="prominent"
              isDarkMode={isDarkMode}
            />
          </View>

          {/* Calculation Details */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="Calculation Details">
            <View style={styles.detailsContainer}>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Formula: </Text>
                fr = 1 / (2π√LC)
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Inductance: </Text>
                {result.inductance} {result.inductanceUnit}
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Capacitance: </Text>
                {result.capacitance} {result.capacitanceUnit}
              </Text>
              <Text style={[styles.detailText, { marginTop: 8 }]}>
                <Text style={styles.detailLabel}>At Resonance: </Text>
                XL = XC (reactances cancel out)
              </Text>
            </View>
          </InfoBox>

          {/* About Resonant Frequency */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="About Resonant Frequency">
            <View style={styles.detailsContainer}>
              <Text style={styles.bulletText}>• At resonance, inductive and capacitive reactances are equal (XL = XC)</Text>
              <Text style={styles.bulletText}>• Series LC circuit has minimum impedance at resonance</Text>
              <Text style={styles.bulletText}>• Parallel LC circuit has maximum impedance at resonance</Text>
              <Text style={styles.bulletText}>• The circuit behaves as purely resistive at resonant frequency</Text>
              <Text style={styles.bulletText}>• Used in radio tuning, filters, and oscillator circuits</Text>
            </View>
          </InfoBox>
        </Section>
      )}
    </>
  );
};

const getStyles = (isDarkMode, theme) => StyleSheet.create({
  inputGrid: {
    gap: 12,
  },
  inputWithUnit: {
    flexDirection: 'row',
    gap: 8,
  },
  inputFlex: {
    flex: 2,
  },
  selectFlex: {
    flex: 1,
  },
  resultGrid: {
    marginBottom: 12,
  },
  detailsContainer: {
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    color: theme.text,
  },
  detailLabel: {
    fontWeight: '600',
  },
  bulletText: {
    fontSize: 13,
    color: theme.text,
    marginBottom: 2,
  },
});

export default ResonantFrequencyTab;