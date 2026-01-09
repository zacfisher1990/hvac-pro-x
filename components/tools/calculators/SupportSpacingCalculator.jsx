import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Info } from 'lucide-react-native';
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
import {
  materialTypes,
  cableTypes,
  conduitTypes,
  conduitSizes,
  getCableSpacing,
  getConduitSpacing
} from '../../../data/supportSpacingData';

const SupportSpacingCalculator = ({ isDarkMode = false }) => {
  const colors = getColors(isDarkMode);

  const [materialType, setMaterialType] = useState('cable');
  const [cableType, setCableType] = useState('nm-cable');
  const [conduitType, setConduitType] = useState('emt');
  const [conduitSize, setConduitSize] = useState('3/4');
  const [orientation, setOrientation] = useState('horizontal');
  const [runLength, setRunLength] = useState('');

  const requirements = materialType === 'cable' 
    ? getCableSpacing(cableType, orientation)
    : getConduitSpacing(conduitType, conduitSize, orientation);

  const calculateSupports = () => {
    if (!requirements || !runLength || parseFloat(runLength) <= 0) return null;

    const length = parseFloat(runLength);
    const spacing = requirements.spacing;
    const termination = requirements.termination / 12;

    if (length <= termination * 2) {
      return {
        totalSupports: length <= termination ? 1 : 2,
        spacing: length <= termination ? 0 : length - (termination * 2),
        maxSpacing: spacing
      };
    }

    const distanceBetweenEndSupports = length - (termination * 2);
    const spansNeeded = Math.ceil(distanceBetweenEndSupports / spacing);
    const actualSpacing = distanceBetweenEndSupports / spansNeeded;

    return {
      totalSupports: spansNeeded + 1,
      spacing: actualSpacing,
      maxSpacing: spacing
    };
  };

  const supportCalc = calculateSupports();

  const materialTabs = materialTypes.map(type => ({ id: type.value, label: type.label }));
  const orientationTabs = [
    { id: 'horizontal', label: 'Horizontal' },
    { id: 'vertical', label: 'Vertical' }
  ];

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <Section title="Material Type" color="#3b82f6" isDarkMode={isDarkMode}>
        <TabGroup
          tabs={materialTabs}
          activeTab={materialType}
          onChange={setMaterialType}
          isDarkMode={isDarkMode}
        />
      </Section>

      <Section title={materialType === 'cable' ? 'Cable Type' : 'Conduit'} color="#8b5cf6" isDarkMode={isDarkMode}>
        {materialType === 'cable' ? (
          <InputGroup label="Cable Type" isDarkMode={isDarkMode}>
            <Select
              value={cableType}
              onValueChange={setCableType}
              isDarkMode={isDarkMode}
              options={Object.entries(cableTypes).map(([key, cable]) => ({
                value: key,
                label: cable.name
              }))}
            />
          </InputGroup>
        ) : (
          <View style={styles.inputRow}>
            <View style={styles.inputItemLarge}>
              <InputGroup label="Type" isDarkMode={isDarkMode}>
                <Select
                  value={conduitType}
                  onValueChange={setConduitType}
                  isDarkMode={isDarkMode}
                  options={Object.entries(conduitTypes).map(([key, conduit]) => ({
                    value: key,
                    label: conduit.name
                  }))}
                />
              </InputGroup>
            </View>
            <View style={styles.inputItem}>
              <InputGroup label="Size" isDarkMode={isDarkMode}>
                <Select
                  value={conduitSize}
                  onValueChange={setConduitSize}
                  isDarkMode={isDarkMode}
                  options={conduitSizes.map(size => ({ value: size, label: `${size}"` }))}
                />
              </InputGroup>
            </View>
          </View>
        )}
      </Section>

      <Section title="Orientation" color="#f59e0b" isDarkMode={isDarkMode}>
        <TabGroup
          tabs={orientationTabs}
          activeTab={orientation}
          onChange={setOrientation}
          isDarkMode={isDarkMode}
        />
      </Section>

      <Section title="Run Length" color="#10b981" isDarkMode={isDarkMode}>
        <InputGroup label="Total Length" isDarkMode={isDarkMode}>
          <Input
            keyboardType="decimal-pad"
            value={runLength}
            onChangeText={setRunLength}
            placeholder="0"
            isDarkMode={isDarkMode}
            unit="ft"
          />
        </InputGroup>
      </Section>

      {requirements && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Spacing"
                value={requirements.spacing}
                unit="ft max"
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="From Box"
                value={requirements.termination}
                unit="in max"
                color="#8b5cf6"
                isDarkMode={isDarkMode}
              />
            </View>
            {supportCalc && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Supports"
                  value={supportCalc.totalSupports}
                  unit="total"
                  color="#10b981"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
          </View>

          {requirements.extendedSpacing && (
            <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
              <Text style={[styles.configText, { color: colors.text }]}>
                Extended spacing: {requirements.extendedSpacing}' max (threaded couplings only)
              </Text>
            </View>
          )}

          {supportCalc && supportCalc.spacing > 0 && (
            <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
              <Text style={[styles.configText, { color: colors.text }]}>
                Actual spacing: {supportCalc.spacing.toFixed(1)}' (max {supportCalc.maxSpacing}')
              </Text>
            </View>
          )}
        </Section>
      )}

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC {requirements?.necRef || '300.11'} • Support within termination distance of boxes/fittings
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
    fontSize: 13,
    textAlign: 'center'
  },
  necText: {
    fontSize: 12
  }
});

export default SupportSpacingCalculator;