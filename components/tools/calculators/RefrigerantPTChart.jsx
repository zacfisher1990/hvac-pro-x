import React, { useState, forwardRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Thermometer, Droplets, Info, ArrowUpDown } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

// Refrigerant data - Pressure (psig) at various temperatures (°F)
const refrigerantData = {
  'R-410A': {
    name: 'R-410A',
    type: 'HFC Blend',
    gwp: 2088,
    ozone: 0,
    color: '#E91E63',
    data: {
      '-40': { liquid: 14.7, vapor: 14.7 },
      '-30': { liquid: 23.2, vapor: 23.2 },
      '-20': { liquid: 33.5, vapor: 33.5 },
      '-10': { liquid: 45.9, vapor: 45.9 },
      '0': { liquid: 60.7, vapor: 60.7 },
      '10': { liquid: 78.1, vapor: 78.1 },
      '20': { liquid: 98.3, vapor: 98.3 },
      '30': { liquid: 121.5, vapor: 121.5 },
      '32': { liquid: 126.5, vapor: 126.5 },
      '34': { liquid: 131.6, vapor: 131.6 },
      '36': { liquid: 136.9, vapor: 136.9 },
      '38': { liquid: 142.3, vapor: 142.3 },
      '40': { liquid: 147.9, vapor: 147.9 },
      '42': { liquid: 153.6, vapor: 153.6 },
      '44': { liquid: 159.5, vapor: 159.5 },
      '46': { liquid: 165.5, vapor: 165.5 },
      '48': { liquid: 171.7, vapor: 171.7 },
      '50': { liquid: 178.1, vapor: 178.1 },
      '55': { liquid: 194.6, vapor: 194.6 },
      '60': { liquid: 212.0, vapor: 212.0 },
      '65': { liquid: 230.5, vapor: 230.5 },
      '70': { liquid: 250.2, vapor: 250.2 },
      '75': { liquid: 271.0, vapor: 271.0 },
      '80': { liquid: 293.0, vapor: 293.0 },
      '85': { liquid: 316.3, vapor: 316.3 },
      '90': { liquid: 340.9, vapor: 340.9 },
      '95': { liquid: 366.9, vapor: 366.9 },
      '100': { liquid: 394.3, vapor: 394.3 },
      '105': { liquid: 423.1, vapor: 423.1 },
      '110': { liquid: 453.5, vapor: 453.5 },
      '115': { liquid: 485.4, vapor: 485.4 },
      '120': { liquid: 518.9, vapor: 518.9 },
      '125': { liquid: 554.1, vapor: 554.1 },
      '130': { liquid: 591.0, vapor: 591.0 },
    }
  },
  'R-22': {
    name: 'R-22',
    type: 'HCFC (Phased Out)',
    gwp: 1810,
    ozone: 0.055,
    color: '#4CAF50',
    data: {
      '-40': { liquid: 0.5, vapor: 0.5 },
      '-30': { liquid: 5.5, vapor: 5.5 },
      '-20': { liquid: 11.8, vapor: 11.8 },
      '-10': { liquid: 19.5, vapor: 19.5 },
      '0': { liquid: 28.9, vapor: 28.9 },
      '10': { liquid: 40.1, vapor: 40.1 },
      '20': { liquid: 53.3, vapor: 53.3 },
      '30': { liquid: 68.7, vapor: 68.7 },
      '32': { liquid: 72.0, vapor: 72.0 },
      '34': { liquid: 75.4, vapor: 75.4 },
      '36': { liquid: 78.9, vapor: 78.9 },
      '38': { liquid: 82.5, vapor: 82.5 },
      '40': { liquid: 86.2, vapor: 86.2 },
      '42': { liquid: 90.0, vapor: 90.0 },
      '44': { liquid: 93.9, vapor: 93.9 },
      '46': { liquid: 97.9, vapor: 97.9 },
      '48': { liquid: 102.0, vapor: 102.0 },
      '50': { liquid: 106.2, vapor: 106.2 },
      '55': { liquid: 117.2, vapor: 117.2 },
      '60': { liquid: 128.8, vapor: 128.8 },
      '65': { liquid: 141.2, vapor: 141.2 },
      '70': { liquid: 154.3, vapor: 154.3 },
      '75': { liquid: 168.2, vapor: 168.2 },
      '80': { liquid: 182.9, vapor: 182.9 },
      '85': { liquid: 198.4, vapor: 198.4 },
      '90': { liquid: 214.8, vapor: 214.8 },
      '95': { liquid: 232.1, vapor: 232.1 },
      '100': { liquid: 250.4, vapor: 250.4 },
      '105': { liquid: 269.6, vapor: 269.6 },
      '110': { liquid: 289.8, vapor: 289.8 },
      '115': { liquid: 311.1, vapor: 311.1 },
      '120': { liquid: 333.4, vapor: 333.4 },
      '125': { liquid: 356.9, vapor: 356.9 },
      '130': { liquid: 381.5, vapor: 381.5 },
    }
  },
  'R-134a': {
    name: 'R-134a',
    type: 'HFC',
    gwp: 1430,
    ozone: 0,
    color: '#2196F3',
    data: {
      '-40': { liquid: -7.4, vapor: -7.4 },
      '-30': { liquid: -2.9, vapor: -2.9 },
      '-20': { liquid: 2.4, vapor: 2.4 },
      '-10': { liquid: 8.6, vapor: 8.6 },
      '0': { liquid: 15.9, vapor: 15.9 },
      '10': { liquid: 24.5, vapor: 24.5 },
      '20': { liquid: 34.4, vapor: 34.4 },
      '30': { liquid: 45.9, vapor: 45.9 },
      '32': { liquid: 48.3, vapor: 48.3 },
      '34': { liquid: 50.8, vapor: 50.8 },
      '36': { liquid: 53.4, vapor: 53.4 },
      '38': { liquid: 56.0, vapor: 56.0 },
      '40': { liquid: 58.8, vapor: 58.8 },
      '42': { liquid: 61.6, vapor: 61.6 },
      '44': { liquid: 64.5, vapor: 64.5 },
      '46': { liquid: 67.5, vapor: 67.5 },
      '48': { liquid: 70.6, vapor: 70.6 },
      '50': { liquid: 73.8, vapor: 73.8 },
      '55': { liquid: 81.9, vapor: 81.9 },
      '60': { liquid: 90.5, vapor: 90.5 },
      '65': { liquid: 99.7, vapor: 99.7 },
      '70': { liquid: 109.4, vapor: 109.4 },
      '75': { liquid: 119.7, vapor: 119.7 },
      '80': { liquid: 130.7, vapor: 130.7 },
      '85': { liquid: 142.3, vapor: 142.3 },
      '90': { liquid: 154.6, vapor: 154.6 },
      '95': { liquid: 167.6, vapor: 167.6 },
      '100': { liquid: 181.4, vapor: 181.4 },
      '105': { liquid: 195.9, vapor: 195.9 },
      '110': { liquid: 211.3, vapor: 211.3 },
      '115': { liquid: 227.5, vapor: 227.5 },
      '120': { liquid: 244.6, vapor: 244.6 },
      '125': { liquid: 262.6, vapor: 262.6 },
      '130': { liquid: 281.5, vapor: 281.5 },
    }
  },
  'R-32': {
    name: 'R-32',
    type: 'HFC (Low GWP)',
    gwp: 675,
    ozone: 0,
    color: '#9C27B0',
    data: {
      '-40': { liquid: 6.6, vapor: 6.6 },
      '-30': { liquid: 14.6, vapor: 14.6 },
      '-20': { liquid: 24.6, vapor: 24.6 },
      '-10': { liquid: 37.0, vapor: 37.0 },
      '0': { liquid: 52.0, vapor: 52.0 },
      '10': { liquid: 70.0, vapor: 70.0 },
      '20': { liquid: 91.2, vapor: 91.2 },
      '30': { liquid: 116.0, vapor: 116.0 },
      '40': { liquid: 144.8, vapor: 144.8 },
      '50': { liquid: 177.8, vapor: 177.8 },
      '60': { liquid: 215.5, vapor: 215.5 },
      '70': { liquid: 258.2, vapor: 258.2 },
      '80': { liquid: 306.3, vapor: 306.3 },
      '90': { liquid: 360.2, vapor: 360.2 },
      '100': { liquid: 420.2, vapor: 420.2 },
      '110': { liquid: 486.9, vapor: 486.9 },
      '120': { liquid: 560.6, vapor: 560.6 },
      '130': { liquid: 641.8, vapor: 641.8 },
    }
  },
  'R-454B': {
    name: 'R-454B',
    type: 'HFO Blend (Low GWP)',
    gwp: 466,
    ozone: 0,
    color: '#FF9800',
    data: {
      '-40': { liquid: 6.2, vapor: 6.2 },
      '-30': { liquid: 13.9, vapor: 13.9 },
      '-20': { liquid: 23.4, vapor: 23.4 },
      '-10': { liquid: 35.0, vapor: 35.0 },
      '0': { liquid: 49.0, vapor: 49.0 },
      '10': { liquid: 65.6, vapor: 65.6 },
      '20': { liquid: 85.2, vapor: 85.2 },
      '30': { liquid: 108.0, vapor: 108.0 },
      '40': { liquid: 134.4, vapor: 134.4 },
      '50': { liquid: 164.6, vapor: 164.6 },
      '60': { liquid: 198.9, vapor: 198.9 },
      '70': { liquid: 237.7, vapor: 237.7 },
      '80': { liquid: 281.3, vapor: 281.3 },
      '90': { liquid: 330.0, vapor: 330.0 },
      '100': { liquid: 384.1, vapor: 384.1 },
      '110': { liquid: 444.0, vapor: 444.0 },
      '120': { liquid: 510.0, vapor: 510.0 },
      '130': { liquid: 582.5, vapor: 582.5 },
    }
  },
};

const RefrigerantPTChart = forwardRef(({ isDarkMode = false }, ref) => {
  const [refrigerant, setRefrigerant] = useState('R-410A');
  const [inputMode, setInputMode] = useState('temp'); // 'temp' or 'pressure'
  const [temperature, setTemperature] = useState('');
  const [pressure, setPressure] = useState('');

  const colors = getColors(isDarkMode);
  const currentRefrigerant = refrigerantData[refrigerant];

  // Interpolate pressure from temperature
  const interpolatePressure = (temp) => {
    const data = currentRefrigerant.data;
    const temps = Object.keys(data).map(Number).sort((a, b) => a - b);
    
    if (temp <= temps[0]) return data[temps[0]].vapor;
    if (temp >= temps[temps.length - 1]) return data[temps[temps.length - 1]].vapor;
    
    for (let i = 0; i < temps.length - 1; i++) {
      if (temp >= temps[i] && temp <= temps[i + 1]) {
        const t1 = temps[i];
        const t2 = temps[i + 1];
        const p1 = data[t1].vapor;
        const p2 = data[t2].vapor;
        return p1 + (p2 - p1) * (temp - t1) / (t2 - t1);
      }
    }
    return null;
  };

  // Interpolate temperature from pressure
  const interpolateTemperature = (pres) => {
    const data = currentRefrigerant.data;
    const entries = Object.entries(data).map(([t, p]) => ({ temp: Number(t), pressure: p.vapor }));
    entries.sort((a, b) => a.pressure - b.pressure);
    
    if (pres <= entries[0].pressure) return entries[0].temp;
    if (pres >= entries[entries.length - 1].pressure) return entries[entries.length - 1].temp;
    
    for (let i = 0; i < entries.length - 1; i++) {
      if (pres >= entries[i].pressure && pres <= entries[i + 1].pressure) {
        const p1 = entries[i].pressure;
        const p2 = entries[i + 1].pressure;
        const t1 = entries[i].temp;
        const t2 = entries[i + 1].temp;
        return t1 + (t2 - t1) * (pres - p1) / (p2 - p1);
      }
    }
    return null;
  };

  const calculateResult = () => {
    if (inputMode === 'temp' && temperature) {
      const temp = parseFloat(temperature);
      const pres = interpolatePressure(temp);
      return {
        temperature: temp,
        pressure: pres ? pres.toFixed(1) : '--',
        valid: pres !== null
      };
    } else if (inputMode === 'pressure' && pressure) {
      const pres = parseFloat(pressure);
      const temp = interpolateTemperature(pres);
      return {
        temperature: temp ? temp.toFixed(1) : '--',
        pressure: pres,
        valid: temp !== null
      };
    }
    return { temperature: '--', pressure: '--', valid: false };
  };

  const result = calculateResult();

  // Quick reference temperatures
  const quickTemps = [32, 40, 50, 60, 70, 80, 90, 100, 110, 120];

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        {/* Refrigerant Selection */}
        <Section 
          title="Refrigerant Selection" 
          icon={Droplets} 
          color={currentRefrigerant.color} 
          isDarkMode={isDarkMode}
        >
          <InputGroup label="Refrigerant Type" isDarkMode={isDarkMode}>
            <Select 
              value={refrigerant} 
              onValueChange={(val) => {
                setRefrigerant(val);
                setTemperature('');
                setPressure('');
              }}
              isDarkMode={isDarkMode}
              options={Object.keys(refrigerantData).map(key => ({
                value: key,
                label: `${key} - ${refrigerantData[key].type}`
              }))}
            />
          </InputGroup>

          {/* Refrigerant Info */}
          <View style={[styles.refrigerantInfo, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.subtext }]}>Type:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{currentRefrigerant.type}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.subtext }]}>GWP:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{currentRefrigerant.gwp}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.subtext }]}>ODP:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{currentRefrigerant.ozone}</Text>
            </View>
          </View>
        </Section>

        {/* Input Section */}
        <Section 
          title="Lookup" 
          icon={ArrowUpDown} 
          color="#3b82f6" 
          isDarkMode={isDarkMode}
        >
          {/* Mode Toggle */}
          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                inputMode === 'temp' && { backgroundColor: currentRefrigerant.color },
                { borderColor: colors.border }
              ]}
              onPress={() => {
                setInputMode('temp');
                setPressure('');
              }}
            >
              <Thermometer size={16} color={inputMode === 'temp' ? '#fff' : colors.subtext} />
              <Text style={[
                styles.modeButtonText,
                { color: inputMode === 'temp' ? '#fff' : colors.subtext }
              ]}>
                Temp → Pressure
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.modeButton,
                inputMode === 'pressure' && { backgroundColor: currentRefrigerant.color },
                { borderColor: colors.border }
              ]}
              onPress={() => {
                setInputMode('pressure');
                setTemperature('');
              }}
            >
              <Droplets size={16} color={inputMode === 'pressure' ? '#fff' : colors.subtext} />
              <Text style={[
                styles.modeButtonText,
                { color: inputMode === 'pressure' ? '#fff' : colors.subtext }
              ]}>
                Pressure → Temp
              </Text>
            </TouchableOpacity>
          </View>

          {/* Input Field */}
          {inputMode === 'temp' ? (
            <InputGroup label="Enter Temperature" isDarkMode={isDarkMode}>
              <Input 
                keyboardType="numeric" 
                value={temperature} 
                onChangeText={setTemperature}
                placeholder="e.g., 75"
                isDarkMode={isDarkMode}
                unit="°F"
              />
            </InputGroup>
          ) : (
            <InputGroup label="Enter Pressure" isDarkMode={isDarkMode}>
              <Input 
                keyboardType="numeric" 
                value={pressure} 
                onChangeText={setPressure}
                placeholder="e.g., 250"
                isDarkMode={isDarkMode}
                unit="psig"
              />
            </InputGroup>
          )}
        </Section>

        {/* Results */}
        {result.valid && (
          <Section isDarkMode={isDarkMode}>
            <View style={styles.resultsGrid}>
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Temperature"
                  value={typeof result.temperature === 'number' ? result.temperature.toFixed(1) : result.temperature}
                  unit="°F"
                  color={currentRefrigerant.color}
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
              
              <View style={styles.resultHalf}>
                <ResultCard
                  label="Saturation Pressure"
                  value={result.pressure}
                  unit="psig"
                  color="#3b82f6"
                  variant="prominent"
                  isDarkMode={isDarkMode}
                />
              </View>
            </View>
          </Section>
        )}

        {/* Quick Reference Table */}
        <Section 
          title="Quick Reference" 
          icon={Info} 
          color="#64748b" 
          isDarkMode={isDarkMode}
        >
          <View style={[styles.table, { borderColor: colors.border }]}>
            {/* Table Header */}
            <View style={[styles.tableHeader, { backgroundColor: colors.inputBg }]}>
              <Text style={[styles.tableHeaderCell, { color: colors.text, flex: 1 }]}>Temp (°F)</Text>
              <Text style={[styles.tableHeaderCell, { color: colors.text, flex: 1 }]}>Pressure (psig)</Text>
            </View>
            
            {/* Table Rows */}
            {quickTemps.map((temp, index) => {
              const pres = currentRefrigerant.data[temp.toString()];
              if (!pres) return null;
              return (
                <View 
                  key={temp} 
                  style={[
                    styles.tableRow,
                    { borderColor: colors.border },
                    index % 2 === 0 && { backgroundColor: colors.inputBg + '50' }
                  ]}
                >
                  <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{temp}°</Text>
                  <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{pres.vapor.toFixed(1)}</Text>
                </View>
              );
            })}
          </View>
        </Section>

        {/* Info Box */}
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <View>
            <Text style={[styles.infoTitle, { color: colors.text }]}>About PT Charts</Text>
            <Text style={[styles.infoText, { color: colors.subtext }]}>
              Pressure-Temperature charts show the saturation point where refrigerant exists as both liquid and vapor. 
              Use this to determine target pressures during charging or to convert gauge readings to saturation temperatures.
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
  refrigerantInfo: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  modeToggle: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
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
  resultsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  resultHalf: {
    flex: 1,
    minWidth: 0,
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tableHeaderCell: {
    fontSize: 13,
    fontWeight: '600',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
  },
  tableCell: {
    fontSize: 13,
  },
  infoTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
  },
});

export default RefrigerantPTChart;
