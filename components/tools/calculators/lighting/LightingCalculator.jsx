import React, { useState, forwardRef } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet,
} from 'react-native';
import { Sun, Grid3X3, Zap, CheckCircle, Info } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup
} from '../CalculatorLayout';
import { getColors } from '../../../../constants/theme';

// Room type data with foot-candle recommendations
const ROOM_TYPES = {
  living: { name: 'Living Room', footCandles: 20 },
  bedroom: { name: 'Bedroom', footCandles: 20 },
  kitchen: { name: 'Kitchen', footCandles: 50 },
  bathroom: { name: 'Bathroom', footCandles: 50 },
  office: { name: 'Office/Study', footCandles: 50 },
  dining: { name: 'Dining Room', footCandles: 30 },
  hallway: { name: 'Hallway', footCandles: 10 },
  garage: { name: 'Garage/Workshop', footCandles: 50 },
  retail: { name: 'Retail', footCandles: 50 },
  warehouse: { name: 'Warehouse', footCandles: 30 }
};

// Fixture types with spacing ratios
const FIXTURE_TYPES = {
  recessed: { name: 'Recessed Downlight', spacingRatio: 1.5 },
  pendant: { name: 'Pendant', spacingRatio: 1.0 },
  track: { name: 'Track Light', spacingRatio: 2.0 },
  fluorescent: { name: 'Fluorescent/LED Panel', spacingRatio: 1.2 },
  surface: { name: 'Surface Mount', spacingRatio: 1.4 }
};

// Building types with watts per sq ft
const BUILDING_TYPES = {
  office: { name: 'Office', wattsPerSqFt: 3.5 },
  retail: { name: 'Retail', wattsPerSqFt: 4.2 },
  warehouse: { name: 'Warehouse', wattsPerSqFt: 1.3 },
  hospital: { name: 'Hospital', wattsPerSqFt: 3.7 },
  school: { name: 'School', wattsPerSqFt: 3.4 },
  restaurant: { name: 'Restaurant', wattsPerSqFt: 3.5 },
  residential: { name: 'Residential', wattsPerSqFt: 3.0 }
};

// Select options
const roomTypeOptions = Object.entries(ROOM_TYPES).map(([key, data]) => ({
  value: key,
  label: `${data.name} (${data.footCandles} fc)`
}));

const fixtureTypeOptions = Object.entries(FIXTURE_TYPES).map(([key, data]) => ({
  value: key,
  label: data.name
}));

const buildingTypeOptions = Object.entries(BUILDING_TYPES).map(([key, data]) => ({
  value: key,
  label: `${data.name} (${data.wattsPerSqFt} W/sq ft)`
}));

const LightingCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [activeTab, setActiveTab] = useState('lumens');
  
  const colors = getColors(isDarkMode);

  // State for Lumens Calculator
  const [roomLength, setRoomLength] = useState('');
  const [roomWidth, setRoomWidth] = useState('');
  const [roomType, setRoomType] = useState('living');
  const [lumensPerFixture, setLumensPerFixture] = useState('');

  // State for Fixture Spacing Calculator
  const [spacingRoomLength, setSpacingRoomLength] = useState('');
  const [spacingRoomWidth, setSpacingRoomWidth] = useState('');
  const [ceilingHeight, setCeilingHeight] = useState('8');
  const [fixtureType, setFixtureType] = useState('recessed');

  // State for Watts Calculator
  const [area, setArea] = useState('');
  const [buildingType, setBuildingType] = useState('office');

  const tabs = [
    { id: 'lumens', label: 'Room Lumens' },
    { id: 'spacing', label: 'Fixture Spacing' },
    { id: 'watts', label: 'Watts/Sq Ft' }
  ];

  // Calculate lumens
  const calculateLumens = () => {
    if (!roomLength || !roomWidth) return null;
    const areaValue = parseFloat(roomLength) * parseFloat(roomWidth);
    const footCandles = ROOM_TYPES[roomType].footCandles;
    const totalLumens = areaValue * footCandles;
    const fixtures = lumensPerFixture ? Math.ceil(totalLumens / parseFloat(lumensPerFixture)) : null;
    
    return {
      area: areaValue.toFixed(0),
      footCandles,
      totalLumens: totalLumens.toFixed(0),
      fixtures
    };
  };

  // Calculate fixture spacing
  const calculateSpacing = () => {
    if (!spacingRoomLength || !spacingRoomWidth || !ceilingHeight) return null;
    const height = parseFloat(ceilingHeight);
    const mountingHeight = height - 2.5; // Work plane at 2.5 feet
    const spacingRatio = FIXTURE_TYPES[fixtureType].spacingRatio;
    const maxSpacing = mountingHeight * spacingRatio;
    
    const length = parseFloat(spacingRoomLength);
    const width = parseFloat(spacingRoomWidth);
    
    const fixturesLength = Math.ceil(length / maxSpacing);
    const fixturesWidth = Math.ceil(width / maxSpacing);
    const totalFixtures = fixturesLength * fixturesWidth;
    
    const actualSpacingLength = length / fixturesLength;
    const actualSpacingWidth = width / fixturesWidth;
    
    return {
      mountingHeight: mountingHeight.toFixed(1),
      maxSpacing: maxSpacing.toFixed(1),
      fixturesLength,
      fixturesWidth,
      totalFixtures,
      actualSpacingLength: actualSpacingLength.toFixed(1),
      actualSpacingWidth: actualSpacingWidth.toFixed(1)
    };
  };

  // Calculate watts
  const calculateWatts = () => {
    if (!area) return null;
    const areaValue = parseFloat(area);
    const wattsPerSqFt = BUILDING_TYPES[buildingType].wattsPerSqFt;
    const totalWatts = areaValue * wattsPerSqFt;
    const amperage = totalWatts / 120;
    const circuits = Math.ceil(amperage / 16); // 80% of 20A circuit
    
    return {
      wattsPerSqFt,
      totalWatts: totalWatts.toFixed(0),
      amperage: amperage.toFixed(1),
      circuits
    };
  };

  const lumensResult = calculateLumens();
  const spacingResult = calculateSpacing();
  const wattsResult = calculateWatts();

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Tab Navigation */}
        <TabGroup
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          isDarkMode={isDarkMode}
        />

        <View style={styles.tabSpacer} />

        {/* Lumens Calculator */}
        {activeTab === 'lumens' && (
          <>
            <Section 
              title="Room Lumens Calculator" 
              icon={Sun} 
              color="#f59e0b" 
              isDarkMode={isDarkMode}
            >
              <InputGroup label="Room Length" isDarkMode={isDarkMode}>
                <Input
                  value={roomLength}
                  onChangeText={setRoomLength}
                  keyboardType="decimal-pad"
                  placeholder="Enter length"
                  isDarkMode={isDarkMode}
                  unit="ft"
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup label="Room Width" isDarkMode={isDarkMode}>
                <Input
                  value={roomWidth}
                  onChangeText={setRoomWidth}
                  keyboardType="decimal-pad"
                  placeholder="Enter width"
                  isDarkMode={isDarkMode}
                  unit="ft"
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup label="Room Type" isDarkMode={isDarkMode}>
                <Select
                  value={roomType}
                  onValueChange={setRoomType}
                  isDarkMode={isDarkMode}
                  options={roomTypeOptions}
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup 
                label="Lumens per Fixture" 
                helpText="Optional - to calculate fixture count"
                isDarkMode={isDarkMode}
              >
                <Input
                  value={lumensPerFixture}
                  onChangeText={setLumensPerFixture}
                  keyboardType="decimal-pad"
                  placeholder="e.g., 800"
                  isDarkMode={isDarkMode}
                  unit="lm"
                />
              </InputGroup>
            </Section>

            {lumensResult && (
              <Section isDarkMode={isDarkMode}>
                <View style={styles.resultsGrid}>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Room Area"
                      value={lumensResult.area}
                      unit="sq ft"
                      color="#6b7280"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Total Lumens Needed"
                      value={parseInt(lumensResult.totalLumens).toLocaleString()}
                      unit="lumens"
                      color="#3b82f6"
                      variant="prominent"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                {lumensResult.fixtures && (
                  <ResultCard
                    label="Fixtures Needed"
                    value={lumensResult.fixtures}
                    unit="fixtures"
                    color="#10b981"
                    variant="prominent"
                    isDarkMode={isDarkMode}
                  />
                )}

                <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Lighting Requirements">
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Recommended level:</Text> {lumensResult.footCandles} foot-candles
                    </Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Calculation:</Text> {lumensResult.area} sq ft × {lumensResult.footCandles} fc = {parseInt(lumensResult.totalLumens).toLocaleString()} lumens
                    </Text>
                    {lumensResult.fixtures && (
                      <Text style={[styles.infoText, { color: colors.text }]}>
                        <Text style={styles.boldText}>Fixtures:</Text> {parseInt(lumensResult.totalLumens).toLocaleString()} lm ÷ {lumensPerFixture} lm = {lumensResult.fixtures} fixtures
                      </Text>
                    )}
                  </View>
                </InfoBox>

                <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Lighting Tips">
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoText, { color: colors.text }]}>• LED bulbs typically produce 60-100 lumens per watt</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• Layer lighting: combine ambient, task, and accent lighting</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• Dark wall colors absorb light; increase lumens by 10-20%</Text>
                  </View>
                </InfoBox>
              </Section>
            )}
          </>
        )}

        {/* Fixture Spacing Calculator */}
        {activeTab === 'spacing' && (
          <>
            <Section 
              title="Fixture Spacing Calculator" 
              icon={Grid3X3} 
              color="#8b5cf6" 
              isDarkMode={isDarkMode}
            >
              <InputGroup label="Room Length" isDarkMode={isDarkMode}>
                <Input
                  value={spacingRoomLength}
                  onChangeText={setSpacingRoomLength}
                  keyboardType="decimal-pad"
                  placeholder="Enter length"
                  isDarkMode={isDarkMode}
                  unit="ft"
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup label="Room Width" isDarkMode={isDarkMode}>
                <Input
                  value={spacingRoomWidth}
                  onChangeText={setSpacingRoomWidth}
                  keyboardType="decimal-pad"
                  placeholder="Enter width"
                  isDarkMode={isDarkMode}
                  unit="ft"
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup label="Ceiling Height" isDarkMode={isDarkMode}>
                <Input
                  value={ceilingHeight}
                  onChangeText={setCeilingHeight}
                  keyboardType="decimal-pad"
                  placeholder="8"
                  isDarkMode={isDarkMode}
                  unit="ft"
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup label="Fixture Type" isDarkMode={isDarkMode}>
                <Select
                  value={fixtureType}
                  onValueChange={setFixtureType}
                  isDarkMode={isDarkMode}
                  options={fixtureTypeOptions}
                />
              </InputGroup>
            </Section>

            {spacingResult && (
              <Section isDarkMode={isDarkMode}>
                <View style={styles.resultsGrid}>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Total Fixtures"
                      value={spacingResult.totalFixtures}
                      unit={`${spacingResult.fixturesLength} × ${spacingResult.fixturesWidth} grid`}
                      color="#8b5cf6"
                      variant="prominent"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Max Spacing"
                      value={spacingResult.maxSpacing}
                      unit="feet"
                      color="#6b7280"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Spacing Results">
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Length:</Text> Space fixtures {spacingResult.actualSpacingLength} ft apart
                    </Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Width:</Text> Space fixtures {spacingResult.actualSpacingWidth} ft apart
                    </Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Mounting Height:</Text> {spacingResult.mountingHeight} ft (ceiling - 2.5 ft work plane)
                    </Text>
                  </View>
                </InfoBox>

                <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Spacing Ratios">
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>Recessed:</Text> 1.5:1 ratio - general ambient</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>Pendant:</Text> 1:1 ratio - focused task lighting</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>Track:</Text> 2:1 ratio - adjustable accent</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>Surface:</Text> 1.4:1 ratio - ceiling-mounted</Text>
                  </View>
                </InfoBox>
              </Section>
            )}
          </>
        )}

        {/* Watts per Sq Ft Calculator */}
        {activeTab === 'watts' && (
          <>
            <Section 
              title="Watts per Sq Ft Calculator" 
              icon={Zap} 
              color="#10b981" 
              isDarkMode={isDarkMode}
            >
              <InputGroup label="Building Area" isDarkMode={isDarkMode}>
                <Input
                  value={area}
                  onChangeText={setArea}
                  keyboardType="decimal-pad"
                  placeholder="Enter area"
                  isDarkMode={isDarkMode}
                  unit="sq ft"
                />
              </InputGroup>

              <View style={styles.spacer} />

              <InputGroup label="Building Type" isDarkMode={isDarkMode}>
                <Select
                  value={buildingType}
                  onValueChange={setBuildingType}
                  isDarkMode={isDarkMode}
                  options={buildingTypeOptions}
                />
              </InputGroup>
            </Section>

            {wattsResult && (
              <Section isDarkMode={isDarkMode}>
                <View style={styles.resultsGrid}>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Total Lighting Load"
                      value={parseInt(wattsResult.totalWatts).toLocaleString()}
                      unit="watts"
                      color="#10b981"
                      variant="prominent"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Required Circuits"
                      value={wattsResult.circuits}
                      unit="× 20A circuits"
                      color="#3b82f6"
                      variant="prominent"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                <View style={styles.resultsGrid}>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Unit Load"
                      value={wattsResult.wattsPerSqFt}
                      unit="W/sq ft"
                      color="#6b7280"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Current @ 120V"
                      value={wattsResult.amperage}
                      unit="Amps"
                      color="#6b7280"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode} title="Calculation Summary">
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Load:</Text> {area} sq ft × {wattsResult.wattsPerSqFt} W/sq ft = {parseInt(wattsResult.totalWatts).toLocaleString()} watts
                    </Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      <Text style={styles.boldText}>Circuits:</Text> {wattsResult.amperage} A ÷ 16A (80% of 20A) = {wattsResult.circuits} circuits
                    </Text>
                  </View>
                </InfoBox>

                <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="NEC Requirements">
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>NEC Table 220.12:</Text> General lighting loads by occupancy</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>NEC 210.19(A)(1):</Text> Branch circuit ampacity requirements</Text>
                    <Text style={[styles.infoText, { color: colors.text }]}>• <Text style={styles.boldText}>NEC 210.20(A):</Text> Continuous loads require 125% sizing</Text>
                  </View>
                </InfoBox>
              </Section>
            )}
          </>
        )}

        {/* NEC Reference */}
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.necTitle, { color: colors.text }]}>Reference Information:</Text>
            <Text style={[styles.necText, { color: colors.text }]}>
              NEC Table 220.12 - General Lighting Loads • IES Recommended Light Levels • 1 foot-candle = 1 lumen per square foot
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
  spacer: {
    height: 12,
  },
  tabSpacer: {
    height: 16,
  },
  resultsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  resultHalf: {
    flex: 1,
  },
  infoContent: {
    gap: 4,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '600',
  },
  necTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  necText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default LightingCalculator;