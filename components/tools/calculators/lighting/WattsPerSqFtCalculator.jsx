import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { CheckCircle, Zap, FileDown, Briefcase } from 'lucide-react-native';
import { calculateWattsPerSqFt } from './utils/lightingCalculations';
import { BUILDING_TYPE_NAMES, WATTS_PER_SQ_FT } from './utils/lightingConstants';

const WattsPerSqFtCalculator = ({ 
  wattsData, 
  setWattsData, 
  isDarkMode, 
  onExport, 
  onAttachToJob,
  Section,
  InputGroup,
  Input,
  Select,
  ResultCard,
  InfoBox
}) => {
  const results = calculateWattsPerSqFt(wattsData.area, wattsData.buildingType);

  const styles = getStyles(isDarkMode);

  return (
    <ScrollView style={styles.container}>
      {/* Building Parameters */}
      <Section 
        title="Building Parameters" 
        icon={Zap} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputGrid}>
          <InputGroup label="Building Area" isDarkMode={isDarkMode}>
            <Input 
              type="number" 
              value={wattsData.area} 
              onValueChange={(value) => setWattsData(prev => ({...prev, area: value}))}
              placeholder="Enter area"
              isDarkMode={isDarkMode}
              unit="sq ft"
            />
          </InputGroup>

          <InputGroup label="Building Type" isDarkMode={isDarkMode}>
            <Select 
              value={wattsData.buildingType} 
              onValueChange={(value) => setWattsData(prev => ({...prev, buildingType: value}))}
              isDarkMode={isDarkMode}
              options={Object.entries(BUILDING_TYPE_NAMES).map(([key, name]) => ({
                value: key,
                label: `${name} (${WATTS_PER_SQ_FT[key]} W/sq ft)`
              }))}
            />
          </InputGroup>
        </View>
      </Section>

      {/* Results */}
      {results && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultGrid}>
            <ResultCard
              label="Unit Load"
              value={results.unitLoad}
              unit="W/sq ft"
              color="#6b7280"
              variant="subtle"
              isDarkMode={isDarkMode}
            />
            
            <ResultCard
              label="Total Load"
              value={results.totalWatts.toLocaleString()}
              unit="watts"
              color="#3b82f6"
              variant="prominent"
              isDarkMode={isDarkMode}
            />

            <ResultCard
              label="Current @ 120V"
              value={results.amperage}
              unit="Amps"
              color="#6b7280"
              variant="subtle"
              isDarkMode={isDarkMode}
            />

            <ResultCard
              label="Required Circuits"
              value={results.circuits}
              unit="× 20A circuits"
              color="#10b981"
              variant="prominent"
              isDarkMode={isDarkMode}
            />
          </View>

          {/* Calculation Summary */}
          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Calculation Summary">
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Load:</Text> Area ({wattsData.area} sq ft) × Unit Load ({results.unitLoad} W/sq ft) = {results.totalWatts.toLocaleString()} watts{'\n'}
              <Text style={styles.boldText}>Total VA:</Text> {results.totalVA.toLocaleString()} VA (for resistive loads, watts = VA){'\n'}
              <Text style={styles.boldText}>Circuits:</Text> {results.amperage} A ÷ 16A (80% of 20A breaker) = {results.circuits} circuits
            </Text>
          </InfoBox>

          {/* NEC Requirements */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="NEC Requirements">
            <Text style={styles.infoText}>
              • <Text style={styles.boldText}>NEC Table 220.12:</Text> General lighting loads by occupancy type{'\n'}
              • <Text style={styles.boldText}>NEC 210.19(A)(1):</Text> Branch circuit ampacity requirements{'\n'}
              • <Text style={styles.boldText}>NEC 210.20(A):</Text> Continuous loads (3+ hours) require 125% sizing for conductors and overcurrent protection{'\n'}
              • Calculated using building area, not just lit area{'\n'}
              • Additional loads (receptacles, appliances) calculated separately
            </Text>
          </InfoBox>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={onExport}
              style={[styles.button, styles.exportButton]}
              activeOpacity={0.8}
            >
              <FileDown size={16} color="white" />
              <Text style={styles.buttonText}>Export PDF</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={onAttachToJob}
              style={[styles.button, styles.attachButton]}
              activeOpacity={0.8}
            >
              <Briefcase size={16} color="white" />
              <Text style={styles.buttonText}>Attach to Job</Text>
            </TouchableOpacity>
          </View>
        </Section>
      )}
    </ScrollView>
  );
};

const getStyles = (isDarkMode) => StyleSheet.create({
  container: {
    flex: 1,
  },
  inputGrid: {
    gap: 12,
  },
  resultGrid: {
    gap: 12,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: isDarkMode ? '#d1d5db' : '#374151',
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  exportButton: {
    backgroundColor: '#3b82f6',
  },
  attachButton: {
    backgroundColor: '#10b981',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default WattsPerSqFtCalculator;