import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { AlertTriangle, CheckCircle, Zap, Thermometer, Info } from 'lucide-react-native';
import {
  wireMaterials,
  temperatureRatings,
  wireSizes,
  ambientTemperatures,
  getBaseAmpacity,
  calculateDeratedAmpacity,
  getOCPDLimit,
  getCommonApplications,
  formatTempRating,
  formatAmbientTemp,
  formatWireSize
} from '../../../data/ampacityData';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox
} from './CalculatorLayout';

const AmpacityLookupCalculator = ({ isDarkMode = false }) => {
  const [wireSize, setWireSize] = useState('12');
  const [wireType, setWireType] = useState('copper');
  const [tempRating, setTempRating] = useState('75C');
  const [ambientTemp, setAmbientTemp] = useState('30');
  const [numConductors, setNumConductors] = useState('3');
  const [continuousLoad, setContinuousLoad] = useState(false);

  const colors = isDarkMode ? 
    { text: '#f9fafb', subtext: '#9ca3af' } : 
    { text: '#111827', subtext: '#6b7280' };

  const currentAmpacity = getBaseAmpacity(wireType, tempRating, wireSize);
  const ocpdLimit = getOCPDLimit(wireType, wireSize);
  const deratingResults = calculateDeratedAmpacity(
    currentAmpacity,
    tempRating,
    ambientTemp,
    numConductors,
    continuousLoad
  );
  const hasDerating = deratingResults.tempFactor !== 1.00 || deratingResults.conductorFactor !== 1.00 || continuousLoad;

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Wire Selection */}
      <Section 
        title="Wire Selection" 
        icon={Zap} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <InputGroup label="Wire Size" isDarkMode={isDarkMode}>
          <Select 
            value={wireSize} 
            onValueChange={setWireSize}
            isDarkMode={isDarkMode}
            options={wireSizes}
          />
        </InputGroup>

        <View style={styles.gridRow}>
          <View style={styles.gridItem}>
            <InputGroup label="Wire Material" isDarkMode={isDarkMode}>
              <Select 
                value={wireType} 
                onValueChange={setWireType}
                isDarkMode={isDarkMode}
                options={wireMaterials}
              />
            </InputGroup>
          </View>

          <View style={styles.gridItem}>
            <InputGroup label="Temperature Rating" isDarkMode={isDarkMode}>
              <Select 
                value={tempRating} 
                onValueChange={setTempRating}
                isDarkMode={isDarkMode}
                options={temperatureRatings}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {/* Derating Factors */}
      <Section 
        title="Derating Factors" 
        icon={Thermometer} 
        color="#f59e0b" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.gridRow}>
          <View style={styles.gridItem}>
            <InputGroup label="Ambient Temperature" isDarkMode={isDarkMode}>
              <Select 
                value={ambientTemp} 
                onValueChange={setAmbientTemp}
                isDarkMode={isDarkMode}
                options={ambientTemperatures}
              />
            </InputGroup>
          </View>
          
          <View style={styles.gridItem}>
            <InputGroup 
              label="Current-Carrying Conductors" 
              helpText="Number in raceway/cable"
              isDarkMode={isDarkMode}
            >
              <Input
                value={numConductors}
                onChangeText={setNumConductors}
                keyboardType="numeric"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
        
        <Pressable 
          onPress={() => setContinuousLoad(!continuousLoad)}
          style={styles.checkboxContainer}
        >
          <View style={[
            styles.checkbox,
            continuousLoad && styles.checkboxChecked
          ]}>
            {continuousLoad && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={[styles.checkboxLabel, { color: colors.text }]}>
            Continuous Load (3+ hours) - Apply 80% factor
          </Text>
        </Pressable>

        <InfoBox type="info" isDarkMode={isDarkMode} title="Applied Factors">
          <View style={styles.factorRow}>
            <Text style={{ color: colors.text }}>Temperature Factor:</Text>
            <Text style={[styles.factorValue, { color: colors.text }]}>
              ×{deratingResults.tempFactor.toFixed(2)}
            </Text>
          </View>
          <View style={styles.factorRow}>
            <Text style={{ color: colors.text }}>Conductor Adjustment:</Text>
            <Text style={[styles.factorValue, { color: colors.text }]}>
              ×{deratingResults.conductorFactor.toFixed(2)}
            </Text>
          </View>
          {continuousLoad && (
            <View style={styles.factorRow}>
              <Text style={{ color: colors.text }}>Continuous Load:</Text>
              <Text style={[styles.factorValue, { color: colors.text }]}>×0.80</Text>
            </View>
          )}
        </InfoBox>
      </Section>

      {/* Results */}
      <Section 
        title="Ampacity Results" 
        icon={CheckCircle} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.resultsGrid}>
          <ResultCard
            label="Base Ampacity"
            value={deratingResults.base}
            unit="Amps"
            variant="subtle"
            isDarkMode={isDarkMode}
          />
          
          {hasDerating && (
            <>
              <ResultCard
                label="Derated"
                value={deratingResults.derated}
                unit="Amps"
                variant="subtle"
                isDarkMode={isDarkMode}
              />
              
              <ResultCard
                label="Final Ampacity"
                value={continuousLoad ? deratingResults.continuous : deratingResults.derated}
                unit="Amps"
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </>
          )}
        </View>

        <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode}>
          <Text style={{ color: colors.text }}>
            <Text style={{ fontWeight: '600' }}>Wire:</Text> {formatWireSize(wireSize)} {wireType}
          </Text>
          <Text style={{ color: colors.text, marginTop: 4 }}>
            <Text style={{ fontWeight: '600' }}>Temperature Rating:</Text> {formatTempRating(tempRating)}
          </Text>
        </InfoBox>

        {ocpdLimit && (
          <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
            <Text style={{ fontWeight: '600', fontSize: 14 }}>
              NEC 240.4(D) Limit: {ocpdLimit}A max overcurrent protection
            </Text>
          </InfoBox>
        )}

        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Common Applications">
          <Text style={{ fontSize: 13 }}>
            {getCommonApplications(currentAmpacity, wireSize)}
          </Text>
        </InfoBox>
      </Section>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  gridRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  gridItem: {
    flex: 1
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 8
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderRadius: 4,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxChecked: {
    backgroundColor: '#3b82f6'
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1
  },
  factorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    fontSize: 13
  },
  factorValue: {
    fontWeight: '600'
  },
  resultsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    flexWrap: 'wrap'
  }
});

export default AmpacityLookupCalculator;