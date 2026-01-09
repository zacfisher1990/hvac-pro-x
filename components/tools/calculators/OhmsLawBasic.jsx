import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Info, Zap, Calculator } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';
import { Section, InputGroup, Input, ResultCard, InfoBox } from './CalculatorLayout';

const OhmsLawBasic = ({ isDarkMode }) => {
  const colors = getColors(isDarkMode);
  const [voltage, setVoltage] = useState('');
  const [current, setCurrent] = useState('');
  const [resistance, setResistance] = useState('');
  const [power, setPower] = useState('');
  const [basicResults, setBasicResults] = useState({ V: '', I: '', R: '', P: '' });

  useEffect(() => {
    calculateBasic();
  }, [voltage, current, resistance, power]);

  const calculateBasic = () => {
    const V = parseFloat(voltage) || 0;
    const I = parseFloat(current) || 0;
    const R = parseFloat(resistance) || 0;
    const P = parseFloat(power) || 0;

    const results = { V: '', I: '', R: '', P: '' };

    if (!voltage && I && R) {
      results.V = (I * R).toFixed(1);
    } else if (!voltage && P && I && I !== 0) {
      results.V = (P / I).toFixed(1);
    } else if (!voltage && P && R) {
      results.V = Math.sqrt(P * R).toFixed(1);
    } else if (voltage) {
      results.V = V.toFixed(1);
    }

    if (!current && V && R && R !== 0) {
      results.I = (V / R).toFixed(1);
    } else if (!current && P && V && V !== 0) {
      results.I = (P / V).toFixed(1);
    } else if (!current && P && R && R !== 0) {
      results.I = Math.sqrt(P / R).toFixed(1);
    } else if (current) {
      results.I = I.toFixed(1);
    }

    if (!resistance && V && I && I !== 0) {
      results.R = (V / I).toFixed(1);
    } else if (!resistance && V && P && P !== 0) {
      results.R = (V * V / P).toFixed(1);
    } else if (!resistance && P && I && I !== 0) {
      results.R = (P / (I * I)).toFixed(1);
    } else if (resistance) {
      results.R = R.toFixed(1);
    }

    if (!power && V && I) {
      results.P = (V * I).toFixed(1);
    } else if (!power && I && R) {
      results.P = (I * I * R).toFixed(1);
    } else if (!power && V && R && R !== 0) {
      results.P = (V * V / R).toFixed(1);
    } else if (power) {
      results.P = P.toFixed(1);
    }

    setBasicResults(results);
  };

  const clearBasic = () => {
    setVoltage('');
    setCurrent('');
    setResistance('');
    setPower('');
    setBasicResults({ V: '', I: '', R: '', P: '' });
  };

  const isVoltageDisabled = (current && resistance) || (current && power) || (resistance && power);
  const isCurrentDisabled = (voltage && resistance) || (voltage && power) || (resistance && power);
  const isResistanceDisabled = (voltage && current) || (voltage && power) || (current && power);
  const isPowerDisabled = (voltage && current) || (voltage && resistance) || (current && resistance);

  const styles = getStyles(isDarkMode, colors);

  return (
    <ScrollView>
      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.infoText, { color: colors.subtext }]}>
          Enter any 2 known values to calculate the remaining values
        </Text>
      </InfoBox>

      <Section 
        title="Enter Values" 
        icon={Zap} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputHalf}>
            <InputGroup label="Volts (E)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={voltage || basicResults.V}
                onChangeText={setVoltage}
                placeholder="Voltage"
                disabled={isVoltageDisabled}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>

          <View style={styles.inputHalf}>
            <InputGroup label="Amps (I)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={current || basicResults.I}
                onChangeText={setCurrent}
                placeholder="Current"
                disabled={isCurrentDisabled}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>

        <View style={styles.inputRow}>
          <View style={styles.inputHalf}>
            <InputGroup label="Ohms (R)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={resistance || basicResults.R}
                onChangeText={setResistance}
                placeholder="Resistance"
                disabled={isResistanceDisabled}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>

          <View style={styles.inputHalf}>
            <InputGroup label="Watts (P)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={power || basicResults.P}
                onChangeText={setPower}
                placeholder="Power"
                disabled={isPowerDisabled}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>

        <TouchableOpacity 
          onPress={clearBasic}
          style={styles.clearButton}
          activeOpacity={0.7}
        >
          <Text style={styles.clearButtonText}>Clear All</Text>
        </TouchableOpacity>
      </Section>

      {(basicResults.V || basicResults.I || basicResults.R || basicResults.P) && (
        <Section 
          title="Results" 
          icon={Calculator} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.resultGrid}>
            {basicResults.V && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Voltage"
                  value={basicResults.V}
                  unit="Volts"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {basicResults.I && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Current"
                  value={basicResults.I}
                  unit="Amps"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {basicResults.R && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Resistance"
                  value={basicResults.R}
                  unit="Ohms"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {basicResults.P && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Power"
                  value={basicResults.P}
                  unit="Watts"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
          </View>
        </Section>
      )}
    </ScrollView>
  );
};

const getStyles = (isDarkMode, colors) => StyleSheet.create({
  infoText: {
    fontSize: 14,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  inputHalf: {
    flex: 1,
  },
  clearButton: {
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  resultItem: {
    flex: 1,
    minWidth: '45%',
  },
});

export default OhmsLawBasic;