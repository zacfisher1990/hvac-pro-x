import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Settings, Info, Zap, Shield, Cable } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup
} from './CalculatorLayout';

const horsepowerOptions = [
  { value: '0.5', label: '1/2 HP' },
  { value: '0.75', label: '3/4 HP' },
  { value: '1', label: '1 HP' },
  { value: '1.5', label: '1.5 HP' },
  { value: '2', label: '2 HP' },
  { value: '3', label: '3 HP' },
  { value: '5', label: '5 HP' },
  { value: '7.5', label: '7.5 HP' },
  { value: '10', label: '10 HP' },
  { value: '15', label: '15 HP' },
  { value: '20', label: '20 HP' },
  { value: '25', label: '25 HP' },
  { value: '30', label: '30 HP' },
  { value: '40', label: '40 HP' },
  { value: '50', label: '50 HP' },
  { value: '75', label: '75 HP' },
  { value: '100', label: '100 HP' }
];

const voltageOptions = [
  { value: '115', label: '115V' },
  { value: '230', label: '230V' },
  { value: '460', label: '460V' },
  { value: '575', label: '575V' }
];

const phaseOptions = [
  { value: 'single', label: 'Single Phase' },
  { value: 'three', label: 'Three Phase' }
];

const protectionTypeOptions = [
  { value: 'non-time-delay', label: 'Non-Time Delay Fuse (300%)' },
  { value: 'dual-element', label: 'Dual Element Fuse (175%)' },
  { value: 'instantaneous-trip', label: 'Instantaneous Breaker (800%)' },
  { value: 'inverse-time', label: 'Inverse Time Breaker (250%)' }
];

const tempRatingOptions = [
  { value: '60C', label: '60°C' },
  { value: '75C', label: '75°C' },
  { value: '90C', label: '90°C' }
];

const necFLCTable = {
  single: {
    115: { 0.5: 7.2, 0.75: 9.8, 1: 13.8, 1.5: 20, 2: 24, 3: 34, 5: 56 },
    230: { 0.5: 3.6, 0.75: 4.9, 1: 6.9, 1.5: 10, 2: 12, 3: 17, 5: 28 }
  },
  three: {
    230: { 0.5: 2.0, 0.75: 2.8, 1: 3.6, 1.5: 5.2, 2: 6.8, 3: 9.6, 5: 15.2, 7.5: 22, 10: 28, 15: 42, 20: 54, 25: 68, 30: 80, 40: 104, 50: 130, 75: 192, 100: 248 },
    460: { 0.5: 1.0, 0.75: 1.4, 1: 1.8, 1.5: 2.6, 2: 3.4, 3: 4.8, 5: 7.6, 7.5: 11, 10: 14, 15: 21, 20: 27, 25: 34, 30: 40, 40: 52, 50: 65, 75: 96, 100: 124 },
    575: { 0.5: 0.8, 0.75: 1.1, 1: 1.4, 1.5: 2.1, 2: 2.7, 3: 3.9, 5: 6.1, 7.5: 9, 10: 11, 15: 17, 20: 22, 25: 27, 30: 32, 40: 41, 50: 52, 75: 77, 100: 99 }
  }
};

const protectionMultipliers = {
  'non-time-delay': 300,
  'dual-element': 175,
  'instantaneous-trip': 800,
  'inverse-time': 250
};

const ampacityTable = {
  '60C': { '14': 15, '12': 20, '10': 30, '8': 40, '6': 55, '4': 70, '3': 85, '2': 95, '1': 110, '1/0': 125, '2/0': 145, '3/0': 165, '4/0': 195 },
  '75C': { '14': 20, '12': 25, '10': 35, '8': 50, '6': 65, '4': 85, '3': 100, '2': 115, '1': 130, '1/0': 150, '2/0': 175, '3/0': 200, '4/0': 230 },
  '90C': { '14': 25, '12': 30, '10': 40, '8': 55, '6': 75, '4': 95, '3': 115, '2': 130, '1': 150, '1/0': 170, '2/0': 195, '3/0': 225, '4/0': 260 }
};

// Motor FLC Calculator
const MotorFLCCalculator = ({ flcData, setFlcData, isDarkMode, colors }) => {
  const hp = parseFloat(flcData.horsepower);
  const volt = parseInt(flcData.voltage);
  const flcValue = necFLCTable[flcData.phase]?.[volt]?.[hp];

  return (
    <View>
      <Section title="Motor Parameters" icon={Settings} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="HP" isDarkMode={isDarkMode}>
              <Select
                value={flcData.horsepower}
                onValueChange={(value) => setFlcData(prev => ({...prev, horsepower: value}))}
                options={horsepowerOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Voltage" isDarkMode={isDarkMode}>
              <Select
                value={flcData.voltage}
                onValueChange={(value) => setFlcData(prev => ({...prev, voltage: value}))}
                options={voltageOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Phase" isDarkMode={isDarkMode}>
              <Select
                value={flcData.phase}
                onValueChange={(value) => setFlcData(prev => ({...prev, phase: value}))}
                options={phaseOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {flcValue && (
        <Section isDarkMode={isDarkMode}>
          <ResultCard
            label="Full Load Current"
            value={flcValue.toFixed(1)}
            unit="Amps"
            color="#3b82f6"
            isDarkMode={isDarkMode}
          />
          <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
            <Text style={[styles.configText, { color: colors.text }]}>
              NEC Table 430.{flcData.phase === 'single' ? '248' : '250'} • {flcData.horsepower} HP @ {flcData.voltage}V {flcData.phase === 'three' ? '3φ' : '1φ'}
            </Text>
          </View>
        </Section>
      )}
    </View>
  );
};

// Motor Protection Calculator
const MotorProtectionCalculator = ({ protectionData, setProtectionData, isDarkMode, colors }) => {
  const current = parseFloat(protectionData.flc);
  const percentage = protectionMultipliers[protectionData.protectionType];
  
  let maxRating = null;
  let nextSize = null;
  
  if (current) {
    maxRating = (current * percentage) / 100;
    const standardSizes = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400];
    nextSize = standardSizes.find(size => size >= maxRating) || Math.ceil(maxRating);
  }

  return (
    <View>
      <Section title="Protection" icon={Shield} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Motor FLC" isDarkMode={isDarkMode}>
              <Input
                value={protectionData.flc}
                onChangeText={(value) => setProtectionData(prev => ({...prev, flc: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="A"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItemLarge}>
            <InputGroup label="Protection Type" isDarkMode={isDarkMode}>
              <Select
                value={protectionData.protectionType}
                onValueChange={(value) => setProtectionData(prev => ({...prev, protectionType: value}))}
                options={protectionTypeOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {nextSize && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Max Rating"
                value={maxRating.toFixed(0)}
                unit={`A (${percentage}%)`}
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="Recommended"
                value={nextSize}
                unit="A"
                color="#10b981"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>
        </Section>
      )}
    </View>
  );
};

// Motor Wire Size Calculator
const MotorWireSizeCalculator = ({ wireSizeData, setWireSizeData, isDarkMode, colors }) => {
  const current = parseFloat(wireSizeData.flc);
  let requiredAmps = null;
  let wireSize = null;
  let ampacity = null;

  if (current) {
    requiredAmps = current * 1.25;
    const wireSizes = ['14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0'];
    wireSize = wireSizes.find(size => ampacityTable[wireSizeData.tempRating][size] >= requiredAmps) || 'Larger';
    ampacity = wireSize !== 'Larger' ? ampacityTable[wireSizeData.tempRating][wireSize] : null;
  }

  return (
    <View>
      <Section title="Wire Sizing" icon={Cable} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Motor FLC" isDarkMode={isDarkMode}>
              <Input
                value={wireSizeData.flc}
                onChangeText={(value) => setWireSizeData(prev => ({...prev, flc: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="A"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Temp Rating" isDarkMode={isDarkMode}>
              <Select
                value={wireSizeData.tempRating}
                onValueChange={(value) => setWireSizeData(prev => ({...prev, tempRating: value}))}
                options={tempRatingOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {wireSize && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Required"
                value={requiredAmps.toFixed(0)}
                unit="A (125%)"
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="Wire Size"
                value={wireSize}
                unit={ampacity ? `AWG (${ampacity}A)` : ''}
                color="#10b981"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>
        </Section>
      )}
    </View>
  );
};

// Main Component
const MotorCalculations = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('flc');

  const [flcData, setFlcData] = useState({
    horsepower: '5',
    voltage: '460',
    phase: 'three'
  });

  const [protectionData, setProtectionData] = useState({
    flc: '',
    protectionType: 'inverse-time'
  });

  const [wireSizeData, setWireSizeData] = useState({
    flc: '',
    tempRating: '75C'
  });

  const tabs = [
    { id: 'flc', label: 'FLC' },
    { id: 'protection', label: 'Protection' },
    { id: 'wiresize', label: 'Wire Size' }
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
        {activeTab === 'flc' && (
          <MotorFLCCalculator flcData={flcData} setFlcData={setFlcData} isDarkMode={isDarkMode} colors={colors} />
        )}
        {activeTab === 'protection' && (
          <MotorProtectionCalculator protectionData={protectionData} setProtectionData={setProtectionData} isDarkMode={isDarkMode} colors={colors} />
        )}
        {activeTab === 'wiresize' && (
          <MotorWireSizeCalculator wireSizeData={wireSizeData} setWireSizeData={setWireSizeData} isDarkMode={isDarkMode} colors={colors} />
        )}
      </View>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 430.22 Conductors • 430.52 Protection • 430.248/250 FLC Tables
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
});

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
    gap: 6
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
    fontSize: 13
  },
  necText: {
    fontSize: 12
  }
});

export default MotorCalculations;