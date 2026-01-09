import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Zap, Activity, Info, CheckCircle } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup
} from './CalculatorLayout';
import { getTheme } from '../../../constants/theme';

const ThreePhasePowerCalculator = ({ isDarkMode = false, onBack }) => {
  const [calculationMode, setCalculationMode] = useState('find-power');
  const [voltage, setVoltage] = useState('480');
  const [current, setCurrent] = useState('');
  const [powerFactor, setPowerFactor] = useState('0.85');
  const [power, setPower] = useState('');
  const [configuration, setConfiguration] = useState('line-to-line');
  const [efficiency, setEfficiency] = useState('');

  const theme = getTheme(isDarkMode);

  const calculate3Phase = () => {
    const V = parseFloat(voltage);
    const I = parseFloat(current);
    const PF = parseFloat(powerFactor);
    const P = parseFloat(power);
    const eff = efficiency ? parseFloat(efficiency) / 100 : 1;

    if (calculationMode === 'find-power') {
      if (!voltage || !current || !powerFactor) return null;
      
      // P = √3 × V × I × PF
      const kW = (Math.sqrt(3) * V * I * PF) / 1000;
      const kVA = (Math.sqrt(3) * V * I) / 1000;
      const kVAR = Math.sqrt(Math.pow(kVA, 2) - Math.pow(kW, 2));
      
      return {
        kW: kW,
        kVA: kVA,
        kVAR: kVAR,
        current: I,
        voltage: V,
        powerFactor: PF,
        amps: I
      };
    } else if (calculationMode === 'find-current') {
      if (!voltage || !power || !powerFactor) return null;
      
      // I = P / (√3 × V × PF)
      const amps = (P * 1000) / (Math.sqrt(3) * V * PF);
      const kVA = (Math.sqrt(3) * V * amps) / 1000;
      const kVAR = Math.sqrt(Math.pow(kVA, 2) - Math.pow(P, 2));
      
      return {
        kW: P,
        kVA: kVA,
        kVAR: kVAR,
        current: amps,
        voltage: V,
        powerFactor: PF,
        amps: amps
      };
    } else if (calculationMode === 'motor-power') {
      if (!power || !efficiency) return null;
      
      // Input power = Output power / Efficiency
      const inputKW = P / eff;
      const outputHP = P * 1.341; // Convert kW to HP
      
      // Estimate current (need voltage and PF)
      let amps = 0;
      if (voltage && powerFactor) {
        amps = (inputKW * 1000) / (Math.sqrt(3) * V * PF);
      }
      
      return {
        inputKW: inputKW,
        outputKW: P,
        outputHP: outputHP,
        efficiency: eff * 100,
        amps: amps,
        voltage: V,
        powerFactor: PF
      };
    }
    
    return null;
  };

  const results = calculate3Phase();

  // Calculation mode tabs
  const modeTabs = [
    { id: 'find-power', label: 'Find Power' },
    { id: 'find-current', label: 'Find Current' },
    { id: 'motor-power', label: 'Motor' }
  ];

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Calculation Mode Selection */}
        <Section 
          title="Calculation Mode" 
          icon={Activity} 
          color={theme.blue}
          isDarkMode={isDarkMode}
        >
          <TabGroup
            tabs={modeTabs}
            activeTab={calculationMode}
            onChange={setCalculationMode}
            isDarkMode={isDarkMode}
          />
        </Section>

        {/* Input Fields */}
        <Section 
          title="Input Values" 
          icon={Zap} 
          color={theme.amber}
          isDarkMode={isDarkMode}
        >
          {calculationMode === 'motor-power' ? (
            // Motor Power Mode
            <View>
              <View style={styles.gridContainer}>
                <InputGroup label="Output Power" isDarkMode={isDarkMode}>
                  <Input
                    keyboardType="decimal-pad"
                    value={power}
                    onChangeText={setPower}
                    placeholder="Rated output"
                    isDarkMode={isDarkMode}
                    unit="kW"
                  />
                </InputGroup>

                <InputGroup label="Efficiency" isDarkMode={isDarkMode}>
                  <Input
                    keyboardType="decimal-pad"
                    value={efficiency}
                    onChangeText={setEfficiency}
                    placeholder="85-95"
                    isDarkMode={isDarkMode}
                    unit="%"
                  />
                </InputGroup>
              </View>

              <View style={styles.spacer} />

              <Text style={[styles.sectionSubtitle, { color: theme.subtext }]}>
                Optional: For Current Estimate
              </Text>

              <View style={styles.spacer} />

              <View style={styles.gridContainer}>
                <InputGroup label="Voltage (Optional)" isDarkMode={isDarkMode}>
                  <Select
                    value={voltage}
                    onValueChange={setVoltage}
                    isDarkMode={isDarkMode}
                    options={[
                      { value: '208', label: '208V' },
                      { value: '240', label: '240V' },
                      { value: '380', label: '380V' },
                      { value: '400', label: '400V' },
                      { value: '415', label: '415V' },
                      { value: '480', label: '480V' },
                      { value: '600', label: '600V' }
                    ]}
                  />
                </InputGroup>

                <InputGroup label="Power Factor (Optional)" isDarkMode={isDarkMode}>
                  <Input
                    keyboardType="decimal-pad"
                    value={powerFactor}
                    onChangeText={setPowerFactor}
                    placeholder="0.80-0.95"
                    isDarkMode={isDarkMode}
                  />
                </InputGroup>
              </View>
            </View>
          ) : (
            // Power/Current Mode
            <View>
              <InputGroup 
                label="Voltage Configuration" 
                isDarkMode={isDarkMode}
              >
                <Select
                  value={configuration}
                  onValueChange={setConfiguration}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'line-to-line', label: 'Line-to-Line (Most Common)' },
                    { value: 'line-to-neutral', label: 'Line-to-Neutral' }
                  ]}
                />
              </InputGroup>

              <View style={styles.spacer} />

              <View style={styles.gridContainer}>
                <InputGroup label="Voltage" isDarkMode={isDarkMode}>
                  <Select
                    value={voltage}
                    onValueChange={setVoltage}
                    isDarkMode={isDarkMode}
                    options={[
                      { value: '208', label: '208V' },
                      { value: '240', label: '240V' },
                      { value: '380', label: '380V' },
                      { value: '400', label: '400V' },
                      { value: '415', label: '415V' },
                      { value: '480', label: '480V' },
                      { value: '600', label: '600V' }
                    ]}
                  />
                </InputGroup>

                <InputGroup label="Power Factor" isDarkMode={isDarkMode}>
                  <Input
                    keyboardType="decimal-pad"
                    value={powerFactor}
                    onChangeText={setPowerFactor}
                    placeholder="0.80-0.95"
                    isDarkMode={isDarkMode}
                  />
                </InputGroup>

                {calculationMode === 'find-power' && (
                  <InputGroup label="Current" isDarkMode={isDarkMode}>
                    <Input
                      keyboardType="decimal-pad"
                      value={current}
                      onChangeText={setCurrent}
                      placeholder="Line current"
                      isDarkMode={isDarkMode}
                      unit="A"
                    />
                  </InputGroup>
                )}

                {calculationMode === 'find-current' && (
                  <InputGroup label="Power" isDarkMode={isDarkMode}>
                    <Input
                      keyboardType="decimal-pad"
                      value={power}
                      onChangeText={setPower}
                      placeholder="Real power"
                      isDarkMode={isDarkMode}
                      unit="kW"
                    />
                  </InputGroup>
                )}
              </View>
            </View>
          )}
        </Section>

        {/* Results */}
        {results && (
          <Section isDarkMode={isDarkMode}>
            {calculationMode === 'motor-power' ? (
              <View>
                <View style={styles.resultsGrid}>
                  <ResultCard
                    label="Output Power"
                    value={results.outputKW.toFixed(2)}
                    unit={`kW (${results.outputHP.toFixed(2)} HP)`}
                    color={theme.green}
                    variant="prominent"
                    isDarkMode={isDarkMode}
                  />
                  
                  <ResultCard
                    label="Input Power Required"
                    value={results.inputKW.toFixed(2)}
                    unit={`kW @ ${results.efficiency.toFixed(1)}% eff`}
                    color={theme.blue}
                    variant="prominent"
                    isDarkMode={isDarkMode}
                  />
                  
                  {results.amps > 0 && (
                    <ResultCard
                      label="Estimated Current"
                      value={results.amps.toFixed(2)}
                      unit={`A @ ${voltage}V, PF ${powerFactor}`}
                      color={theme.amber}
                      variant="prominent"
                      isDarkMode={isDarkMode}
                    />
                  )}
                </View>

                <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Motor Efficiency">
                  <View style={styles.infoList}>
                    <Text style={[styles.infoText, { color: theme.text }]}>• Input Power = Output Power ÷ Efficiency</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>• 1 kW = 1.341 HP</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>• Typical motor efficiency: 85-95%</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>• Higher efficiency motors use less power</Text>
                  </View>
                </InfoBox>
              </View>
            ) : (
              <View>
                <View style={styles.resultsGrid}>
                  <ResultCard
                    label="Real Power"
                    value={results.kW.toFixed(2)}
                    unit="kW (Working)"
                    color={theme.green}
                    variant="prominent"
                    isDarkMode={isDarkMode}
                  />
                  
                  <ResultCard
                    label="Apparent Power"
                    value={results.kVA.toFixed(2)}
                    unit="kVA (Total)"
                    color={theme.purple}
                    variant="prominent"
                    isDarkMode={isDarkMode}
                  />
                  
                  <ResultCard
                    label="Line Current"
                    value={results.amps.toFixed(2)}
                    unit="Amps"
                    color={theme.blue}
                    variant="prominent"
                    isDarkMode={isDarkMode}
                  />
                </View>

                <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Three-Phase Formulas">
                  <View style={styles.infoList}>
                    <Text style={[styles.infoText, { color: theme.text }]}>• P (kW) = √3 × V × I × PF ÷ 1000</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>• S (kVA) = √3 × V × I ÷ 1000</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>• I (A) = P × 1000 ÷ (√3 × V × PF)</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>• √3 = 1.732 (constant for 3-phase)</Text>
                    <Text style={[styles.infoText, { color: theme.text }]}>
                      • {configuration === 'line-to-line' ? 'Using Line-to-Line voltage' : 'Using Line-to-Neutral voltage'}
                    </Text>
                  </View>
                </InfoBox>
              </View>
            )}

            <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Three-Phase Advantages">
              <View style={styles.infoList}>
                <Text style={[styles.infoText, { color: theme.text }]}>• Delivers constant, smooth power (no pulsation)</Text>
                <Text style={[styles.infoText, { color: theme.text }]}>• More efficient for high-power applications</Text>
                <Text style={[styles.infoText, { color: theme.text }]}>• Smaller conductor sizes for same power</Text>
                <Text style={[styles.infoText, { color: theme.text }]}>• Standard for industrial and commercial buildings</Text>
                <Text style={[styles.infoText, { color: theme.text }]}>• Required for large motors and heavy equipment</Text>
              </View>
            </InfoBox>
          </Section>
        )}
      </CalculatorLayout>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gridContainer: {
    gap: 12,
  },
  spacer: {
    height: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  resultsGrid: {
    gap: 12,
    marginBottom: 12,
  },
  infoList: {
    gap: 4,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default ThreePhasePowerCalculator;