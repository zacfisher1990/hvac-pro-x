import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { CheckCircle } from 'lucide-react-native';
import { 
  OffsetBendIcon, 
  BackToBackIcon, 
  ThreePointSaddleIcon, 
  FourPointSaddleIcon 
} from './ElectricalIcons';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox
} from './CalculatorLayout';

// Offset Bend Calculator
const OffsetBendCalculator = ({ offsetData, setOffsetData, isDarkMode }) => {
  const multipliers = {
    '10': { distance: 6.0, shrink: 0.01 },
    '22.5': { distance: 2.6, shrink: 0.06 },
    '30': { distance: 2.0, shrink: 0.25 },
    '45': { distance: 1.4, shrink: 0.41 },
    '60': { distance: 1.2, shrink: 0.58 }
  };

  const calculateOffset = () => {
    if (!offsetData.obstacleHeight) return null;
    const height = parseFloat(offsetData.obstacleHeight);
    const mult = multipliers[offsetData.bendAngle];
    
    return {
      distanceBetweenBends: (height * mult.distance).toFixed(2),
      shrinkage: (height * mult.shrink).toFixed(2),
      angle: offsetData.bendAngle
    };
  };

  const results = calculateOffset();

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup 
            label="Obstacle Height" 
            helpText="Height to clear obstacle"
            isDarkMode={isDarkMode}
          >
            <Input
              value={offsetData.obstacleHeight}
              onChangeText={(text) => setOffsetData(prev => ({...prev, obstacleHeight: text}))}
              placeholder="Enter height"
              isDarkMode={isDarkMode}
              unit="in"
              keyboardType="decimal-pad"
            />
          </InputGroup>
        </View>

        <View style={styles.inputItem}>
          <InputGroup 
            label="Bend Angle" 
            helpText="Most common: 30° or 45°"
            isDarkMode={isDarkMode}
          >
            <Select
              value={offsetData.bendAngle}
              onValueChange={(value) => setOffsetData(prev => ({...prev, bendAngle: value}))}
              isDarkMode={isDarkMode}
              options={[
                { value: '10', label: '10°' },
                { value: '22.5', label: '22.5°' },
                { value: '30', label: '30°' },
                { value: '45', label: '45°' },
                { value: '60', label: '60°' }
              ]}
            />
          </InputGroup>
        </View>
      </View>

      {results && (
        <View>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Distance Between Bends"
                value={`${results.distanceBetweenBends}"`}
                unit=""
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultItem}>
              <ResultCard
                label="Shrinkage"
                value={`${results.shrinkage}"`}
                unit=""
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="How to Make the Bend">
            <Text style={styles.infoText}>
              Mark first bend, measure {results.distanceBetweenBends}" from center of first bend, then make second bend at {results.angle}°.
            </Text>
          </InfoBox>
        </View>
      )}
    </View>
  );
};

// Back-to-Back 90° Calculator
const BackToBackCalculator = ({ backToBackData, setBackToBackData, isDarkMode }) => {
  // Take-up and deduction values for 90° bends by conduit size
  // Take-up: distance from back of bend to start of stub
  // Deduction: amount to subtract from desired stub height
  const conduitData = {
    '1/2': { takeup: 5, deduction: 5, gain: 3 },
    '3/4': { takeup: 6, deduction: 6, gain: 4 },
    '1': { takeup: 8, deduction: 8, gain: 5 },
    '1-1/4': { takeup: 11, deduction: 11, gain: 6 },
    '1-1/2': { takeup: 14, deduction: 14, gain: 8 },
    '2': { takeup: 16, deduction: 16, gain: 10 },
    '2-1/2': { takeup: 21, deduction: 21, gain: 12 },
    '3': { takeup: 26, deduction: 26, gain: 15 },
    '3-1/2': { takeup: 30, deduction: 30, gain: 17 },
    '4': { takeup: 34, deduction: 34, gain: 19 }
  };

  const calculateBackToBack = () => {
    if (!backToBackData.distanceBetween) return null;
    
    const distance = parseFloat(backToBackData.distanceBetween);
    const data = conduitData[backToBackData.conduitSize];
    
    // For back-to-back 90s, we need to account for the gain
    // The gain is the amount of conduit "saved" when making a 90° bend
    // Distance between marks = Desired distance - (2 × gain)
    // Or using deductions: Distance between marks = Desired distance - deduction - deduction
    
    const gain = data.gain;
    const deduction = data.deduction;
    
    // Method 1: Using gain (more accurate)
    const distanceBetweenMarks = distance - (2 * gain);
    
    // Method 2: Traditional formula
    // First mark from end = first stub height - deduction (if doing stub first)
    // For back-to-back where you know the distance between backs of bends:
    // Mark to mark distance = distance between backs - (2 × developed length adjustment)
    
    return {
      distanceBetweenMarks: distanceBetweenMarks.toFixed(2),
      gain: gain,
      deduction: deduction,
      takeup: data.takeup,
      originalDistance: distance.toFixed(2)
    };
  };

  const results = calculateBackToBack();

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup 
            label="Distance Between 90s" 
            helpText="Back of bend to back of bend"
            isDarkMode={isDarkMode}
          >
            <Input
              value={backToBackData.distanceBetween}
              onChangeText={(text) => setBackToBackData(prev => ({...prev, distanceBetween: text}))}
              placeholder="Enter distance"
              isDarkMode={isDarkMode}
              unit="in"
              keyboardType="decimal-pad"
            />
          </InputGroup>
        </View>

        <View style={styles.inputItem}>
          <InputGroup label="Conduit Size" isDarkMode={isDarkMode}>
            <Select
              value={backToBackData.conduitSize}
              onValueChange={(value) => setBackToBackData(prev => ({...prev, conduitSize: value}))}
              isDarkMode={isDarkMode}
              options={Object.keys(conduitData).map(size => ({
                value: size,
                label: `${size}"`
              }))}
            />
          </InputGroup>
        </View>
      </View>

      {results && (
        <View>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Mark to Mark"
                value={`${results.distanceBetweenMarks}"`}
                unit=""
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultItem}>
              <ResultCard
                label="Gain per 90°"
                value={`${results.gain}"`}
                unit=""
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="How to Bend">
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Step 1:</Text> Make your first 90° bend{'\n'}
              <Text style={styles.boldText}>Step 2:</Text> From the back of the first bend, measure {results.distanceBetweenMarks}" and mark the conduit{'\n'}
              <Text style={styles.boldText}>Step 3:</Text> Align mark with the star on the bender, bend to 90°
            </Text>
          </InfoBox>

          <InfoBox type="info" isDarkMode={isDarkMode}>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Formula:</Text> Mark distance = {results.originalDistance}" - (2 × {results.gain}" gain) = {results.distanceBetweenMarks}"{'\n'}
              <Text style={styles.boldText}>Take-up:</Text> {results.takeup}" for {backToBackData.conduitSize}" conduit{'\n'}
              <Text style={styles.boldText}>Tip:</Text> Keep both bends in the same plane by keeping the conduit flat
            </Text>
          </InfoBox>
        </View>
      )}
    </View>
  );
};

// 3-Point Saddle Calculator
const SaddleBendCalculator = ({ saddleData, setSaddleData, isDarkMode }) => {
  const calculateSaddle = () => {
    if (!saddleData.obstacleHeight) return null;
    const height = parseFloat(saddleData.obstacleHeight);
    const width = parseFloat(saddleData.obstacleWidth) || (height * 4);
    
    const shrinkage = height * 0.3;
    const distanceToOuterBends = width / 2;

    return {
      centerBend: 45,
      outerBends: 22.5,
      distanceToOuter: distanceToOuterBends.toFixed(2),
      shrinkage: shrinkage.toFixed(2),
      obstacleHeight: height.toFixed(2)
    };
  };

  const results = calculateSaddle();

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup 
            label="Obstacle Height" 
            helpText="Height to clear"
            isDarkMode={isDarkMode}
          >
            <Input
              value={saddleData.obstacleHeight}
              onChangeText={(text) => setSaddleData(prev => ({...prev, obstacleHeight: text}))}
              placeholder="Enter height"
              isDarkMode={isDarkMode}
              unit="in"
              keyboardType="decimal-pad"
            />
          </InputGroup>
        </View>

        <View style={styles.inputItem}>
          <InputGroup 
            label="Obstacle Width (Optional)" 
            helpText="Leave blank for auto (4x height)"
            isDarkMode={isDarkMode}
          >
            <Input
              value={saddleData.obstacleWidth}
              onChangeText={(text) => setSaddleData(prev => ({...prev, obstacleWidth: text}))}
              placeholder="Auto"
              isDarkMode={isDarkMode}
              unit="in"
              keyboardType="decimal-pad"
            />
          </InputGroup>
        </View>
      </View>

      {results && (
        <View>
          <View style={styles.resultsGrid}>
            <View style={styles.resultItemFull}>
              <ResultCard
                label="Center Bend"
                value={`${results.centerBend}°`}
                unit=""
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultsRow}>
              <View style={styles.resultItem}>
                <ResultCard
                  label="Outer Bends"
                  value={`${results.outerBends}°`}
                  unit="each"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
              
              <View style={styles.resultItem}>
                <ResultCard
                  label="Distance to Outer"
                  value={`${results.distanceToOuter}"`}
                  unit=""
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>
          </View>

          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Bending Steps">
            <Text style={styles.infoText}>
              1) Mark center of obstacle on conduit{'\n'}
              2) Make 45° center bend on mark{'\n'}
              3) Measure {results.distanceToOuter}" each side from center{'\n'}
              4) Make 22.5° bends at outer marks (opposite direction)
            </Text>
          </InfoBox>

          <InfoBox type="info" isDarkMode={isDarkMode}>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Shrinkage:</Text> {results.shrinkage}"{'\n'}
              <Text style={styles.boldText}>Total degrees:</Text> {results.centerBend + (results.outerBends * 2)}°
            </Text>
          </InfoBox>
        </View>
      )}
    </View>
  );
};

// 4-Point Saddle Calculator
const FourPointSaddleCalculator = ({ fourPointData, setFourPointData, isDarkMode }) => {
  const multipliers = {
    '10': { distance: 6.0, shrink: 0.01 },
    '22.5': { distance: 2.6, shrink: 0.06 },
    '30': { distance: 2.0, shrink: 0.25 },
    '45': { distance: 1.4, shrink: 0.41 },
    '60': { distance: 1.2, shrink: 0.58 }
  };

  const calculateFourPoint = () => {
    if (!fourPointData.obstacleHeight || !fourPointData.obstacleWidth) return null;
    
    const height = parseFloat(fourPointData.obstacleHeight);
    const width = parseFloat(fourPointData.obstacleWidth);
    const angle = fourPointData.bendAngle || '30';
    const mult = multipliers[angle];
    
    const offsetDistance = (height * mult.distance).toFixed(2);
    const shrinkage = (height * mult.shrink * 2).toFixed(2);
    const topDistance = width;

    return {
      offsetDistance,
      topDistance: topDistance.toFixed(2),
      shrinkage,
      angle,
      totalDegrees: parseFloat(angle) * 4
    };
  };

  const results = calculateFourPoint();

  return (
    <View>
      <View style={styles.inputRow}>
        <View style={styles.inputItem}>
          <InputGroup 
            label="Obstacle Height" 
            isDarkMode={isDarkMode}
          >
            <Input
              value={fourPointData.obstacleHeight}
              onChangeText={(text) => setFourPointData(prev => ({...prev, obstacleHeight: text}))}
              placeholder="Height"
              isDarkMode={isDarkMode}
              unit="in"
              keyboardType="decimal-pad"
            />
          </InputGroup>
        </View>

        <View style={styles.inputItem}>
          <InputGroup 
            label="Obstacle Width" 
            isDarkMode={isDarkMode}
          >
            <Input
              value={fourPointData.obstacleWidth}
              onChangeText={(text) => setFourPointData(prev => ({...prev, obstacleWidth: text}))}
              placeholder="Width"
              isDarkMode={isDarkMode}
              unit="in"
              keyboardType="decimal-pad"
            />
          </InputGroup>
        </View>
      </View>

      <InputGroup 
        label="Bend Angle" 
        helpText="Most common: 30°"
        isDarkMode={isDarkMode}
      >
        <Select
          value={fourPointData.bendAngle || '30'}
          onValueChange={(value) => setFourPointData(prev => ({...prev, bendAngle: value}))}
          isDarkMode={isDarkMode}
          options={[
            { value: '10', label: '10°' },
            { value: '22.5', label: '22.5°' },
            { value: '30', label: '30°' },
            { value: '45', label: '45°' },
            { value: '60', label: '60°' }
          ]}
        />
      </InputGroup>

      {results && (
        <View>
          <View style={styles.resultsGrid}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Offset Distance"
                value={`${results.offsetDistance}"`}
                unit=""
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultItem}>
              <ResultCard
                label="Top Distance"
                value={`${results.topDistance}"`}
                unit=""
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultItem}>
              <ResultCard
                label="Total Degrees"
                value={`${results.totalDegrees}°`}
                unit=""
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Bending Steps">
            <Text style={styles.infoText}>
              1) Make first mark{'\n'}
              2) Measure {results.offsetDistance}" → second mark{'\n'}
              3) Measure {results.topDistance}" → third mark{'\n'}
              4) Measure {results.offsetDistance}" → fourth mark{'\n'}
              5) Make all four {results.angle}° bends on arrow
            </Text>
          </InfoBox>

          <InfoBox type="info" isDarkMode={isDarkMode}>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Shrinkage:</Text> {results.shrinkage}"{'\n'}
              <Text style={styles.boldText}>Tip:</Text> Two back-to-back offsets: first goes up, second comes back down
            </Text>
          </InfoBox>
        </View>
      )}
    </View>
  );
};

// Custom Tab Icon component to handle our SVG icons
const TabIcon = ({ type, size, color }) => {
  switch (type) {
    case 'offset':
      return <OffsetBendIcon size={size} color={color} />;
    case 'backtoback':
      return <BackToBackIcon size={size} color={color} />;
    case 'saddle':
      return <ThreePointSaddleIcon size={size} color={color} />;
    case 'fourpoint':
      return <FourPointSaddleIcon size={size} color={color} />;
    default:
      return null;
  }
};

// Main Component
const ConduitBendingCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [activeTab, setActiveTab] = useState('offset');
  const [offsetData, setOffsetData] = useState({ obstacleHeight: '', bendAngle: '30' });
  const [backToBackData, setBackToBackData] = useState({ distanceBetween: '', conduitSize: '1/2' });
  const [saddleData, setSaddleData] = useState({ obstacleHeight: '', obstacleWidth: '' });
  const [fourPointData, setFourPointData] = useState({ 
    obstacleHeight: '', 
    obstacleWidth: '', 
    bendAngle: '30' 
  });

  const colors = isDarkMode ? 
    { text: '#f9fafb', subtext: '#9ca3af' } : 
    { text: '#111827', subtext: '#6b7280' };

  const tabs = [
    { id: 'offset', label: 'Offset' },
    { id: 'backtoback', label: 'Back-to-Back' },
    { id: 'saddle', label: '3-Point' },
    { id: 'fourpoint', label: '4-Point' }
  ];

  // Expose methods via ref (for PDF export if needed)
  useImperativeHandle(ref, () => ({
    exportToPDF: () => {
      // Note: PDF export would need to be implemented separately for React Native
      console.log('PDF export not yet implemented in React Native version');
    }
  }));

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Tab Navigation */}
      <Section isDarkMode={isDarkMode} style={styles.tabSection}>
        <View style={styles.tabGrid}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tab,
                  {
                    backgroundColor: isActive ? '#3b82f6' : (isDarkMode ? '#1a1a1a' : '#f3f4f6')
                  }
                ]}
              >
                <TabIcon 
                  type={tab.id}
                  size={18} 
                  color={isActive ? '#ffffff' : colors.text}
                />
                <Text style={[
                  styles.tabLabel,
                  { color: isActive ? '#ffffff' : colors.text }
                ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      {/* Active Tab Content */}
      <Section 
        title={
          activeTab === 'offset' ? 'Offset Bends' :
          activeTab === 'backtoback' ? 'Back-to-Back 90°' :
          activeTab === 'saddle' ? '3-Point Saddle' :
          '4-Point Saddle'
        }
        customIcon={
          <TabIcon 
            type={activeTab} 
            size={20} 
            color="#3b82f6" 
          />
        }
        color="#3b82f6"
        isDarkMode={isDarkMode}
      >
        {activeTab === 'offset' && (
          <OffsetBendCalculator 
            offsetData={offsetData} 
            setOffsetData={setOffsetData} 
            isDarkMode={isDarkMode} 
          />
        )}
        {activeTab === 'backtoback' && (
          <BackToBackCalculator 
            backToBackData={backToBackData} 
            setBackToBackData={setBackToBackData} 
            isDarkMode={isDarkMode} 
          />
        )}
        {activeTab === 'saddle' && (
          <SaddleBendCalculator 
            saddleData={saddleData} 
            setSaddleData={setSaddleData} 
            isDarkMode={isDarkMode} 
          />
        )}
        {activeTab === 'fourpoint' && (
          <FourPointSaddleCalculator 
            fourPointData={fourPointData} 
            setFourPointData={setFourPointData} 
            isDarkMode={isDarkMode} 
          />
        )}
      </Section>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  tabSection: {
    padding: 12
  },
  tabGrid: {
    flexDirection: 'row',
    gap: 8
  },
  tab: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 60
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  inputItem: {
    flex: 1
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  resultsGrid: {
    gap: 12,
    marginBottom: 12
  },
  resultItem: {
    flex: 1
  },
  resultItemFull: {
    width: '100%'
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20
  },
  boldText: {
    fontWeight: '600'
  }
});

export default ConduitBendingCalculator;