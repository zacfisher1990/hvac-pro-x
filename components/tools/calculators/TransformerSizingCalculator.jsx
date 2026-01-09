import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Info, Zap, AlertTriangle } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const voltageOptions = [
  { value: '120', label: '120V' },
  { value: '208', label: '208V' },
  { value: '240', label: '240V' },
  { value: '277', label: '277V' },
  { value: '480', label: '480V' },
  { value: '600', label: '600V' },
  { value: '4160', label: '4160V' }
];

const phaseOptions = [
  { value: 'single', label: 'Single Phase' },
  { value: 'three', label: 'Three Phase' }
];

const standardSizes = [3, 6, 9, 15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3000];
const standardBreakers = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000, 1200, 1600, 2000];

const TransformerSizingCalculator = ({ isDarkMode = false }) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('sizing');

  // Transformer Sizing State
  const [loadKVA, setLoadKVA] = useState('');
  const [sizingPrimaryVoltage, setSizingPrimaryVoltage] = useState('480');
  const [sizingSecondaryVoltage, setSizingSecondaryVoltage] = useState('208');
  const [sizingPhase, setSizingPhase] = useState('three');
  const [loadType, setLoadType] = useState('continuous');

  // Current Calculations State
  const [transformerKVA, setTransformerKVA] = useState('');
  const [currentPrimaryVoltage, setCurrentPrimaryVoltage] = useState('480');
  const [currentSecondaryVoltage, setCurrentSecondaryVoltage] = useState('208');
  const [currentPhase, setCurrentPhase] = useState('three');

  const calculateTransformerSize = () => {
    const load = parseFloat(loadKVA) || 0;
    if (load === 0) return null;

    const sizingFactor = loadType === 'continuous' ? 1.25 : 1.0;
    const requiredKVA = load * sizingFactor;
    const recommendedSize = standardSizes.find(size => size >= requiredKVA) || requiredKVA;
    const utilizationPercent = ((load / recommendedSize) * 100).toFixed(0);

    return { loadKVA: load, requiredKVA: requiredKVA.toFixed(1), recommendedSize, utilizationPercent };
  };

  const calculateCurrents = () => {
    const kva = parseFloat(transformerKVA) || 0;
    if (kva === 0) return null;

    const vPrimary = parseFloat(currentPrimaryVoltage);
    const vSecondary = parseFloat(currentSecondaryVoltage);
    const divisor = currentPhase === 'single' ? 1 : 1.732;

    const primaryCurrent = (kva * 1000) / (divisor * vPrimary);
    const secondaryCurrent = (kva * 1000) / (divisor * vSecondary);
    const primaryBreaker = standardBreakers.find(size => size >= primaryCurrent * 1.25) || Math.ceil(primaryCurrent * 1.25);
    const secondaryBreaker = standardBreakers.find(size => size >= secondaryCurrent * 1.25) || Math.ceil(secondaryCurrent * 1.25);

    return {
      primaryCurrent: primaryCurrent.toFixed(1),
      secondaryCurrent: secondaryCurrent.toFixed(1),
      primaryBreaker,
      secondaryBreaker
    };
  };

  const sizingResults = calculateTransformerSize();
  const currentResults = calculateCurrents();

  const tabs = [
    { id: 'sizing', label: 'Sizing' },
    { id: 'currents', label: 'Currents' }
  ];

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <TabGroup
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        isDarkMode={isDarkMode}
      />

      <View style={styles.tabContent}>
        {activeTab === 'sizing' && (
          <>
            <Section title="Load Information" icon={Info} color="#3b82f6" isDarkMode={isDarkMode}>
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Connected Load" isDarkMode={isDarkMode}>
                    <Input
                      keyboardType="decimal-pad"
                      value={loadKVA}
                      onChangeText={setLoadKVA}
                      placeholder="0"
                      unit="kVA"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItemLarge}>
                  <InputGroup label="Load Type" isDarkMode={isDarkMode}>
                    <Select
                      value={loadType}
                      onValueChange={setLoadType}
                      isDarkMode={isDarkMode}
                      options={[
                        { value: 'continuous', label: 'Continuous (125%)' },
                        { value: 'non-continuous', label: 'Non-Continuous (100%)' }
                      ]}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            <Section title="Voltage Configuration" icon={Zap} color="#10b981" isDarkMode={isDarkMode}>
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Primary" isDarkMode={isDarkMode}>
                    <Select
                      value={sizingPrimaryVoltage}
                      onValueChange={setSizingPrimaryVoltage}
                      isDarkMode={isDarkMode}
                      options={voltageOptions}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Secondary" isDarkMode={isDarkMode}>
                    <Select
                      value={sizingSecondaryVoltage}
                      onValueChange={setSizingSecondaryVoltage}
                      isDarkMode={isDarkMode}
                      options={voltageOptions.slice(0, 5)}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Phase" isDarkMode={isDarkMode}>
                    <Select
                      value={sizingPhase}
                      onValueChange={setSizingPhase}
                      isDarkMode={isDarkMode}
                      options={phaseOptions}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            {sizingResults && (
              <Section isDarkMode={isDarkMode}>
                <View style={styles.resultsRow}>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Transformer"
                      value={sizingResults.recommendedSize}
                      unit="kVA"
                      color="#f59e0b"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Required"
                      value={sizingResults.requiredKVA}
                      unit="kVA"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Utilization"
                      value={sizingResults.utilizationPercent}
                      unit="%"
                      color={parseFloat(sizingResults.utilizationPercent) > 80 ? '#ef4444' : '#10b981'}
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                {parseFloat(sizingResults.utilizationPercent) > 80 && (
                  <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
                    <Text style={{ color: colors.text }}>
                      High utilization (&gt;80%) may reduce efficiency and equipment life.
                    </Text>
                  </InfoBox>
                )}

                <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
                  <Text style={[styles.configText, { color: colors.text }]}>
                    {sizingPrimaryVoltage}V → {sizingSecondaryVoltage}V • {sizingPhase === 'three' ? '3φ' : '1φ'} • {loadType === 'continuous' ? '125%' : '100%'} sizing
                  </Text>
                </View>
              </Section>
            )}
          </>
        )}

        {activeTab === 'currents' && (
          <>
            <Section title="Transformer Rating" icon={Zap} color="#f59e0b" isDarkMode={isDarkMode}>
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="kVA Rating" isDarkMode={isDarkMode}>
                    <Input
                      keyboardType="decimal-pad"
                      value={transformerKVA}
                      onChangeText={setTransformerKVA}
                      placeholder="0"
                      unit="kVA"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Phase" isDarkMode={isDarkMode}>
                    <Select
                      value={currentPhase}
                      onValueChange={setCurrentPhase}
                      isDarkMode={isDarkMode}
                      options={phaseOptions}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            <Section title="Voltage Configuration" icon={Zap} color="#10b981" isDarkMode={isDarkMode}>
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Primary" isDarkMode={isDarkMode}>
                    <Select
                      value={currentPrimaryVoltage}
                      onValueChange={setCurrentPrimaryVoltage}
                      isDarkMode={isDarkMode}
                      options={voltageOptions}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Secondary" isDarkMode={isDarkMode}>
                    <Select
                      value={currentSecondaryVoltage}
                      onValueChange={setCurrentSecondaryVoltage}
                      isDarkMode={isDarkMode}
                      options={voltageOptions.slice(0, 5)}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            {currentResults && (
              <Section isDarkMode={isDarkMode}>
                <View style={styles.resultsRow}>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Primary Current"
                      value={currentResults.primaryCurrent}
                      unit="A"
                      color="#3b82f6"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Primary OCPD"
                      value={currentResults.primaryBreaker}
                      unit="A"
                      color="#1e40af"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>
                <View style={styles.resultsRow}>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Secondary Current"
                      value={currentResults.secondaryCurrent}
                      unit="A"
                      color="#10b981"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Secondary OCPD"
                      value={currentResults.secondaryBreaker}
                      unit="A"
                      color="#047857"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>
              </Section>
            )}
          </>
        )}
      </View>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 450.3 OCPD sizing • 1φ: I = kVA×1000÷V • 3φ: I = kVA×1000÷(1.732×V)
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  tabContent: {
    marginTop: 10
  },
  inputRow: {
    flexDirection: 'row',
    gap: 6
  },
  inputItem: {
    flex: 1
  },
  inputItemLarge: {
    flex: 1.5
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6
  },
  resultItem: {
    flex: 1
  },
  configSummary: {
    borderRadius: 8,
    padding: 10,
    marginTop: 10
  },
  configText: {
    fontSize: 13,
    textAlign: 'center'
  },
  necText: {
    fontSize: 12
  }
});

export default TransformerSizingCalculator;