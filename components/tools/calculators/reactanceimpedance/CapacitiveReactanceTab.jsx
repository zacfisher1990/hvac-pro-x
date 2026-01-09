import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Activity } from 'lucide-react-native';
import { getTheme } from '../../../../constants/theme';
import { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from '../CalculatorLayout';

const CapacitiveReactanceTab = ({ 
  frequency, 
  setFrequency, 
  capacitance, 
  setCapacitance, 
  capacitanceUnit, 
  setCapacitanceUnit,
  result,
  isDarkMode
}) => {
  const theme = getTheme(isDarkMode);
  const styles = getStyles(isDarkMode, theme);

  const capacitanceOptions = [
    { value: 'F', label: 'F' },
    { value: 'μF', label: 'μF' },
    { value: 'nF', label: 'nF' },
    { value: 'pF', label: 'pF' }
  ];

  return (
    <>
      {/* Circuit Parameters */}
      <Section 
        title="Circuit Parameters" 
        icon={Activity} 
        color={theme.amber}
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputGrid}>
          <InputGroup 
            label="Frequency" 
            helpText="Common: 50 Hz or 60 Hz"
            isDarkMode={isDarkMode}
          >
            <Input 
              keyboardType="numeric"
              value={frequency} 
              onChangeText={setFrequency}
              placeholder="Enter frequency"
              isDarkMode={isDarkMode}
              unit="Hz"
            />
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
              label="Capacitive Reactance (XC)"
              value={result.reactance}
              unit="Ohms (Ω)"
              color={theme.amber}
              variant="prominent"
              isDarkMode={isDarkMode}
            />
          </View>

          {/* Calculation Details */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="Calculation Details">
            <View style={styles.detailsContainer}>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Formula: </Text>
                XC = 1 / (2πfC)
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Frequency: </Text>
                {result.frequency} Hz
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Capacitance: </Text>
                {result.capacitance} {result.unit}
              </Text>
            </View>
          </InfoBox>

          {/* About Capacitive Reactance */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="About Capacitive Reactance">
            <View style={styles.detailsContainer}>
              <Text style={styles.bulletText}>• Capacitive reactance decreases with frequency</Text>
              <Text style={styles.bulletText}>• In AC circuits, capacitors oppose changes in voltage</Text>
              <Text style={styles.bulletText}>• Current leads voltage by 90° in a pure capacitor</Text>
              <Text style={styles.bulletText}>• XC is inversely proportional to both frequency and capacitance</Text>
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

export default CapacitiveReactanceTab;