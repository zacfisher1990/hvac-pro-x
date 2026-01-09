import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { CheckCircle, Info, Grid3X3, FileDown, Briefcase } from 'lucide-react-native';
import { calculateFixtureSpacing } from './utils/lightingCalculations';
import { FIXTURE_TYPE_NAMES } from './utils/lightingConstants';

const FixtureSpacingCalculator = ({ 
  spacingData, 
  setSpacingData, 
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
  const results = calculateFixtureSpacing(
    spacingData.roomLength,
    spacingData.roomWidth,
    spacingData.ceilingHeight,
    spacingData.fixtureType
  );

  const styles = getStyles(isDarkMode);

  return (
    <ScrollView style={styles.container}>
      {/* Room Parameters */}
      <Section 
        title="Room Parameters" 
        icon={Grid3X3} 
        color="#8b5cf6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputGrid}>
          <InputGroup label="Room Length" isDarkMode={isDarkMode}>
            <Input 
              type="number" 
              value={spacingData.roomLength} 
              onValueChange={(value) => setSpacingData(prev => ({...prev, roomLength: value}))}
              placeholder="Enter length"
              isDarkMode={isDarkMode}
              unit="ft"
            />
          </InputGroup>

          <InputGroup label="Room Width" isDarkMode={isDarkMode}>
            <Input 
              type="number" 
              value={spacingData.roomWidth} 
              onValueChange={(value) => setSpacingData(prev => ({...prev, roomWidth: value}))}
              placeholder="Enter width"
              isDarkMode={isDarkMode}
              unit="ft"
            />
          </InputGroup>

          <InputGroup label="Ceiling Height" isDarkMode={isDarkMode}>
            <Input 
              type="number" 
              value={spacingData.ceilingHeight} 
              onValueChange={(value) => setSpacingData(prev => ({...prev, ceilingHeight: value}))}
              placeholder="8"
              isDarkMode={isDarkMode}
              unit="ft"
            />
          </InputGroup>

          <InputGroup label="Fixture Type" isDarkMode={isDarkMode}>
            <Select 
              value={spacingData.fixtureType} 
              onValueChange={(value) => setSpacingData(prev => ({...prev, fixtureType: value}))}
              isDarkMode={isDarkMode}
              options={Object.entries(FIXTURE_TYPE_NAMES).map(([key, name]) => ({
                value: key,
                label: name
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
              label="Max Spacing"
              value={results.maxSpacing}
              unit="feet"
              color="#6b7280"
              variant="subtle"
              isDarkMode={isDarkMode}
            />
            
            <ResultCard
              label="Total Fixtures"
              value={results.totalFixtures}
              unit="fixtures"
              color="#3b82f6"
              variant="prominent"
              isDarkMode={isDarkMode}
            />

            <ResultCard
              label="Layout Grid"
              value={`${results.fixturesLength}×${results.fixturesWidth}`}
              unit="grid"
              color="#8b5cf6"
              variant="prominent"
              isDarkMode={isDarkMode}
            />
          </View>

          {/* Spacing Results */}
          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Spacing Results">
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Length:</Text> Space fixtures {results.actualSpacingLength} feet apart{'\n'}
              <Text style={styles.boldText}>Width:</Text> Space fixtures {results.actualSpacingWidth} feet apart{'\n'}
              <Text style={styles.boldText}>Wall Offset:</Text> Start {results.wallOffsetLength} ft from long walls, {results.wallOffsetWidth} ft from short walls
            </Text>
          </InfoBox>

          {/* How Spacing is Calculated */}
          <InfoBox type="warning" icon={Info} isDarkMode={isDarkMode} title="How Spacing is Calculated">
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Mounting Height:</Text> {results.mountingHeight} ft (ceiling height - 2.5 ft work plane){'\n'}
              <Text style={styles.boldText}>Maximum Spacing:</Text> {results.maxSpacing} ft (mounting height × spacing ratio){'\n'}
              <Text style={styles.boldText}>Target Spacing:</Text> {results.targetSpacing} ft (80% of max for better coverage)
              {parseFloat(results.mountingHeight) > 12 && (
                `\n\n` + `Note: High ceiling detected. Spacing reduced by 10% to compensate for light loss (inverse square law).`
              )}
            </Text>
          </InfoBox>

          {/* Spacing Guidelines */}
          <InfoBox type="info" isDarkMode={isDarkMode} title="Spacing Guidelines">
            <Text style={styles.infoText}>
              • <Text style={styles.boldText}>Recessed cans:</Text> 1.5:1 ratio - general ambient lighting{'\n'}
              • <Text style={styles.boldText}>Pendants:</Text> 1:1 ratio - focused task lighting over counters/tables{'\n'}
              • <Text style={styles.boldText}>Track lights:</Text> 2:1 ratio - adjustable accent and display lighting{'\n'}
              • <Text style={styles.boldText}>Surface mount:</Text> 1.5:1 ratio - ceiling-mounted ambient fixtures{'\n'}
              • Higher ceilings require closer fixture spacing due to light spread and intensity loss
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

export default FixtureSpacingCalculator;