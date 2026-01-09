import React, { useState, forwardRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Wind, CircleDot, Square, Info, ArrowRight } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const DuctSizingCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [mode, setMode] = useState('cfm-to-duct'); // 'cfm-to-duct' or 'duct-to-cfm'
  const [cfm, setCfm] = useState('');
  const [velocity, setVelocity] = useState('700');
  const [ductType, setDuctType] = useState('round');
  const [roundDiameter, setRoundDiameter] = useState('');
  const [rectWidth, setRectWidth] = useState('');
  const [rectHeight, setRectHeight] = useState('');

  const colors = getColors(isDarkMode);

  // Velocity recommendations by application
  const velocityGuide = {
    'residential-main': { min: 600, max: 900, label: 'Residential Main Duct' },
    'residential-branch': { min: 400, max: 600, label: 'Residential Branch' },
    'commercial-main': { min: 1000, max: 1500, label: 'Commercial Main' },
    'commercial-branch': { min: 600, max: 900, label: 'Commercial Branch' },
    'low-velocity': { min: 300, max: 500, label: 'Low Velocity/Quiet' },
  };

  // Calculate round duct diameter from CFM and velocity
  const calculateRoundDuct = (cfmValue, vel) => {
    // Area = CFM / Velocity (ft²)
    // A = π * r² => r = √(A/π) => d = 2 * √(A/π)
    const areaFt2 = cfmValue / vel;
    const areaIn2 = areaFt2 * 144; // Convert to sq inches
    const diameter = 2 * Math.sqrt(areaIn2 / Math.PI);
    return diameter;
  };

  // Calculate equivalent rectangular duct
  const calculateRectangularEquivalent = (diameter) => {
    // Common aspect ratios and their equivalent rectangular dimensions
    const aspectRatios = [
      { ratio: '1:1', width: (d) => d * 0.886, height: (d) => d * 0.886 },
      { ratio: '2:1', width: (d) => d * 1.125, height: (d) => d * 0.563 },
      { ratio: '3:1', width: (d) => d * 1.265, height: (d) => d * 0.422 },
      { ratio: '4:1', width: (d) => d * 1.370, height: (d) => d * 0.343 },
    ];
    
    return aspectRatios.map(ar => ({
      ratio: ar.ratio,
      width: Math.ceil(ar.width(diameter)),
      height: Math.ceil(ar.height(diameter)),
    }));
  };

  // Calculate CFM from duct dimensions
  const calculateCFMFromDuct = () => {
    const vel = parseFloat(velocity);
    
    if (ductType === 'round' && roundDiameter) {
      const d = parseFloat(roundDiameter);
      const areaIn2 = Math.PI * Math.pow(d / 2, 2);
      const areaFt2 = areaIn2 / 144;
      return Math.round(areaFt2 * vel);
    } else if (ductType === 'rectangular' && rectWidth && rectHeight) {
      const w = parseFloat(rectWidth);
      const h = parseFloat(rectHeight);
      const areaIn2 = w * h;
      const areaFt2 = areaIn2 / 144;
      return Math.round(areaFt2 * vel);
    }
    return null;
  };

  // Get equivalent round duct for rectangular
  const getEquivalentRound = (width, height) => {
    // De = 1.30 × ((a × b)^0.625) / ((a + b)^0.25)
    const a = width;
    const b = height;
    const de = 1.30 * Math.pow(a * b, 0.625) / Math.pow(a + b, 0.25);
    return de;
  };

  const calculateResults = () => {
    if (mode === 'cfm-to-duct') {
      if (!cfm) return null;
      
      const cfmValue = parseFloat(cfm);
      const vel = parseFloat(velocity);
      const diameter = calculateRoundDuct(cfmValue, vel);
      const rectOptions = calculateRectangularEquivalent(diameter);
      
      // Standard round duct sizes
      const standardSizes = [4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24];
      const recommendedSize = standardSizes.find(s => s >= diameter) || standardSizes[standardSizes.length - 1];
      
      return {
        type: 'cfm-to-duct',
        calculatedDiameter: diameter.toFixed(1),
        recommendedDiameter: recommendedSize,
        velocity: vel,
        cfm: cfmValue,
        rectangularOptions: rectOptions,
      };
    } else {
      const resultCFM = calculateCFMFromDuct();
      if (!resultCFM) return null;
      
      let equivRound = null;
      if (ductType === 'rectangular' && rectWidth && rectHeight) {
        equivRound = getEquivalentRound(parseFloat(rectWidth), parseFloat(rectHeight));
      }
      
      return {
        type: 'duct-to-cfm',
        cfm: resultCFM,
        velocity: parseFloat(velocity),
        equivalentRound: equivRound ? equivRound.toFixed(1) : null,
      };
    }
  };

  const result = calculateResults();

  // Standard duct sizes quick reference
  const standardDuctSizes = [
    { diameter: 6, cfm400: 78, cfm600: 118, cfm800: 157 },
    { diameter: 8, cfm400: 140, cfm600: 209, cfm800: 279 },
    { diameter: 10, cfm400: 218, cfm600: 327, cfm800: 436 },
    { diameter: 12, cfm400: 314, cfm600: 471, cfm800: 628 },
    { diameter: 14, cfm400: 428, cfm600: 641, cfm800: 855 },
    { diameter: 16, cfm400: 559, cfm600: 838, cfm800: 1117 },
  ];

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Mode Toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'cfm-to-duct' && { backgroundColor: '#3b82f6' },
              { borderColor: colors.border }
            ]}
            onPress={() => setMode('cfm-to-duct')}
          >
            <Wind size={16} color={mode === 'cfm-to-duct' ? '#fff' : colors.subtext} />
            <Text style={[
              styles.modeButtonText,
              { color: mode === 'cfm-to-duct' ? '#fff' : colors.subtext }
            ]}>
              CFM → Duct Size
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'duct-to-cfm' && { backgroundColor: '#10b981' },
              { borderColor: colors.border }
            ]}
            onPress={() => setMode('duct-to-cfm')}
          >
            <ArrowRight size={16} color={mode === 'duct-to-cfm' ? '#fff' : colors.subtext} />
            <Text style={[
              styles.modeButtonText,
              { color: mode === 'duct-to-cfm' ? '#fff' : colors.subtext }
            ]}>
              Duct Size → CFM
            </Text>
          </TouchableOpacity>
        </View>

        {mode === 'cfm-to-duct' ? (
          <>
            {/* CFM to Duct Size Mode */}
            <Section 
              title="Airflow Requirements" 
              icon={Wind} 
              color="#3b82f6" 
              isDarkMode={isDarkMode}
            >
              <View style={styles.inputRow}>
                <View style={styles.inputHalf}>
                  <InputGroup label="Required CFM" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={cfm} 
                      onChangeText={setCfm}
                      placeholder="e.g., 400"
                      isDarkMode={isDarkMode}
                      unit="CFM"
                    />
                  </InputGroup>
                </View>

                <View style={styles.inputHalf}>
                  <InputGroup label="Design Velocity" isDarkMode={isDarkMode}>
                    <Select 
                      value={velocity} 
                      onValueChange={setVelocity}
                      isDarkMode={isDarkMode}
                      options={[
                        { value: '400', label: '400 FPM (Quiet)' },
                        { value: '500', label: '500 FPM (Res. Branch)' },
                        { value: '600', label: '600 FPM (Res. Branch)' },
                        { value: '700', label: '700 FPM (Res. Main)' },
                        { value: '800', label: '800 FPM (Res. Main)' },
                        { value: '900', label: '900 FPM (Commercial)' },
                        { value: '1000', label: '1000 FPM (Commercial)' },
                        { value: '1200', label: '1200 FPM (High Vel)' },
                      ]}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            {/* Results */}
            {result && result.type === 'cfm-to-duct' && (
              <Section isDarkMode={isDarkMode}>
                <View style={styles.resultsGrid}>
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Calculated Diameter"
                      value={result.calculatedDiameter}
                      unit="inches"
                      color="#64748b"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  
                  <View style={styles.resultHalf}>
                    <ResultCard
                      label="Recommended Size"
                      value={result.recommendedDiameter}
                      unit="inch round"
                      color="#3b82f6"
                      variant="prominent"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                {/* Rectangular Equivalents */}
                <View style={[styles.rectSection, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                  <Text style={[styles.rectTitle, { color: colors.text }]}>Rectangular Equivalents</Text>
                  <View style={styles.rectOptions}>
                    {result.rectangularOptions.map((opt, index) => (
                      <View key={index} style={[styles.rectOption, { borderColor: colors.border }]}>
                        <Text style={[styles.rectRatio, { color: colors.subtext }]}>{opt.ratio}</Text>
                        <Text style={[styles.rectDims, { color: colors.text }]}>{opt.width}" × {opt.height}"</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Section>
            )}
          </>
        ) : (
          <>
            {/* Duct Size to CFM Mode */}
            <Section 
              title="Duct Dimensions" 
              icon={ductType === 'round' ? CircleDot : Square} 
              color="#10b981" 
              isDarkMode={isDarkMode}
            >
              <InputGroup label="Duct Type" isDarkMode={isDarkMode}>
                <Select 
                  value={ductType} 
                  onValueChange={setDuctType}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'round', label: 'Round Duct' },
                    { value: 'rectangular', label: 'Rectangular Duct' },
                  ]}
                />
              </InputGroup>

              {ductType === 'round' ? (
                <InputGroup label="Diameter" isDarkMode={isDarkMode}>
                  <Input 
                    keyboardType="numeric" 
                    value={roundDiameter} 
                    onChangeText={setRoundDiameter}
                    placeholder="e.g., 10"
                    isDarkMode={isDarkMode}
                    unit="inches"
                  />
                </InputGroup>
              ) : (
                <View style={styles.inputRow}>
                  <View style={styles.inputHalf}>
                    <InputGroup label="Width" isDarkMode={isDarkMode}>
                      <Input 
                        keyboardType="numeric" 
                        value={rectWidth} 
                        onChangeText={setRectWidth}
                        placeholder="e.g., 12"
                        isDarkMode={isDarkMode}
                        unit="in"
                      />
                    </InputGroup>
                  </View>
                  <View style={styles.inputHalf}>
                    <InputGroup label="Height" isDarkMode={isDarkMode}>
                      <Input 
                        keyboardType="numeric" 
                        value={rectHeight} 
                        onChangeText={setRectHeight}
                        placeholder="e.g., 8"
                        isDarkMode={isDarkMode}
                        unit="in"
                      />
                    </InputGroup>
                  </View>
                </View>
              )}

              <InputGroup label="Air Velocity" isDarkMode={isDarkMode}>
                <Select 
                  value={velocity} 
                  onValueChange={setVelocity}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: '400', label: '400 FPM' },
                    { value: '500', label: '500 FPM' },
                    { value: '600', label: '600 FPM' },
                    { value: '700', label: '700 FPM' },
                    { value: '800', label: '800 FPM' },
                    { value: '900', label: '900 FPM' },
                    { value: '1000', label: '1000 FPM' },
                  ]}
                />
              </InputGroup>
            </Section>

            {/* Results */}
            {result && result.type === 'duct-to-cfm' && (
              <Section isDarkMode={isDarkMode}>
                <ResultCard
                  label="Airflow Capacity"
                  value={result.cfm.toLocaleString()}
                  unit={`CFM @ ${result.velocity} FPM`}
                  color="#10b981"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
                
                {result.equivalentRound && (
                  <View style={{ marginTop: 12 }}>
                    <ResultCard
                      label="Equivalent Round"
                      value={result.equivalentRound}
                      unit="inch diameter"
                      color="#64748b"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                )}
              </Section>
            )}
          </>
        )}

        {/* Quick Reference Table */}
        <Section 
          title="Quick Reference" 
          icon={Info} 
          color="#64748b" 
          isDarkMode={isDarkMode}
        >
          <View style={[styles.table, { borderColor: colors.border }]}>
            <View style={[styles.tableHeader, { backgroundColor: colors.inputBg }]}>
              <Text style={[styles.tableHeaderCell, { color: colors.text }]}>Round</Text>
              <Text style={[styles.tableHeaderCell, { color: colors.text }]}>@400</Text>
              <Text style={[styles.tableHeaderCell, { color: colors.text }]}>@600</Text>
              <Text style={[styles.tableHeaderCell, { color: colors.text }]}>@800</Text>
            </View>
            {standardDuctSizes.map((row, index) => (
              <View 
                key={row.diameter}
                style={[
                  styles.tableRow,
                  { borderColor: colors.border },
                  index % 2 === 0 && { backgroundColor: colors.inputBg + '50' }
                ]}
              >
                <Text style={[styles.tableCell, { color: colors.text }]}>{row.diameter}"</Text>
                <Text style={[styles.tableCell, { color: colors.subtext }]}>{row.cfm400}</Text>
                <Text style={[styles.tableCell, { color: colors.subtext }]}>{row.cfm600}</Text>
                <Text style={[styles.tableCell, { color: colors.subtext }]}>{row.cfm800}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.tableNote, { color: colors.subtext }]}>
            CFM values at different velocities (FPM)
          </Text>
        </Section>

        {/* Design Tips */}
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.infoTitle, { color: colors.text }]}>Velocity Guidelines</Text>
            <Text style={[styles.infoText, { color: colors.subtext }]}>
              • <Text style={{ fontWeight: '600' }}>Residential branches:</Text> 400-600 FPM{'\n'}
              • <Text style={{ fontWeight: '600' }}>Residential mains:</Text> 600-900 FPM{'\n'}
              • <Text style={{ fontWeight: '600' }}>Commercial:</Text> 1000-1500 FPM{'\n'}
              • Higher velocity = smaller duct but more noise{'\n'}
              • Keep aspect ratio ≤ 4:1 for rectangular ducts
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
  modeToggle: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  modeButtonText: {
    fontSize: 12,
    fontWeight: '600',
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
  rectSection: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  rectTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  rectOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rectOption: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
  },
  rectRatio: {
    fontSize: 10,
    marginBottom: 2,
  },
  rectDims: {
    fontSize: 13,
    fontWeight: '600',
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tableHeaderCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderTopWidth: 1,
  },
  tableCell: {
    flex: 1,
    fontSize: 12,
    textAlign: 'center',
  },
  tableNote: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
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

export default DuctSizingCalculator;
