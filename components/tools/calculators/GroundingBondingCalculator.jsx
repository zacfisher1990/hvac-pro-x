import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Shield, Info, Zap, Link } from 'lucide-react-native';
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

const serviceSizeOptions = [
  { value: '8', label: '8 AWG' },
  { value: '6', label: '6 AWG' },
  { value: '4', label: '4 AWG' },
  { value: '2', label: '2 AWG' },
  { value: '1', label: '1 AWG' },
  { value: '1/0', label: '1/0 AWG' },
  { value: '2/0', label: '2/0 AWG' },
  { value: '3/0', label: '3/0 AWG' },
  { value: '4/0', label: '4/0 AWG' },
  { value: '250', label: '250 kcmil' },
  { value: '350', label: '350 kcmil' },
  { value: '500', label: '500 kcmil' },
  { value: '750', label: '750 kcmil' },
  { value: '1000', label: '1000 kcmil' }
];

const materialOptions = [
  { value: 'copper', label: 'Copper' },
  { value: 'aluminum', label: 'Aluminum' }
];

const jumperTypeOptions = [
  { value: 'main', label: 'Main Bonding Jumper' },
  { value: 'system', label: 'System Bonding Jumper' }
];

const gecTable = {
  copper: {
    '2 or smaller': '8', '1 or 1/0': '6', '2/0 or 3/0': '4',
    '4/0 to 350': '2', '400 to 600': '1/0', '650 to 1100': '2/0', 'over 1100': '3/0'
  },
  aluminum: {
    '2 or smaller': '6', '1 or 1/0': '4', '2/0 or 3/0': '2',
    '4/0 to 350': '1/0', '400 to 600': '3/0', '650 to 1100': '4/0', 'over 1100': '250'
  }
};

const egcTable = {
  copper: {
    15: '14', 20: '12', 30: '10', 40: '10', 60: '10',
    100: '8', 200: '6', 300: '4', 400: '3', 500: '2',
    600: '1', 800: '1/0', 1000: '2/0', 1200: '3/0',
    1600: '4/0', 2000: '250', 2500: '350', 3000: '400'
  },
  aluminum: {
    15: '12', 20: '10', 30: '8', 40: '8', 60: '8',
    100: '6', 200: '4', 300: '2', 400: '1', 500: '1/0',
    600: '2/0', 800: '3/0', 1000: '4/0', 1200: '250',
    1600: '350', 2000: '400', 2500: '500', 3000: '600'
  }
};

const getSizeCategory = (size) => {
  const awgSizes = ['14', '12', '10', '8', '6', '4', '3', '2', '1'];
  const oughtSizes = ['1/0', '2/0', '3/0', '4/0'];
  const kcmilValue = parseInt(size);

  if (awgSizes.includes(size)) {
    const sizeNum = parseInt(size);
    if (sizeNum >= 2) return '2 or smaller';
    if (size === '1') return '1 or 1/0';
  } else if (oughtSizes.includes(size)) {
    if (size === '1/0') return '1 or 1/0';
    if (size === '2/0' || size === '3/0') return '2/0 or 3/0';
    if (size === '4/0') return '4/0 to 350';
  } else if (!isNaN(kcmilValue)) {
    if (kcmilValue >= 250 && kcmilValue <= 350) return '4/0 to 350';
    if (kcmilValue >= 400 && kcmilValue <= 600) return '400 to 600';
    if (kcmilValue >= 650 && kcmilValue <= 1100) return '650 to 1100';
    if (kcmilValue > 1100) return 'over 1100';
  }
  return null;
};

// GEC Calculator
const GECCalculator = ({ gecData, setGecData, isDarkMode, colors }) => {
  const category = getSizeCategory(gecData.serviceSize);
  const gecSize = category ? gecTable[gecData.conductorMaterial][category] : null;

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup label="Service Conductor" isDarkMode={isDarkMode}>
            <Select
              value={gecData.serviceSize}
              onValueChange={(value) => setGecData(prev => ({...prev, serviceSize: value}))}
              options={serviceSizeOptions}
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        </View>
        <View style={styles.inputItem}>
          <InputGroup label="Material" isDarkMode={isDarkMode}>
            <Select
              value={gecData.conductorMaterial}
              onValueChange={(value) => setGecData(prev => ({...prev, conductorMaterial: value}))}
              options={materialOptions}
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        </View>
      </View>

      {gecSize && (
        <View>
          <ResultCard
            label="GEC Size"
            value={gecSize}
            unit={`AWG ${gecData.conductorMaterial}`}
            color="#3b82f6"
            isDarkMode={isDarkMode}
          />
          <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
            <Text style={[styles.configText, { color: colors.text }]}>
              Per NEC Table 250.66 • Service: {gecData.serviceSize}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

// EGC Calculator
const EGCCalculator = ({ egcData, setEgcData, isDarkMode, colors }) => {
  const rating = parseInt(egcData.ocpdRating);
  let egcSize = null;
  let applicableRating = null;

  if (rating) {
    const ratings = Object.keys(egcTable[egcData.conductorMaterial]).map(Number).sort((a, b) => a - b);
    applicableRating = ratings.find(r => r >= rating) || ratings[ratings.length - 1];
    egcSize = egcTable[egcData.conductorMaterial][applicableRating];
  }

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup label="OCPD Rating" isDarkMode={isDarkMode}>
            <Input
              value={egcData.ocpdRating}
              onChangeText={(value) => setEgcData(prev => ({...prev, ocpdRating: value.replace(/[^0-9]/g, '')}))}
              placeholder="100"
              keyboardType="numeric"
              unit="A"
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        </View>
        <View style={styles.inputItem}>
          <InputGroup label="Material" isDarkMode={isDarkMode}>
            <Select
              value={egcData.conductorMaterial}
              onValueChange={(value) => setEgcData(prev => ({...prev, conductorMaterial: value}))}
              options={materialOptions}
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        </View>
      </View>

      {egcSize && (
        <View>
          <ResultCard
            label="EGC Size"
            value={egcSize}
            unit={`AWG ${egcData.conductorMaterial}`}
            color="#3b82f6"
            isDarkMode={isDarkMode}
          />
          <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
            <Text style={[styles.configText, { color: colors.text }]}>
              Per NEC Table 250.122 • Based on {applicableRating}A OCPD
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

// Bonding Jumper Calculator
const BondingJumperCalculator = ({ bondingData, setBondingData, isDarkMode, colors }) => {
  const category = getSizeCategory(bondingData.serviceSize);
  const jumperSize = category ? gecTable[bondingData.conductorMaterial][category] : null;

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup label="Jumper Type" isDarkMode={isDarkMode}>
            <Select
              value={bondingData.jumperType}
              onValueChange={(value) => setBondingData(prev => ({...prev, jumperType: value}))}
              options={jumperTypeOptions}
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        </View>
        <View style={styles.inputItem}>
          <InputGroup label="Conductor" isDarkMode={isDarkMode}>
            <Select
              value={bondingData.serviceSize}
              onValueChange={(value) => setBondingData(prev => ({...prev, serviceSize: value}))}
              options={serviceSizeOptions}
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        </View>
      </View>

      <InputGroup label="Material" isDarkMode={isDarkMode}>
        <Select
          value={bondingData.conductorMaterial}
          onValueChange={(value) => setBondingData(prev => ({...prev, conductorMaterial: value}))}
          options={materialOptions}
          isDarkMode={isDarkMode}
        />
      </InputGroup>

      {jumperSize && (
        <View style={{ marginTop: 10 }}>
          <ResultCard
            label={bondingData.jumperType === 'main' ? 'Main Bonding Jumper' : 'System Bonding Jumper'}
            value={jumperSize}
            unit={`AWG ${bondingData.conductorMaterial}`}
            color="#3b82f6"
            isDarkMode={isDarkMode}
          />
          <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
            <Text style={[styles.configText, { color: colors.text }]}>
              Per NEC Table 250.66 • Conductor: {bondingData.serviceSize}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

// Main Component
const GroundingBondingCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('gec');
  const [gecData, setGecData] = useState({ serviceSize: '4', conductorMaterial: 'copper' });
  const [egcData, setEgcData] = useState({ ocpdRating: '', conductorMaterial: 'copper' });
  const [bondingData, setBondingData] = useState({ 
    jumperType: 'main', 
    serviceSize: '4', 
    conductorMaterial: 'copper' 
  });

  const tabs = [
    { id: 'gec', label: 'GEC' },
    { id: 'egc', label: 'EGC' },
    { id: 'bonding', label: 'Bonding' }
  ];

  const sectionConfig = {
    gec: { title: 'Grounding Electrode Conductor', icon: Shield },
    egc: { title: 'Equipment Grounding Conductor', icon: Zap },
    bonding: { title: 'Bonding Jumper', icon: Link }
  };

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <TabGroup 
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        isDarkMode={isDarkMode}
      />

      <View style={styles.tabContent}>
        <Section 
          title={sectionConfig[activeTab].title}
          icon={sectionConfig[activeTab].icon}
          color="#3b82f6"
          isDarkMode={isDarkMode}
        >
          {activeTab === 'gec' && (
            <GECCalculator gecData={gecData} setGecData={setGecData} isDarkMode={isDarkMode} colors={colors} />
          )}
          {activeTab === 'egc' && (
            <EGCCalculator egcData={egcData} setEgcData={setEgcData} isDarkMode={isDarkMode} colors={colors} />
          )}
          {activeTab === 'bonding' && (
            <BondingJumperCalculator bondingData={bondingData} setBondingData={setBondingData} isDarkMode={isDarkMode} colors={colors} />
          )}
        </Section>
      </View>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          GEC: Table 250.66 • EGC: Table 250.122 • Bonding: Table 250.66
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

export default GroundingBondingCalculator;