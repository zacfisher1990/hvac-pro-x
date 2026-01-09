import React, { useState, forwardRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Thermometer, Gauge, Info, AlertTriangle, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

// Simplified PT data for common refrigerants (vapor pressure at temperature)
const refrigerantPT = {
  'R-410A': {
    name: 'R-410A',
    color: '#E91E63',
    // Temperature (°F) to Pressure (psig) mapping
    pt: {
      30: 121.5, 32: 126.5, 34: 131.6, 36: 136.9, 38: 142.3,
      40: 147.9, 42: 153.6, 44: 159.5, 46: 165.5, 48: 171.7,
      50: 178.1, 52: 184.7, 54: 191.4, 56: 198.3, 58: 205.4,
      60: 212.6, 62: 220.0, 64: 227.5, 66: 235.3, 68: 243.2,
      70: 251.2, 72: 259.5, 74: 267.9, 76: 276.5, 78: 285.3,
      80: 294.3, 82: 303.4, 84: 312.8, 86: 322.4, 88: 332.1,
      90: 342.0, 92: 352.2, 94: 362.5, 96: 373.1, 98: 383.8,
      100: 394.8, 105: 423.1, 110: 453.5, 115: 485.4, 120: 518.9,
    },
    superheatTarget: { min: 10, ideal: 12, max: 15 },
    subcoolingTarget: { min: 8, ideal: 10, max: 15 },
  },
  'R-22': {
    name: 'R-22',
    color: '#4CAF50',
    pt: {
      30: 68.7, 32: 72.0, 34: 75.4, 36: 78.9, 38: 82.5,
      40: 86.2, 42: 90.0, 44: 93.9, 46: 97.9, 48: 102.0,
      50: 106.2, 52: 110.5, 54: 114.9, 56: 119.5, 58: 124.1,
      60: 128.8, 62: 133.7, 64: 138.7, 66: 143.8, 68: 149.0,
      70: 154.3, 72: 159.8, 74: 165.4, 76: 171.1, 78: 177.0,
      80: 182.9, 82: 189.1, 84: 195.3, 86: 201.7, 88: 208.2,
      90: 214.8, 92: 221.6, 94: 228.5, 96: 235.6, 98: 242.9,
      100: 250.4, 105: 269.6, 110: 289.8, 115: 311.1, 120: 333.4,
    },
    superheatTarget: { min: 10, ideal: 12, max: 15 },
    subcoolingTarget: { min: 10, ideal: 12, max: 18 },
  },
  'R-134a': {
    name: 'R-134a',
    color: '#2196F3',
    pt: {
      30: 45.9, 32: 48.3, 34: 50.8, 36: 53.4, 38: 56.0,
      40: 58.8, 42: 61.6, 44: 64.5, 46: 67.5, 48: 70.6,
      50: 73.8, 52: 77.1, 54: 80.5, 56: 84.0, 58: 87.6,
      60: 91.3, 62: 95.1, 64: 99.0, 66: 103.0, 68: 107.1,
      70: 111.3, 72: 115.7, 74: 120.1, 76: 124.7, 78: 129.4,
      80: 134.2, 82: 139.1, 84: 144.1, 86: 149.3, 88: 154.6,
      90: 160.0, 92: 165.6, 94: 171.3, 96: 177.1, 98: 183.1,
      100: 189.2, 105: 205.0, 110: 221.5, 115: 238.8, 120: 256.8,
    },
    superheatTarget: { min: 8, ideal: 10, max: 14 },
    subcoolingTarget: { min: 8, ideal: 10, max: 14 },
  },
  'R-454B': {
    name: 'R-454B',
    color: '#FF9800',
    pt: {
      30: 108.0, 32: 112.4, 34: 116.9, 36: 121.5, 38: 126.3,
      40: 131.2, 42: 136.2, 44: 141.4, 46: 146.7, 48: 152.1,
      50: 157.6, 52: 163.3, 54: 169.1, 56: 175.1, 58: 181.2,
      60: 187.4, 62: 193.8, 64: 200.4, 66: 207.1, 68: 213.9,
      70: 220.9, 72: 228.1, 74: 235.5, 76: 243.0, 78: 250.7,
      80: 258.5, 82: 266.6, 84: 274.8, 86: 283.2, 88: 291.8,
      90: 300.6, 92: 309.5, 94: 318.7, 96: 328.1, 98: 337.6,
      100: 347.4, 105: 372.8, 110: 399.8, 115: 428.3, 120: 458.4,
    },
    superheatTarget: { min: 10, ideal: 12, max: 15 },
    subcoolingTarget: { min: 8, ideal: 10, max: 15 },
  },
};

// Interpolate to get saturation temp from pressure
const getSaturationTemp = (refrigerant, pressure) => {
  const pt = refrigerantPT[refrigerant].pt;
  const entries = Object.entries(pt).map(([t, p]) => ({ temp: Number(t), pressure: p }));
  entries.sort((a, b) => a.pressure - b.pressure);
  
  if (pressure <= entries[0].pressure) return entries[0].temp;
  if (pressure >= entries[entries.length - 1].pressure) return entries[entries.length - 1].temp;
  
  for (let i = 0; i < entries.length - 1; i++) {
    if (pressure >= entries[i].pressure && pressure <= entries[i + 1].pressure) {
      const p1 = entries[i].pressure;
      const p2 = entries[i + 1].pressure;
      const t1 = entries[i].temp;
      const t2 = entries[i + 1].temp;
      return t1 + (t2 - t1) * (pressure - p1) / (p2 - p1);
    }
  }
  return null;
};

const SuperheatSubcoolingCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const [mode, setMode] = useState('superheat'); // 'superheat' or 'subcooling'
  const [refrigerant, setRefrigerant] = useState('R-410A');
  const [suctionPressure, setSuctionPressure] = useState('');
  const [suctionTemp, setSuctionTemp] = useState('');
  const [liquidPressure, setLiquidPressure] = useState('');
  const [liquidTemp, setLiquidTemp] = useState('');

  const colors = getColors(isDarkMode);
  const currentRef = refrigerantPT[refrigerant];

  const calculateSuperheat = () => {
    if (!suctionPressure || !suctionTemp) return null;
    
    const pressure = parseFloat(suctionPressure);
    const actualTemp = parseFloat(suctionTemp);
    const satTemp = getSaturationTemp(refrigerant, pressure);
    
    if (satTemp === null) return null;
    
    const superheat = actualTemp - satTemp;
    const target = currentRef.superheatTarget;
    
    let status = 'normal';
    let message = '';
    
    if (superheat < target.min) {
      status = 'low';
      message = 'Low superheat - risk of liquid floodback to compressor. Check for overcharge, restricted airflow, or dirty evaporator.';
    } else if (superheat > target.max) {
      status = 'high';
      message = 'High superheat - system may be undercharged, have a restriction, or low airflow. Check TXV, filter, or refrigerant charge.';
    } else {
      message = 'Superheat is within normal operating range.';
    }
    
    return {
      saturationTemp: satTemp.toFixed(1),
      actualTemp: actualTemp.toFixed(1),
      value: superheat.toFixed(1),
      status,
      message,
      target,
    };
  };

  const calculateSubcooling = () => {
    if (!liquidPressure || !liquidTemp) return null;
    
    const pressure = parseFloat(liquidPressure);
    const actualTemp = parseFloat(liquidTemp);
    const satTemp = getSaturationTemp(refrigerant, pressure);
    
    if (satTemp === null) return null;
    
    const subcooling = satTemp - actualTemp;
    const target = currentRef.subcoolingTarget;
    
    let status = 'normal';
    let message = '';
    
    if (subcooling < target.min) {
      status = 'low';
      message = 'Low subcooling - possible undercharge, restriction, or condenser issue. Check refrigerant charge and condenser airflow.';
    } else if (subcooling > target.max) {
      status = 'high';
      message = 'High subcooling - possible overcharge or liquid line restriction. Check charge and TXV operation.';
    } else {
      message = 'Subcooling is within normal operating range.';
    }
    
    return {
      saturationTemp: satTemp.toFixed(1),
      actualTemp: actualTemp.toFixed(1),
      value: subcooling.toFixed(1),
      status,
      message,
      target,
    };
  };

  const result = mode === 'superheat' ? calculateSuperheat() : calculateSubcooling();

  const getStatusColor = (status) => {
    switch (status) {
      case 'low': return '#f59e0b';
      case 'high': return '#ef4444';
      default: return '#10b981';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'low': return TrendingDown;
      case 'high': return TrendingUp;
      default: return CheckCircle;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Mode Toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'superheat' && { backgroundColor: '#3b82f6' },
              { borderColor: colors.border }
            ]}
            onPress={() => setMode('superheat')}
          >
            <TrendingUp size={18} color={mode === 'superheat' ? '#fff' : colors.subtext} />
            <Text style={[
              styles.modeButtonText,
              { color: mode === 'superheat' ? '#fff' : colors.subtext }
            ]}>
              Superheat
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'subcooling' && { backgroundColor: '#10b981' },
              { borderColor: colors.border }
            ]}
            onPress={() => setMode('subcooling')}
          >
            <TrendingDown size={18} color={mode === 'subcooling' ? '#fff' : colors.subtext} />
            <Text style={[
              styles.modeButtonText,
              { color: mode === 'subcooling' ? '#fff' : colors.subtext }
            ]}>
              Subcooling
            </Text>
          </TouchableOpacity>
        </View>

        {/* Refrigerant Selection */}
        <Section 
          title="Refrigerant" 
          icon={Gauge} 
          color={currentRef.color} 
          isDarkMode={isDarkMode}
        >
          <InputGroup label="Refrigerant Type" isDarkMode={isDarkMode}>
            <Select 
              value={refrigerant} 
              onValueChange={setRefrigerant}
              isDarkMode={isDarkMode}
              options={Object.keys(refrigerantPT).map(key => ({
                value: key,
                label: key
              }))}
            />
          </InputGroup>
        </Section>

        {/* Measurements */}
        {mode === 'superheat' ? (
          <Section 
            title="Suction Line Measurements" 
            icon={Thermometer} 
            color="#3b82f6" 
            isDarkMode={isDarkMode}
          >
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <InputGroup label="Suction Pressure" isDarkMode={isDarkMode}>
                  <Input 
                    keyboardType="numeric" 
                    value={suctionPressure} 
                    onChangeText={setSuctionPressure}
                    placeholder="e.g., 118"
                    isDarkMode={isDarkMode}
                    unit="psig"
                  />
                </InputGroup>
              </View>

              <View style={styles.inputHalf}>
                <InputGroup label="Suction Line Temp" isDarkMode={isDarkMode}>
                  <Input 
                    keyboardType="numeric" 
                    value={suctionTemp} 
                    onChangeText={setSuctionTemp}
                    placeholder="e.g., 55"
                    isDarkMode={isDarkMode}
                    unit="°F"
                  />
                </InputGroup>
              </View>
            </View>

            <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
              <Text style={[styles.tipText, { color: colors.subtext }]}>
                Measure suction pressure at the service valve. Measure temperature on the suction line 6" from the compressor using a pipe clamp thermometer.
              </Text>
            </InfoBox>
          </Section>
        ) : (
          <Section 
            title="Liquid Line Measurements" 
            icon={Thermometer} 
            color="#10b981" 
            isDarkMode={isDarkMode}
          >
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <InputGroup label="Liquid/Head Pressure" isDarkMode={isDarkMode}>
                  <Input 
                    keyboardType="numeric" 
                    value={liquidPressure} 
                    onChangeText={setLiquidPressure}
                    placeholder="e.g., 350"
                    isDarkMode={isDarkMode}
                    unit="psig"
                  />
                </InputGroup>
              </View>

              <View style={styles.inputHalf}>
                <InputGroup label="Liquid Line Temp" isDarkMode={isDarkMode}>
                  <Input 
                    keyboardType="numeric" 
                    value={liquidTemp} 
                    onChangeText={setLiquidTemp}
                    placeholder="e.g., 95"
                    isDarkMode={isDarkMode}
                    unit="°F"
                  />
                </InputGroup>
              </View>
            </View>

            <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
              <Text style={[styles.tipText, { color: colors.subtext }]}>
                Measure high-side pressure at the service valve. Measure temperature on the liquid line near the condenser outlet using a pipe clamp thermometer.
              </Text>
            </InfoBox>
          </Section>
        )}

        {/* Results */}
        {result && (
          <Section isDarkMode={isDarkMode}>
            <View style={styles.resultsGrid}>
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Saturation Temp"
                  value={result.saturationTemp}
                  unit="°F"
                  color="#64748b"
                  isDarkMode={isDarkMode}
                />
              </View>
              
              <View style={styles.resultHalf}>
                <ResultCard
                  label={mode === 'superheat' ? 'Superheat' : 'Subcooling'}
                  value={result.value}
                  unit={`°F (Target: ${result.target.min}-${result.target.max}°F)`}
                  color={getStatusColor(result.status)}
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>

            {/* Status Message */}
            <InfoBox 
              type={result.status === 'normal' ? 'success' : 'warning'} 
              icon={getStatusIcon(result.status)} 
              isDarkMode={isDarkMode}
            >
              <View>
                <Text style={[styles.statusTitle, { color: colors.text }]}>
                  {result.status === 'normal' ? 'Normal' : result.status === 'low' ? 'Low' : 'High'} {mode === 'superheat' ? 'Superheat' : 'Subcooling'}
                </Text>
                <Text style={[styles.statusText, { color: colors.subtext }]}>
                  {result.message}
                </Text>
              </View>
            </InfoBox>
          </Section>
        )}

        {/* Formula Reference */}
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.formulaTitle, { color: colors.text }]}>Formulas</Text>
            <Text style={[styles.formulaText, { color: colors.subtext }]}>
              <Text style={{ fontWeight: '600' }}>Superheat</Text> = Actual Suction Temp − Saturation Temp{'\n\n'}
              <Text style={{ fontWeight: '600' }}>Subcooling</Text> = Saturation Temp − Actual Liquid Temp{'\n\n'}
              Saturation temperature is determined from pressure using PT chart.
            </Text>
          </View>
        </InfoBox>

        {/* Diagnostic Tips */}
        <InfoBox type="info" icon={AlertTriangle} isDarkMode={isDarkMode} title="Diagnostic Tips">
          <View style={styles.tipsContainer}>
            <Text style={[styles.tipTitle, { color: colors.text }]}>Common Causes:</Text>
            <Text style={[styles.tipsText, { color: colors.subtext }]}>
              <Text style={{ fontWeight: '600' }}>High Superheat:</Text> Low charge, restriction, low airflow, bad TXV{'\n'}
              <Text style={{ fontWeight: '600' }}>Low Superheat:</Text> Overcharge, flooded evaporator, TXV stuck open{'\n'}
              <Text style={{ fontWeight: '600' }}>High Subcooling:</Text> Overcharge, restriction in liquid line{'\n'}
              <Text style={{ fontWeight: '600' }}>Low Subcooling:</Text> Undercharge, condenser problem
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
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeButtonText: {
    fontSize: 14,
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
  tipText: {
    fontSize: 13,
    lineHeight: 18,
  },
  statusTitle: {
    fontWeight: '600',
    marginBottom: 4,
    fontSize: 15,
  },
  statusText: {
    fontSize: 13,
    lineHeight: 18,
  },
  formulaTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  formulaText: {
    fontSize: 13,
    lineHeight: 20,
  },
  tipsContainer: {
    gap: 4,
  },
  tipTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  tipsText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default SuperheatSubcoolingCalculator;
