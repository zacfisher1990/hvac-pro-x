import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { CheckCircle, Sun, FileDown, Briefcase } from 'lucide-react-native';
import { calculateLumens } from './utils/lightingCalculations';
import { ROOM_TYPE_NAMES } from './utils/lightingConstants';

const LumensCalculator = ({ 
  lumensData, 
  setLumensData, 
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
  const results = calculateLumens(
    lumensData.roomLength,
    lumensData.roomWidth,
    lumensData.roomType,
    lumensData.lumensPerFixture
  );

  const styles = getStyles(isDarkMode);

  return (
    <ScrollView style={styles.container}>
      {/* Room Parameters */}
      <Section 
        title="Room Parameters" 
        icon={Sun} 
        color="#f59e0b" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputGrid}>
          <InputGroup label="Room Length" isDarkMode={isDarkMode}>
            <Input 
              type="number" 
              value={lumensData.roomLength} 
              onValueChange={(value) => setLumensData(prev => ({...prev, roomLength: value}))}
              placeholder="Enter length"
              isDarkMode={isDarkMode}
              unit="ft"
            />
          </InputGroup>

          <InputGroup label="Room Width" isDarkMode={isDarkMode}>
            <Input 
              type="number" 
              value={lumensData.roomWidth} 
              onValueChange={(value) => setLumensData(prev => ({...prev, roomWidth: value}))}
              placeholder="Enter width"
              isDarkMode={isDarkMode}
              unit="ft"
            />
          </InputGroup>

          <InputGroup label="Room Type" isDarkMode={isDarkMode}>
            <Select 
              value={lumensData.roomType} 
              onValueChange={(value) => setLumensData(prev => ({...prev, roomType: value}))}
              isDarkMode={isDarkMode}
              options={Object.entries(ROOM_TYPE_NAMES).map(([key, name]) => ({
                value: key,
                label: name
              }))}
            />
          </InputGroup>

          <InputGroup 
            label="Lumens per Fixture" 
            helpText="Optional - to calculate fixture count"
            isDarkMode={isDarkMode}
          >
            <Input 
              type="number" 
              value={lumensData.lumensPerFixture} 
              onValueChange={(value) => setLumensData(prev => ({...prev, lumensPerFixture: value}))}
              placeholder="e.g., 800"
              isDarkMode={isDarkMode}
              unit="lm"
            />
          </InputGroup>
        </View>
      </Section>

      {/* Results */}
      {results && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultGrid}>
            <ResultCard
              label="Room Area"
              value={results.area}
              unit="sq ft"
              color="#6b7280"
              variant="subtle"
              isDarkMode={isDarkMode}
            />
            
            <ResultCard
              label="Total Lumens Needed"
              value={results.totalLumens.toLocaleString()}
              unit="lumens"
              color="#3b82f6"
              variant="prominent"
              isDarkMode={isDarkMode}
            />

            {results.fixturesNeeded && (
              <ResultCard
                label="Fixtures Needed"
                value={results.fixturesNeeded}
                unit="fixtures"
                color="#10b981"
                variant="prominent"
                isDarkMode={isDarkMode}
              />
            )}
          </View>

          {/* Calculation Details */}
          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Lighting Requirements">
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Recommended level:</Text> {results.footCandles} foot-candles{'\n'}
              <Text style={styles.boldText}>Calculation:</Text> {results.area} sq ft × {results.footCandles} fc = {results.totalLumens.toLocaleString()} lumens
              {results.fixturesNeeded && (
                `\n` + `Fixtures: ${results.totalLumens.toLocaleString()} lm ÷ ${lumensData.lumensPerFixture} lm = ${results.fixturesNeeded} fixtures`
              )}
            </Text>
          </InfoBox>

          {/* Lighting Tips */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="Lighting Tips">
            <Text style={styles.infoText}>
              • LED bulbs typically produce 60-100 lumens per watt{'\n'}
              • Layer lighting: combine ambient, task, and accent lighting{'\n'}
              • Dark wall colors absorb light; increase lumens by 10-20%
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

export default LumensCalculator;