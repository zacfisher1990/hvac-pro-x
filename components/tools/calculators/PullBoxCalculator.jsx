import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Box, Plus, Trash2, Info, CheckCircle, Settings } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const pullBoxTypes = [
  { value: 'straight', label: 'Straight Pull' },
  { value: 'angle', label: 'Angle Pull' },
  { value: 'u-pull', label: 'U-Pull (Same Side)' }
];

const racewayTradeSizes = [
  { value: '0.5', label: '1/2"' },
  { value: '0.75', label: '3/4"' },
  { value: '1', label: '1"' },
  { value: '1.25', label: '1-1/4"' },
  { value: '1.5', label: '1-1/2"' },
  { value: '2', label: '2"' },
  { value: '2.5', label: '2-1/2"' },
  { value: '3', label: '3"' },
  { value: '3.5', label: '3-1/2"' },
  { value: '4', label: '4"' },
  { value: '5', label: '5"' },
  { value: '6', label: '6"' }
];

const calculateStraightPull = (largestRaceway) => {
  const size = parseFloat(largestRaceway);
  const minLength = size * 8;
  return {
    minLength,
    formula: `${size}" × 8`,
    necReference: 'NEC 314.28(A)(1)'
  };
};

const calculateAnglePull = (raceways) => {
  const sizes = raceways.map(r => parseFloat(r.size));
  const largestRaceway = Math.max(...sizes);
  const otherRaceways = sizes.filter(s => s !== largestRaceway);
  const sumOfOthers = otherRaceways.reduce((sum, size) => sum + size, 0);
  const minDistance = (largestRaceway * 6) + sumOfOthers;
  
  return {
    minDistance,
    largestRaceway,
    sumOfOthers,
    formula: `${largestRaceway}" × 6 + ${sumOfOthers.toFixed(1)}"`,
    necReference: 'NEC 314.28(A)(2)'
  };
};

const calculateUPull = (largestRaceway) => {
  const size = parseFloat(largestRaceway);
  const minDistance = size * 6;
  return {
    minDistance,
    formula: `${size}" × 6`,
    necReference: 'NEC 314.28(A)(2)'
  };
};

const PullBoxCalculator = ({ isDarkMode = false }) => {
  const [pullType, setPullType] = useState('straight');
  const [raceways, setRaceways] = useState([{ size: '1' }]);

  const colors = getColors(isDarkMode);

  const addRaceway = () => {
    setRaceways([...raceways, { size: '1' }]);
  };

  const removeRaceway = (index) => {
    if (raceways.length > 1) {
      setRaceways(raceways.filter((_, i) => i !== index));
    }
  };

  const updateRaceway = (index, value) => {
    const newRaceways = [...raceways];
    newRaceways[index].size = value;
    setRaceways(newRaceways);
  };

  const calculateDimensions = () => {
    const largestRaceway = Math.max(...raceways.map(r => parseFloat(r.size)));
    const largestRacewayStr = largestRaceway.toString();

    if (pullType === 'straight') {
      return calculateStraightPull(largestRacewayStr);
    } else if (pullType === 'angle') {
      return calculateAnglePull(raceways);
    } else if (pullType === 'u-pull') {
      return calculateUPull(largestRacewayStr);
    }
  };

  const results = calculateDimensions();

  const getPullTypeDescription = () => {
    switch (pullType) {
      case 'straight':
        return 'Straight Pull: Conduits enter and exit on opposite sides';
      case 'angle':
        return 'Angle Pull: Conduits enter on one side and exit on adjacent side (L-shaped)';
      case 'u-pull':
        return 'U-Pull: Conduits enter and exit on the same side';
      default:
        return '';
    }
  };

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Pull Box Configuration */}
      <Section 
        title="Pull Box Configuration" 
        icon={Settings} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <InputGroup label="Pull Type" isDarkMode={isDarkMode}>
          <Select
            value={pullType}
            onValueChange={setPullType}
            options={pullBoxTypes}
            isDarkMode={isDarkMode}
          />
        </InputGroup>

        <InfoBox type="info" isDarkMode={isDarkMode}>
          <Text style={{ color: colors.text }}>{getPullTypeDescription()}</Text>
        </InfoBox>
      </Section>

      {/* Raceways */}
      <Section 
        title={pullType === 'angle' ? 'Raceways on Same Wall' : 'Raceway Size'} 
        icon={Box} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        {raceways.map((raceway, index) => (
          <View 
            key={index} 
            style={[
              styles.racewayCard,
              {
                backgroundColor: colors.inputBg,
                borderColor: colors.border
              }
            ]}
          >
            <View style={styles.racewayHeader}>
              <Text style={[styles.racewayTitle, { color: colors.text }]}>
                {pullType === 'angle' 
                  ? (index === 0 ? 'Largest Raceway' : `Other Raceway ${index}`)
                  : 'Largest Raceway'
                }
              </Text>
              {pullType === 'angle' && index > 0 && (
                <Pressable onPress={() => removeRaceway(index)} style={styles.deleteButton}>
                  <Trash2 size={20} color="#dc2626" />
                </Pressable>
              )}
            </View>
            
            <InputGroup label="Trade Size" isDarkMode={isDarkMode}>
              <Select
                value={raceway.size}
                onValueChange={(value) => updateRaceway(index, value)}
                options={racewayTradeSizes}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        ))}
        
        {pullType === 'angle' && (
          <Pressable onPress={addRaceway} style={styles.addButton}>
            <Plus size={16} color="#ffffff" />
            <Text style={styles.addButtonText}>Add Other Raceway</Text>
          </Pressable>
        )}
        
        <Text style={[styles.helpText, { color: colors.subtext }]}>
          {pullType === 'straight' && 'Enter the largest raceway entering the box'}
          {pullType === 'angle' && 'Enter largest raceway first, then add any other raceways entering on the same wall'}
          {pullType === 'u-pull' && 'Enter the largest raceway entering and exiting on the same side'}
        </Text>
      </Section>

      {/* Results */}
      {results && (
        <Section 
          title="Minimum Box Dimensions" 
          icon={CheckCircle} 
          color="#f59e0b" 
          isDarkMode={isDarkMode}
        >
          <ResultCard
            label={pullType === 'straight' ? 'Minimum Length' : 'Minimum Distance'}
            value={(results.minLength || results.minDistance).toFixed(1)}
            unit={`inches (${results.formula})`}
            color="#3b82f6"
            isDarkMode={isDarkMode}
          />

          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="NEC Requirement Met">
            <Text style={{ color: colors.text }}>
              Reference: {results.necReference}{'\n'}
              These are minimum dimensions. Larger boxes may be used for ease of installation.
            </Text>
          </InfoBox>

          {pullType === 'angle' && results.largestRaceway && (
            <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Angle Pull Calculation">
              <Text style={{ color: colors.text }}>
                Step 1: Largest raceway × 6{'\n'}
                {results.largestRaceway}" × 6 = {(results.largestRaceway * 6).toFixed(1)}"{'\n\n'}
                Step 2: Add other raceways on same wall{'\n'}
                {results.sumOfOthers > 0 
                  ? `Sum of others = ${results.sumOfOthers.toFixed(1)}"`
                  : 'No other raceways'
                }{'\n\n'}
                Total: {(results.largestRaceway * 6).toFixed(1)}" + {results.sumOfOthers.toFixed(1)}" = {results.minDistance.toFixed(1)}"
              </Text>
            </InfoBox>
          )}
        </Section>
      )}

      {/* NEC Reference */}
      <InfoBox type="info" isDarkMode={isDarkMode} title="NEC 314.28 Requirements">
        <Text style={{ color: colors.text }}>
          Straight: 8× largest • Angle/U: 6× largest + others • For conductors 4 AWG or larger
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  racewayCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1
  },
  racewayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  racewayTitle: {
    fontSize: 14,
    fontWeight: '600'
  },
  deleteButton: {
    padding: 4
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600'
  },
  helpText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 8
  }
});

export default PullBoxCalculator;