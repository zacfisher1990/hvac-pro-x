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

const ImpedanceCalculatorTab = ({ 
  reactanceType,
  setReactanceType,
  resistance, 
  setResistance, 
  reactance, 
  setReactance,
  result,
  isDarkMode
}) => {
  const theme = getTheme(isDarkMode);
  const styles = getStyles(isDarkMode, theme);

  const reactanceTypeOptions = [
    { value: 'inductive', label: 'Inductive (XL)' },
    { value: 'capacitive', label: 'Capacitive (XC)' }
  ];

  return (
    <>
      {/* Circuit Parameters */}
      <Section 
        title="Circuit Parameters" 
        icon={Zap} 
        color={theme.green}
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputGrid}>
          <InputGroup label="Reactance Type" isDarkMode={isDarkMode}>
            <Select 
              value={reactanceType} 
              onValueChange={setReactanceType}
              isDarkMode={isDarkMode}
              options={reactanceTypeOptions}
            />
          </InputGroup>

          <InputGroup label="Resistance (R)" isDarkMode={isDarkMode}>
            <Input 
              keyboardType="numeric"
              value={resistance} 
              onChangeText={setResistance}
              placeholder="Enter resistance"
              isDarkMode={isDarkMode}
              unit="Ω"
            />
          </InputGroup>

          <InputGroup 
            label="Reactance (X)" 
            helpText={reactanceType === 'inductive' ? 'XL (inductive)' : 'XC (capacitive)'}
            isDarkMode={isDarkMode}
          >
            <Input 
              keyboardType="numeric"
              value={reactance} 
              onChangeText={setReactance}
              placeholder="Enter reactance"
              isDarkMode={isDarkMode}
              unit="Ω"
            />
          </InputGroup>
        </View>
      </Section>

      {/* Results */}
      {result && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultGrid}>
            <ResultCard
              label="Impedance (Z)"
              value={result.impedance}
              unit="Ohms (Ω)"
              color={theme.green}
              variant="prominent"
              isDarkMode={isDarkMode}
            />
            
            <ResultCard
              label="Phase Angle (θ)"
              value={`${result.angle}°`}
              unit={result.type === 'inductive' ? 'Current Lags' : 'Current Leads'}
              color={theme.purple}
              variant="prominent"
              isDarkMode={isDarkMode}
            />
          </View>

          {/* Calculation Details */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="Calculation Details">
            <View style={styles.detailsContainer}>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Formula: </Text>
                Z = √(R² + X²)
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Resistance (R): </Text>
                {result.resistance} Ω
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Reactance (X): </Text>
                {result.reactance} Ω
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Type: </Text>
                {result.type === 'inductive' ? 'Inductive' : 'Capacitive'}
              </Text>
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Phase Relationship: </Text>
                {result.type === 'inductive' ? 'Current lags voltage' : 'Current leads voltage'}
              </Text>
            </View>
          </InfoBox>

          {/* About Impedance */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="About Impedance">
            <View style={styles.detailsContainer}>
              <Text style={styles.bulletText}>• Impedance (Z) is the total opposition to current flow in AC circuits</Text>
              <Text style={styles.bulletText}>• It combines both resistance (R) and reactance (X)</Text>
              <Text style={styles.bulletText}>• Phase angle indicates the relationship between voltage and current</Text>
              <Text style={styles.bulletText}>
                • In {result.type === 'inductive' ? 'inductive' : 'capacitive'} circuits, current {result.type === 'inductive' ? 'lags' : 'leads'} voltage
              </Text>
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
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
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

export default ImpedanceCalculatorTab;