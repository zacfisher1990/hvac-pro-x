import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Sun, Grid3X3, Thermometer, Cable, Info, CheckCircle, AlertTriangle } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const moduleTypes = [
  { value: 'custom', label: 'Custom Module' },
  { value: '300w', label: '300W (Vmp:32.5V, Voc:40V)' },
  { value: '350w', label: '350W (Vmp:37.8V, Voc:46.5V)' },
  { value: '400w', label: '400W (Vmp:40.5V, Voc:49.5V)' },
  { value: '450w', label: '450W (Vmp:41.7V, Voc:49.9V)' }
];

const modulePresets = {
  '300w': { vmp: 32.5, imp: 9.23, voc: 40, isc: 9.8 },
  '350w': { vmp: 37.8, imp: 9.26, voc: 46.5, isc: 9.85 },
  '400w': { vmp: 40.5, imp: 9.88, voc: 49.5, isc: 10.48 },
  '450w': { vmp: 41.7, imp: 10.79, voc: 49.9, isc: 11.45 }
};

const tempCoefficients = { 'standard': -0.33, 'premium': -0.27 };

const resistanceTable = {
  '12': 1.93, '10': 1.21, '8': 0.764, '6': 0.491, '4': 0.308,
  '3': 0.245, '2': 0.194, '1': 0.154, '1/0': 0.122, '2/0': 0.0967,
  '3/0': 0.0766, '4/0': 0.0608
};

const SolarPVCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [moduleType, setModuleType] = useState('350w');
  const [vmp, setVmp] = useState('37.8');
  const [imp, setImp] = useState('9.26');
  const [voc, setVoc] = useState('46.5');
  const [isc, setIsc] = useState('9.85');
  const [seriesModules, setSeriesModules] = useState('10');
  const [parallelStrings, setParallelStrings] = useState('2');
  const [minTemp, setMinTemp] = useState('-10');
  const [tempCoeff, setTempCoeff] = useState('standard');
  const [conductorLength, setConductorLength] = useState('50');

  const handleModuleTypeChange = (type) => {
    setModuleType(type);
    if (type !== 'custom' && modulePresets[type]) {
      const preset = modulePresets[type];
      setVmp(preset.vmp.toString());
      setImp(preset.imp.toString());
      setVoc(preset.voc.toString());
      setIsc(preset.isc.toString());
    }
  };

  const getConductorSize = (current) => {
    if (current <= 20) return '12';
    if (current <= 25) return '10';
    if (current <= 35) return '8';
    if (current <= 50) return '6';
    if (current <= 65) return '4';
    if (current <= 85) return '3';
    if (current <= 100) return '2';
    if (current <= 115) return '1';
    if (current <= 130) return '1/0';
    if (current <= 150) return '2/0';
    if (current <= 175) return '3/0';
    if (current <= 200) return '4/0';
    return '250+';
  };

  const calculateSystem = () => {
    const vocValue = parseFloat(voc);
    const iscValue = parseFloat(isc);
    const vmpValue = parseFloat(vmp);
    const impValue = parseFloat(imp);
    const series = parseInt(seriesModules);
    const parallel = parseInt(parallelStrings);
    const minTempValue = parseFloat(minTemp);
    const lengthFeet = parseFloat(conductorLength);

    // Max voltage at min temp
    const vocFactor = 1 + (tempCoefficients[tempCoeff] / 100) * (minTempValue - 25);
    const maxVoltage = vocValue * series * vocFactor;

    // Currents per NEC 690.8
    const maxCurrentPerString = iscValue * 1.25;
    const totalArrayCurrent = maxCurrentPerString * parallel;
    const conductorCurrent = totalArrayCurrent * 1.25;

    // Power at STC
    const maxPowerVoltage = vmpValue * series;
    const maxPowerCurrent = impValue * parallel;
    const systemPower = maxPowerVoltage * maxPowerCurrent;

    // OCPD at 156% of Isc
    const ocpdRating = Math.ceil(iscValue * parallel * 1.56 / 5) * 5;

    // Conductor sizing
    const conductorSize = getConductorSize(conductorCurrent);

    // Voltage drop
    const resistance = resistanceTable[conductorSize] || 0.05;
    const totalResistance = (resistance * lengthFeet * 2) / 1000;
    const dropVolts = maxPowerCurrent * totalResistance;
    const dropPercent = (dropVolts / maxPowerVoltage) * 100;

    return {
      maxVoltage: maxVoltage.toFixed(0),
      totalArrayCurrent: totalArrayCurrent.toFixed(1),
      systemPower: (systemPower / 1000).toFixed(2),
      ocpdRating,
      conductorSize,
      dropVolts: dropVolts.toFixed(1),
      dropPercent: dropPercent.toFixed(1),
      totalModules: series * parallel
    };
  };

  const results = calculateSystem();

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <Section title="PV Module" icon={Sun} color="#f59e0b" isDarkMode={isDarkMode}>
        <InputGroup label="Module Type" isDarkMode={isDarkMode}>
          <Select
            value={moduleType}
            onValueChange={handleModuleTypeChange}
            isDarkMode={isDarkMode}
            options={moduleTypes}
          />
        </InputGroup>

        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Max Power V" isDarkMode={isDarkMode}>
              <Input
                keyboardType="decimal-pad"
                value={vmp}
                onChangeText={setVmp}
                placeholder="37.8"
                unit="V"
                isDarkMode={isDarkMode}
                editable={moduleType === 'custom'}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Max Power A" isDarkMode={isDarkMode}>
              <Input
                keyboardType="decimal-pad"
                value={imp}
                onChangeText={setImp}
                placeholder="9.26"
                unit="A"
                isDarkMode={isDarkMode}
                editable={moduleType === 'custom'}
              />
            </InputGroup>
          </View>
        </View>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Open Circuit V" isDarkMode={isDarkMode}>
              <Input
                keyboardType="decimal-pad"
                value={voc}
                onChangeText={setVoc}
                placeholder="46.5"
                unit="V"
                isDarkMode={isDarkMode}
                editable={moduleType === 'custom'}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Short Circuit A" isDarkMode={isDarkMode}>
              <Input
                keyboardType="decimal-pad"
                value={isc}
                onChangeText={setIsc}
                placeholder="9.85"
                unit="A"
                isDarkMode={isDarkMode}
                editable={moduleType === 'custom'}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      <Section title="Array Configuration" icon={Grid3X3} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Series" isDarkMode={isDarkMode}>
              <Input
                keyboardType="number-pad"
                value={seriesModules}
                onChangeText={setSeriesModules}
                placeholder="10"
                unit="modules"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Parallel" isDarkMode={isDarkMode}>
              <Input
                keyboardType="number-pad"
                value={parallelStrings}
                onChangeText={setParallelStrings}
                placeholder="2"
                unit="strings"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Min Temp" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={minTemp}
                onChangeText={setMinTemp}
                placeholder="-10"
                unit="°C"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Run Length" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={conductorLength}
                onChangeText={setConductorLength}
                placeholder="50"
                unit="ft"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      <Section title="Results" icon={Cable} color="#10b981" isDarkMode={isDarkMode}>
        <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
          <Text style={[styles.configText, { color: colors.text }]}>
            System: {results.systemPower} kW DC • {results.totalModules} modules ({seriesModules}S × {parallelStrings}P)
          </Text>
        </View>

        <View style={styles.resultsRow}>
          <View style={styles.resultItem}>
            <ResultCard
              label="Max Voltage"
              value={results.maxVoltage}
              unit={`V @ ${minTemp}°C`}
              color="#ef4444"
              isDarkMode={isDarkMode}
            />
          </View>
          <View style={styles.resultItem}>
            <ResultCard
              label="Array Current"
              value={results.totalArrayCurrent}
              unit="A (125%)"
              color="#3b82f6"
              isDarkMode={isDarkMode}
            />
          </View>
        </View>

        <View style={styles.resultsRow}>
          <View style={styles.resultItem}>
            <ResultCard
              label="Conductor"
              value={results.conductorSize}
              unit="AWG"
              color="#10b981"
              isDarkMode={isDarkMode}
            />
          </View>
          <View style={styles.resultItem}>
            <ResultCard
              label="OCPD"
              value={results.ocpdRating}
              unit="A (156%)"
              color="#f59e0b"
              isDarkMode={isDarkMode}
            />
          </View>
        </View>

        {parseFloat(results.dropPercent) <= 2 ? (
          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode}>
            <Text style={{ color: colors.text }}>
              Voltage Drop: {results.dropVolts}V ({results.dropPercent}%) - Acceptable
            </Text>
          </InfoBox>
        ) : (
          <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
            <Text style={{ color: colors.text }}>
              Voltage Drop: {results.dropVolts}V ({results.dropPercent}%) - Consider larger conductor
            </Text>
          </InfoBox>
        )}
      </Section>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 690.7 Max Voltage • 690.8 Circuit Sizing (125%/156%) • 690.12 Rapid Shutdown
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: 6
  },
  inputItem: {
    flex: 1
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6
  },
  resultItem: {
    flex: 1
  },
  configSummary: {
    borderRadius: 8,
    padding: 10,
    marginBottom: 10
  },
  configText: {
    fontSize: 13,
    textAlign: 'center'
  },
  necText: {
    fontSize: 12
  }
});

export default SolarPVCalculator;