import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Wrench, Info, CheckCircle, AlertTriangle } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Select, 
  ResultCard, 
  InfoBox
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

// NEC Table 300.5 - Underground Installation Depths
const installationTypes = [
  { 
    value: 'direct_burial', 
    label: 'Direct Burial Cables or Conductors',
    description: 'Cables rated for direct burial without additional protection'
  },
  { 
    value: 'rigid_metal', 
    label: 'Rigid Metal Conduit (RMC) or IMC',
    description: 'Galvanized rigid metal conduit or intermediate metal conduit'
  },
  { 
    value: 'nonmetallic', 
    label: 'Nonmetallic Raceways',
    description: 'PVC, HDPE, or other approved nonmetallic conduit'
  },
  { 
    value: 'residential_gfci', 
    label: 'Residential Branch Circuits (GFCI, ≤20A, 120V)',
    description: 'GFCI-protected residential circuits 20A or less at 120V'
  }
];

const locationTypes = [
  { value: 'general', label: 'General (Open Areas, Yards)' },
  { value: 'under_building', label: 'Under Building (4" Concrete)' },
  { value: 'under_street', label: 'Under Streets, Highways, Roads' },
  { value: 'parking', label: 'Parking Areas (Light Traffic)' },
  { value: 'one_family', label: 'One & Two Family Dwelling Driveways' }
];

const voltageRatings = [
  { value: '0-600', label: '0-600V' },
  { value: 'over_600', label: 'Over 600V' }
];

// Depth requirements in inches based on NEC Table 300.5
const getDepthRequirement = (installationType, locationType, voltage) => {
  const depthTable = {
    'direct_burial': {
      'general': { '0-600': 24, 'over_600': 30 },
      'under_building': { '0-600': 0, 'over_600': 0 },
      'under_street': { '0-600': 24, 'over_600': 30 },
      'parking': { '0-600': 24, 'over_600': 30 },
      'one_family': { '0-600': 24, 'over_600': 30 }
    },
    'rigid_metal': {
      'general': { '0-600': 6, 'over_600': 6 },
      'under_building': { '0-600': 0, 'over_600': 0 },
      'under_street': { '0-600': 24, 'over_600': 24 },
      'parking': { '0-600': 18, 'over_600': 18 },
      'one_family': { '0-600': 18, 'over_600': 18 }
    },
    'nonmetallic': {
      'general': { '0-600': 18, 'over_600': 18 },
      'under_building': { '0-600': 0, 'over_600': 0 },
      'under_street': { '0-600': 24, 'over_600': 24 },
      'parking': { '0-600': 18, 'over_600': 18 },
      'one_family': { '0-600': 18, 'over_600': 18 }
    },
    'residential_gfci': {
      'general': { '0-600': 12, 'over_600': 12 },
      'under_building': { '0-600': 0, 'over_600': 0 },
      'under_street': { '0-600': 24, 'over_600': 24 },
      'parking': { '0-600': 12, 'over_600': 12 },
      'one_family': { '0-600': 12, 'over_600': 12 }
    }
  };

  return depthTable[installationType]?.[locationType]?.[voltage] ?? null;
};

const UndergroundDepthCalculator = ({ isDarkMode = false }) => {
  const [installationType, setInstallationType] = useState('direct_burial');
  const [locationType, setLocationType] = useState('general');
  const [voltage, setVoltage] = useState('0-600');

  const colors = getColors(isDarkMode);

  const requiredDepth = getDepthRequirement(installationType, locationType, voltage);
  const selectedInstallation = installationTypes.find(t => t.value === installationType);
  const selectedLocation = locationTypes.find(t => t.value === locationType);

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Installation Details */}
      <Section 
        title="Installation Details" 
        icon={Wrench} 
        color="#f59e0b" 
        isDarkMode={isDarkMode}
      >
        <InputGroup 
          label="Installation Type" 
          isDarkMode={isDarkMode}
          helpText={selectedInstallation.description}
        >
          <Select
            value={installationType}
            onValueChange={setInstallationType}
            isDarkMode={isDarkMode}
            options={installationTypes.map(type => ({
              value: type.value,
              label: type.label
            }))}
          />
        </InputGroup>

        <InputGroup label="Location Type" isDarkMode={isDarkMode}>
          <Select
            value={locationType}
            onValueChange={setLocationType}
            isDarkMode={isDarkMode}
            options={locationTypes.map(location => ({
              value: location.value,
              label: location.label
            }))}
          />
        </InputGroup>

        <InputGroup label="Voltage Rating" isDarkMode={isDarkMode}>
          <Select
            value={voltage}
            onValueChange={setVoltage}
            isDarkMode={isDarkMode}
            options={voltageRatings.map(rating => ({
              value: rating.value,
              label: rating.label
            }))}
          />
        </InputGroup>
      </Section>

      {/* Results */}
      <Section isDarkMode={isDarkMode}>
        {requiredDepth !== null ? (
          <View>
            <ResultCard
              label="Minimum Depth"
              value={`${requiredDepth}"`}
              unit={`(${(requiredDepth / 12).toFixed(2)} feet)`}
              color="#3b82f6"
              variant="prominent"
              isDarkMode={isDarkMode}
            />

            <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Installation: </Text>
                {selectedInstallation.label}
              </Text>
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Location: </Text>
                {selectedLocation.label}
              </Text>
              <Text style={[styles.configText, { color: colors.text }]}>
                <Text style={styles.configLabel}>Voltage: </Text>
                {voltage === '0-600' ? '0-600V' : 'Over 600V'}
              </Text>
            </View>
          </View>
        ) : (
          <InfoBox type="error" icon={AlertTriangle} isDarkMode={isDarkMode}>
            <Text>
              Unable to determine depth for this configuration. Please verify NEC requirements.
            </Text>
          </InfoBox>
        )}
      </Section>

      {/* NEC References */}
      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="NEC References">
        <Text>
          • Table 300.5 - Cover Requirements{'\n'}
          • 300.5(A) - Minimum Cover{'\n'}
          • 300.5(D) - Protection
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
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

export default UndergroundDepthCalculator;