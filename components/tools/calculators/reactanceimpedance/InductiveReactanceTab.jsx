import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Zap } from 'lucide-react-native';
import { getTheme } from '../../../../constants/theme';
import { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from '../CalculatorLayout';

const InductiveReactanceTab = ({ 
  frequency, 
  setFrequency, 
  inductance, 
  setInductance, 
  inductanceUnit, 
  setInductanceUnit,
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

  return (
    <>
      {/* Circuit Parameters */}
      <Section 
        title="Circuit Parameters" 
        icon={Zap} 
        color={theme.blue}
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
        </View>
      </Section>

      {/* Results */}
      {result && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultGrid}>
            <ResultCard
              label="Inductive Reactance (XL)"
              value={result.reactance}
              unit="Ohms (Ω)"
              color={theme.blue}
              variant="prominent"
              isDarkMode={isDarkMode}
            />
          </View>

          {/* Calculation Details */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="Calculation Details">
            <View style={styles.detailsContainer}>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Formula: </Text>
                XL = 2πfL
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Frequency: </Text>
                {result.frequency} Hz
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Inductance: </Text>
                {result.inductance} {result.unit}
              </Text>
            </View>
          </InfoBox>

          {/* About Inductive Reactance */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="About Inductive Reactance">
            <View style={styles.detailsContainer}>
              <Text style={styles.bulletText}>• Inductive reactance increases with frequency</Text>
              <Text style={styles.bulletText}>• In AC circuits, inductors oppose changes in current</Text>
              <Text style={styles.bulletText}>• Current lags voltage by 90° in a pure inductor</Text>
              <Text style={styles.bulletText}>• XL is directly proportional to both frequency and inductance</Text>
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

export default InductiveReactanceTab;