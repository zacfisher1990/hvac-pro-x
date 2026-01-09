import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Triangle, Info, CheckCircle, AlertTriangle, Zap, Calculator } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const calculationModes = [
  { value: 'from-kw-pf', label: 'From kW and Power Factor' },
  { value: 'from-kw-kvar', label: 'From kW and kVAR' },
  { value: 'from-kva-pf', label: 'From kVA and Power Factor' },
  { value: 'from-kva-kw', label: 'From kVA and kW' }
];

const reactiveTypeOptions = [
  { value: 'lagging', label: 'Lagging (Inductive - Most Common)' },
  { value: 'leading', label: 'Leading (Capacitive)' }
];

const PowerTriangleCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [calculationMode, setCalculationMode] = useState('from-kw-pf');
  const [kW, setKW] = useState('');
  const [kVAR, setKVAR] = useState('');
  const [kVA, setKVA] = useState('');
  const [powerFactor, setPowerFactor] = useState('');
  const [leadingLagging, setLeadingLagging] = useState('lagging');

  const colors = getColors(isDarkMode);

  const calculatePowerTriangle = () => {
    let realPower = 0;
    let reactivePower = 0;
    let apparentPower = 0;
    let pf = 0;
    let angle = 0;

    switch (calculationMode) {
      case 'from-kw-pf':
        if (!kW || !powerFactor) return null;
        realPower = parseFloat(kW);
        pf = parseFloat(powerFactor);
        apparentPower = realPower / pf;
        angle = Math.acos(pf) * (180 / Math.PI);
        reactivePower = apparentPower * Math.sin(Math.acos(pf));
        if (leadingLagging === 'leading') reactivePower = -reactivePower;
        break;

      case 'from-kw-kvar':
        if (!kW || !kVAR) return null;
        realPower = parseFloat(kW);
        reactivePower = parseFloat(kVAR);
        if (leadingLagging === 'leading') reactivePower = -Math.abs(reactivePower);
        apparentPower = Math.sqrt(Math.pow(realPower, 2) + Math.pow(reactivePower, 2));
        pf = realPower / apparentPower;
        angle = Math.atan(Math.abs(reactivePower) / realPower) * (180 / Math.PI);
        break;

      case 'from-kva-pf':
        if (!kVA || !powerFactor) return null;
        apparentPower = parseFloat(kVA);
        pf = parseFloat(powerFactor);
        realPower = apparentPower * pf;
        angle = Math.acos(pf) * (180 / Math.PI);
        reactivePower = apparentPower * Math.sin(Math.acos(pf));
        if (leadingLagging === 'leading') reactivePower = -reactivePower;
        break;

      case 'from-kva-kw':
        if (!kVA || !kW) return null;
        apparentPower = parseFloat(kVA);
        realPower = parseFloat(kW);
        if (realPower > apparentPower) return null;
        pf = realPower / apparentPower;
        angle = Math.acos(pf) * (180 / Math.PI);
        reactivePower = Math.sqrt(Math.pow(apparentPower, 2) - Math.pow(realPower, 2));
        if (leadingLagging === 'leading') reactivePower = -reactivePower;
        break;

      default:
        return null;
    }

    return {
      kW: realPower,
      kVAR: reactivePower,
      kVA: apparentPower,
      powerFactor: pf,
      angle: angle,
      isLeading: leadingLagging === 'leading'
    };
  };

  const results = calculatePowerTriangle();

  const getPowerFactorQuality = (pf) => {
    const absPF = Math.abs(pf);
    if (absPF >= 0.95) return { quality: 'Excellent', color: '#10b981' };
    if (absPF >= 0.90) return { quality: 'Good', color: '#3b82f6' };
    if (absPF >= 0.85) return { quality: 'Fair', color: '#f59e0b' };
    return { quality: 'Poor', color: '#ef4444' };
  };

  useImperativeHandle(ref, () => ({}));

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Calculation Mode Selection */}
      <Section 
        title="Calculation Mode" 
        icon={Calculator} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.radioGroup}>
          {calculationModes.map(mode => {
            const isActive = calculationMode === mode.value;
            return (
              <Pressable
                key={mode.value}
                onPress={() => setCalculationMode(mode.value)}
                style={[
                  styles.radioOption,
                  {
                    backgroundColor: isActive 
                      ? (isDarkMode ? 'rgba(59, 130, 246, 0.2)' : '#f0f9ff')
                      : 'transparent',
                    borderColor: isActive 
                      ? '#3b82f6' 
                      : colors.border
                  }
                ]}
              >
                <View style={[
                  styles.radioCircle,
                  { borderColor: isActive ? '#3b82f6' : colors.border }
                ]}>
                  {isActive && (
                    <View style={styles.radioCircleInner} />
                  )}
                </View>
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  {mode.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      {/* Input Values */}
      <Section 
        title="Input Values" 
        icon={Zap} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          {(calculationMode === 'from-kw-pf' || calculationMode === 'from-kw-kvar' || calculationMode === 'from-kva-kw') && (
            <View style={styles.inputItem}>
              <InputGroup label="Real Power (kW)" isDarkMode={isDarkMode}>
                <Input
                  value={kW}
                  onChangeText={setKW}
                  placeholder="Enter kW"
                  keyboardType="decimal-pad"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          )}

          {calculationMode === 'from-kw-kvar' && (
            <View style={styles.inputItem}>
              <InputGroup label="Reactive Power (kVAR)" isDarkMode={isDarkMode}>
                <Input
                  value={kVAR}
                  onChangeText={setKVAR}
                  placeholder="Enter kVAR"
                  keyboardType="decimal-pad"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          )}

          {(calculationMode === 'from-kva-pf' || calculationMode === 'from-kva-kw') && (
            <View style={styles.inputItem}>
              <InputGroup label="Apparent Power (kVA)" isDarkMode={isDarkMode}>
                <Input
                  value={kVA}
                  onChangeText={setKVA}
                  placeholder="Enter kVA"
                  keyboardType="decimal-pad"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          )}

          {(calculationMode === 'from-kw-pf' || calculationMode === 'from-kva-pf') && (
            <View style={styles.inputItem}>
              <InputGroup label="Power Factor" isDarkMode={isDarkMode}>
                <Input
                  value={powerFactor}
                  onChangeText={setPowerFactor}
                  placeholder="0.00 to 1.00"
                  keyboardType="decimal-pad"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          )}
        </View>

        <InputGroup 
          label="Reactive Power Type" 
          helpText="Inductive: Motors, transformers | Capacitive: Capacitor banks"
          isDarkMode={isDarkMode}
        >
          <Select
            value={leadingLagging}
            onValueChange={setLeadingLagging}
            options={reactiveTypeOptions}
            isDarkMode={isDarkMode}
          />
        </InputGroup>
      </Section>

      {/* Results */}
      {results && (
        <>
          <Section 
            title="Power Triangle Results" 
            icon={Triangle} 
            color="#f59e0b" 
            isDarkMode={isDarkMode}
          >
            <View style={styles.resultsGrid}>
              <ResultCard
                label="Real Power (kW)"
                value={results.kW.toFixed(2)}
                unit="Working Power"
                variant="subtle"
                isDarkMode={isDarkMode}
              />

              <ResultCard
                label="Reactive Power (kVAR)"
                value={Math.abs(results.kVAR).toFixed(2)}
                unit={results.isLeading ? 'Leading' : 'Lagging'}
                variant="subtle"
                isDarkMode={isDarkMode}
              />

              <ResultCard
                label="Apparent Power (kVA)"
                value={results.kVA.toFixed(2)}
                unit="Total Power"
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>

            <View style={styles.resultsRow}>
              <ResultCard
                label="Power Factor"
                value={results.powerFactor.toFixed(3)}
                unit={getPowerFactorQuality(results.powerFactor).quality}
                color={getPowerFactorQuality(results.powerFactor).color}
                isDarkMode={isDarkMode}
              />

              <ResultCard
                label="Phase Angle"
                value={results.angle.toFixed(1)}
                unit="degrees"
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
          </Section>

          <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Power Triangle Relationships">
            <Text style={{ color: colors.text }}>
              • kVA² = kW² + kVAR² (Pythagorean theorem){'\n'}
              • Power Factor = kW ÷ kVA = cos(θ){'\n'}
              • kVAR = kVA × sin(θ){'\n'}
              • {results.isLeading ? 
                'Leading PF: Current leads voltage (capacitive loads)' : 
                'Lagging PF: Current lags voltage (inductive loads - most common)'}
            </Text>
          </InfoBox>

          {results.powerFactor < 0.90 && (
            <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode} title="Low Power Factor Alert">
              <Text style={{ color: colors.text }}>
                Power factor below 0.90 may result in utility penalties and increased energy costs. 
                Consider power factor correction using {results.isLeading ? 'inductors (reactors)' : 'capacitor banks'} 
                to improve efficiency and reduce demand charges.
              </Text>
            </InfoBox>
          )}
        </>
      )}
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  radioGroup: {
    gap: 8
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioCircleInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6'
  },
  radioLabel: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    flexWrap: 'wrap'
  },
  inputItem: {
    flex: 1,
    minWidth: 150
  },
  resultsGrid: {
    gap: 12,
    marginBottom: 12
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 12
  }
});

export default PowerTriangleCalculator;