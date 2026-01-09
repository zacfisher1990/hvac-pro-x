import React, { useState, forwardRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Thermometer, Home, Sun, Info, AlertTriangle, CheckCircle } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const BTUCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [squareFootage, setSquareFootage] = useState('');
  const [ceilingHeight, setCeilingHeight] = useState('8');
  const [climateZone, setClimateZone] = useState('moderate');
  const [sunExposure, setSunExposure] = useState('average');
  const [insulation, setInsulation] = useState('average');
  const [occupants, setOccupants] = useState('2');
  const [kitchenArea, setKitchenArea] = useState('no');
  const [windowArea, setWindowArea] = useState('average');

  const colors = getColors(isDarkMode);

  // Climate zone multipliers
  const climateMultipliers = {
    'cold': { label: 'Cold (Northern)', cooling: 0.85, heating: 1.3 },
    'moderate': { label: 'Moderate', cooling: 1.0, heating: 1.0 },
    'hot-dry': { label: 'Hot & Dry (Southwest)', cooling: 1.2, heating: 0.8 },
    'hot-humid': { label: 'Hot & Humid (Southeast)', cooling: 1.3, heating: 0.75 },
  };

  // Sun exposure adjustments
  const sunMultipliers = {
    'shaded': 0.9,
    'average': 1.0,
    'sunny': 1.1,
    'very-sunny': 1.2,
  };

  // Insulation adjustments
  const insulationMultipliers = {
    'poor': 1.3,
    'average': 1.0,
    'good': 0.85,
    'excellent': 0.75,
  };

  // Window area adjustments
  const windowMultipliers = {
    'minimal': 0.9,
    'average': 1.0,
    'large': 1.1,
    'extensive': 1.2,
  };

  const calculateBTU = () => {
    if (!squareFootage) return null;

    const sqft = parseFloat(squareFootage);
    const height = parseFloat(ceilingHeight);
    const numOccupants = parseInt(occupants) || 2;

    // Base BTU calculation (20-25 BTU per sq ft as baseline)
    let baseBTU = sqft * 22;

    // Adjust for ceiling height (standard is 8ft)
    const heightFactor = height / 8;
    baseBTU *= heightFactor;

    // Apply climate zone multiplier
    const climateFactor = climateMultipliers[climateZone].cooling;
    baseBTU *= climateFactor;

    // Apply sun exposure multiplier
    baseBTU *= sunMultipliers[sunExposure];

    // Apply insulation multiplier
    baseBTU *= insulationMultipliers[insulation];

    // Apply window area multiplier
    baseBTU *= windowMultipliers[windowArea];

    // Add for occupants (400 BTU per person over 2)
    if (numOccupants > 2) {
      baseBTU += (numOccupants - 2) * 400;
    }

    // Add for kitchen
    if (kitchenArea === 'yes') {
      baseBTU += 4000;
    }

    // Calculate heating BTU (typically 1.5x cooling in moderate climates)
    const heatingBTU = baseBTU * climateMultipliers[climateZone].heating / climateMultipliers[climateZone].cooling;

    // Convert to tons (12,000 BTU = 1 ton)
    const coolingTons = baseBTU / 12000;
    const heatingTons = heatingBTU / 12000;

    return {
      coolingBTU: Math.round(baseBTU),
      heatingBTU: Math.round(heatingBTU),
      coolingTons: coolingTons.toFixed(2),
      heatingTons: heatingTons.toFixed(2),
      recommendedTons: Math.ceil(coolingTons * 2) / 2, // Round to nearest 0.5 ton
    };
  };

  const result = calculateBTU();

  // Equipment sizing guidance
  const getEquipmentGuidance = (tons) => {
    if (tons <= 1.5) return { size: '1.5 Ton', typical: '18,000 BTU' };
    if (tons <= 2) return { size: '2 Ton', typical: '24,000 BTU' };
    if (tons <= 2.5) return { size: '2.5 Ton', typical: '30,000 BTU' };
    if (tons <= 3) return { size: '3 Ton', typical: '36,000 BTU' };
    if (tons <= 3.5) return { size: '3.5 Ton', typical: '42,000 BTU' };
    if (tons <= 4) return { size: '4 Ton', typical: '48,000 BTU' };
    if (tons <= 5) return { size: '5 Ton', typical: '60,000 BTU' };
    return { size: '5+ Ton', typical: 'Multiple units or commercial' };
  };

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Room Dimensions */}
        <Section 
          title="Room Dimensions" 
          icon={Home} 
          color="#3b82f6" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Square Footage" isDarkMode={isDarkMode}>
                <Input 
                  keyboardType="numeric" 
                  value={squareFootage} 
                  onChangeText={setSquareFootage}
                  placeholder="e.g., 1500"
                  isDarkMode={isDarkMode}
                  unit="sq ft"
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Ceiling Height" isDarkMode={isDarkMode}>
                <Select 
                  value={ceilingHeight} 
                  onValueChange={setCeilingHeight}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: '8', label: '8 ft (Standard)' },
                    { value: '9', label: '9 ft' },
                    { value: '10', label: '10 ft' },
                    { value: '11', label: '11 ft' },
                    { value: '12', label: '12 ft (Vaulted)' },
                    { value: '14', label: '14 ft' },
                    { value: '16', label: '16 ft' },
                  ]}
                />
              </InputGroup>
            </View>
          </View>
        </Section>

        {/* Environmental Factors */}
        <Section 
          title="Environmental Factors" 
          icon={Sun} 
          color="#f59e0b" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Climate Zone" isDarkMode={isDarkMode}>
                <Select 
                  value={climateZone} 
                  onValueChange={setClimateZone}
                  isDarkMode={isDarkMode}
                  options={Object.entries(climateMultipliers).map(([key, val]) => ({
                    value: key,
                    label: val.label
                  }))}
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Sun Exposure" isDarkMode={isDarkMode}>
                <Select 
                  value={sunExposure} 
                  onValueChange={setSunExposure}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'shaded', label: 'Heavily Shaded' },
                    { value: 'average', label: 'Average' },
                    { value: 'sunny', label: 'Sunny' },
                    { value: 'very-sunny', label: 'Very Sunny (West)' },
                  ]}
                />
              </InputGroup>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Insulation Quality" isDarkMode={isDarkMode}>
                <Select 
                  value={insulation} 
                  onValueChange={setInsulation}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'poor', label: 'Poor (Old home)' },
                    { value: 'average', label: 'Average' },
                    { value: 'good', label: 'Good' },
                    { value: 'excellent', label: 'Excellent (New)' },
                  ]}
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Window Area" isDarkMode={isDarkMode}>
                <Select 
                  value={windowArea} 
                  onValueChange={setWindowArea}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'minimal', label: 'Minimal' },
                    { value: 'average', label: 'Average' },
                    { value: 'large', label: 'Large Windows' },
                    { value: 'extensive', label: 'Floor-to-Ceiling' },
                  ]}
                />
              </InputGroup>
            </View>
          </View>
        </Section>

        {/* Additional Factors */}
        <Section 
          title="Additional Factors" 
          icon={Thermometer} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Number of Occupants" isDarkMode={isDarkMode}>
                <Select 
                  value={occupants} 
                  onValueChange={setOccupants}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: '1', label: '1 person' },
                    { value: '2', label: '2 people' },
                    { value: '3', label: '3 people' },
                    { value: '4', label: '4 people' },
                    { value: '5', label: '5 people' },
                    { value: '6', label: '6+ people' },
                  ]}
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Includes Kitchen?" isDarkMode={isDarkMode}>
                <Select 
                  value={kitchenArea} 
                  onValueChange={setKitchenArea}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes (+4,000 BTU)' },
                  ]}
                />
              </InputGroup>
            </View>
          </View>
        </Section>

        {/* Results */}
        {result && (
          <Section isDarkMode={isDarkMode}>
            <View style={styles.resultsGrid}>
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Cooling Capacity"
                  value={result.coolingBTU.toLocaleString()}
                  unit="BTU/hr"
                  color="#3b82f6"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
              
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Cooling Tonnage"
                  value={result.coolingTons}
                  unit="Tons"
                  color="#10b981"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>

            <View style={styles.resultsGrid}>
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Heating Capacity"
                  value={result.heatingBTU.toLocaleString()}
                  unit="BTU/hr"
                  color="#f59e0b"
                  isDarkMode={isDarkMode}
                />
              </View>
              
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Recommended Unit"
                  value={getEquipmentGuidance(result.recommendedTons).size}
                  unit={getEquipmentGuidance(result.recommendedTons).typical}
                  color="#8b5cf6"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>

            {/* Sizing Note */}
            <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode}>
              <View>
                <Text style={[styles.noteTitle, { color: colors.text }]}>
                  Equipment Recommendation
                </Text>
                <Text style={[styles.noteText, { color: colors.subtext }]}>
                  Based on your inputs, a {getEquipmentGuidance(result.recommendedTons).size} system ({getEquipmentGuidance(result.recommendedTons).typical}) should adequately condition this space.
                </Text>
              </View>
            </InfoBox>
          </Section>
        )}

        {/* Important Notes */}
        <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.warningTitle, { color: colors.text }]}>
              Rough Estimate Only
            </Text>
            <Text style={[styles.warningText, { color: colors.subtext }]}>
              This calculator provides a rough estimate. For accurate sizing, perform a full Manual J load calculation which accounts for building orientation, ductwork, infiltration, and local design temperatures.
            </Text>
          </View>
        </InfoBox>

        {/* Quick Reference */}
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.infoTitle, { color: colors.text }]}>Quick Reference</Text>
            <Text style={[styles.infoText, { color: colors.subtext }]}>
              • 1 Ton = 12,000 BTU/hr{'\n'}
              • Rule of thumb: 400-600 sq ft per ton{'\n'}
              • Oversizing causes short cycling & humidity issues{'\n'}
              • Undersizing causes poor comfort & high bills
            </Text>
          </View>
        </InfoBox>
      </CalculatorLayout>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  inputHalf: {
    flex: 1,
  },
  resultsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  resultHalf: {
    flex: 1,
    minWidth: 0,
  },
  noteTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 18,
  },
  warningTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    lineHeight: 18,
  },
  infoTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default BTUCalculator;
