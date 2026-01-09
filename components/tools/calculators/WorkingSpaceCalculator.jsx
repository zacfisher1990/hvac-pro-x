import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Zap, Info, AlertTriangle, Move, Ruler } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const voltageRanges = [
  { value: '0-150', label: '0-150V to Ground', description: 'Typical 120V circuits' },
  { value: '151-600', label: '151-600V to Ground', description: '208V, 240V, 277V, 480V systems' },
  { value: '601-2500', label: '601V-2.5kV', description: 'Medium voltage equipment' },
  { value: 'over-2500', label: 'Over 2.5kV', description: 'High voltage equipment' }
];

const conditionTypes = [
  { 
    value: 'condition-1', 
    label: 'Condition 1',
    description: 'Live parts on one side, grounded/insulated on other'
  },
  { 
    value: 'condition-2', 
    label: 'Condition 2',
    description: 'Live parts on both sides (equipment on opposite walls)'
  },
  { 
    value: 'condition-3', 
    label: 'Condition 3',
    description: 'Live parts on both sides, not guarded'
  }
];

const equipmentTypes = [
  { value: 'switchboard', label: 'Switchboard' },
  { value: 'panelboard', label: 'Panelboard' },
  { value: 'motor_control', label: 'Motor Control Center' },
  { value: 'transformer', label: 'Transformer' },
  { value: 'disconnect', label: 'Disconnect Switch' },
  { value: 'general', label: 'General Equipment' }
];

const getWorkingSpaceDepth = (voltage, condition) => {
  const depthTable = {
    '0-150': { 'condition-1': 3, 'condition-2': 3, 'condition-3': 3 },
    '151-600': { 'condition-1': 3, 'condition-2': 3.5, 'condition-3': 4 },
    '601-2500': { 'condition-1': 3, 'condition-2': 4, 'condition-3': 5 },
    'over-2500': { 'condition-1': 4, 'condition-2': 5, 'condition-3': 6 }
  };
  return depthTable[voltage]?.[condition] ?? null;
};

const getMinimumWidth = (equipmentWidth) => Math.max(30, equipmentWidth);
const getMinimumHeight = () => 6.5;

const WorkingSpaceCalculator = ({ isDarkMode = false }) => {
  const [voltage, setVoltage] = useState('151-600');
  const [condition, setCondition] = useState('condition-1');
  const [equipmentType, setEquipmentType] = useState('panelboard');
  const [equipmentWidth, setEquipmentWidth] = useState('20');

  const colors = getColors(isDarkMode);

  const requiredDepth = getWorkingSpaceDepth(voltage, condition);
  const requiredWidth = getMinimumWidth(parseFloat(equipmentWidth) || 0);
  const requiredHeight = getMinimumHeight();
  
  const selectedVoltage = voltageRanges.find(v => v.value === voltage);
  const selectedCondition = conditionTypes.find(c => c.value === condition);
  const selectedEquipment = equipmentTypes.find(e => e.value === equipmentType);

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Electrical System Information */}
      <Section 
        title="Electrical System" 
        icon={Zap} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <InputGroup 
          label="Voltage to Ground" 
          isDarkMode={isDarkMode}
          helpText={selectedVoltage.description}
        >
          <Select
            value={voltage}
            onValueChange={setVoltage}
            isDarkMode={isDarkMode}
            options={voltageRanges.map(range => ({
              value: range.value,
              label: range.label
            }))}
          />
        </InputGroup>

        <InputGroup 
          label="Working Space Condition" 
          isDarkMode={isDarkMode}
          helpText={selectedCondition.description}
        >
          <Select
            value={condition}
            onValueChange={setCondition}
            isDarkMode={isDarkMode}
            options={conditionTypes.map(cond => ({
              value: cond.value,
              label: cond.label
            }))}
          />
        </InputGroup>
      </Section>

      {/* Equipment Details */}
      <Section 
        title="Equipment" 
        icon={Ruler} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Type" isDarkMode={isDarkMode}>
              <Select
                value={equipmentType}
                onValueChange={setEquipmentType}
                isDarkMode={isDarkMode}
                options={equipmentTypes}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItemSmall}>
            <InputGroup label="Width" isDarkMode={isDarkMode}>
              <Input
                value={equipmentWidth}
                onChangeText={setEquipmentWidth}
                keyboardType="numeric"
                placeholder="20"
                unit="in"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {/* Required Working Space */}
      <Section 
        title="Required Working Space" 
        icon={Move} 
        color="#f59e0b" 
        isDarkMode={isDarkMode}
      >
        {requiredDepth !== null ? (
          <View>
            <View style={styles.resultsRow}>
              <View style={styles.resultItem}>
                <ResultCard
                  label="Depth"
                  value={`${requiredDepth}′`}
                  unit={`${requiredDepth * 12}"`}
                  color="#3b82f6"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
              <View style={styles.resultItem}>
                <ResultCard
                  label="Width"
                  value={`${requiredWidth}"`}
                  unit={`${(requiredWidth / 12).toFixed(1)}′`}
                  color="#10b981"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
              <View style={styles.resultItem}>
                <ResultCard
                  label="Height"
                  value={`${requiredHeight}′`}
                  unit={`${requiredHeight * 12}"`}
                  color="#f59e0b"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>

            <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Voltage: </Text>
                {selectedVoltage.label}
              </Text>
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Condition: </Text>
                {selectedCondition.label}
              </Text>
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Equipment: </Text>
                {selectedEquipment.label}
              </Text>
            </View>
          </View>
        ) : (
          <InfoBox type="error" icon={AlertTriangle} isDarkMode={isDarkMode}>
            <Text>
              Unable to determine working space. Please verify NEC requirements.
            </Text>
          </InfoBox>
        )}
      </Section>

      {/* NEC References */}
      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="NEC References">
        <Text>
          • Table 110.26(A)(1) - Working Space Depth{'\n'}
          • 110.26(A)(2) - Width (30" min or equipment width){'\n'}
          • 110.26(A)(3) - Height (6.5′ min)
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: 6
  },
  inputItem: {
    flex: 1
  },
  inputItemSmall: {
    flex: 0.5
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
    fontSize: 13,
    marginBottom: 2
  },
  configLabel: {
    fontWeight: '600'
  }
});

export default WorkingSpaceCalculator;