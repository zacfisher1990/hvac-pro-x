import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { Zap, AlertTriangle, Info, Calculator, Cable, Settings } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox
} from './CalculatorLayout';
import { getTheme } from '../../../constants/theme';

/**
 * Short Circuit Calculator
 * 
 * Calculates available fault current at various points in an electrical system.
 * Based on IEEE 141 (Red Book) point-to-point method.
 * 
 * Key formulas:
 * - Transformer: I_sc = (kVA × 1000) / (V × √3 × %Z/100)  [3-phase]
 * - Transformer: I_sc = (kVA × 1000) / (V × %Z/100)  [1-phase]
 * - Conductor: I_sc_end = I_sc_start / (1 + (I_sc_start × L × f) / C)
 * 
 * Where:
 * - f = multiplier (1.732 for 3-phase, 2 for 1-phase)
 * - C = conductor constant from NEC Chapter 9
 * - L = one-way length in feet
 */

const ShortCircuitCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const theme = getTheme(isDarkMode);
  
  // Calculator mode
  const [calcMode, setCalcMode] = useState('transformer'); // 'transformer', 'conductor', 'combined'
  
  // Transformer inputs
  const [transformerKVA, setTransformerKVA] = useState('');
  const [transformerVoltage, setTransformerVoltage] = useState('480');
  const [impedancePercent, setImpedancePercent] = useState('');
  const [systemPhase, setSystemPhase] = useState('3');
  
  // Conductor inputs
  const [conductorSize, setConductorSize] = useState('');
  const [conductorMaterial, setConductorMaterial] = useState('copper');
  const [conduitType, setConduitType] = useState('steel');
  const [conductorLength, setConductorLength] = useState('');
  const [sourceFaultCurrent, setSourceFaultCurrent] = useState('');
  
  // Results
  const [results, setResults] = useState(null);

  // Voltage options
  const voltageOptions = [
    { value: '120', label: '120V' },
    { value: '208', label: '208V' },
    { value: '240', label: '240V' },
    { value: '277', label: '277V' },
    { value: '480', label: '480V' },
    { value: '600', label: '600V' }
  ];

  // Phase options
  const phaseOptions = [
    { value: '1', label: 'Single Phase' },
    { value: '3', label: 'Three Phase' }
  ];

  // Conductor size options (AWG and kcmil)
  const conductorSizeOptions = [
    { value: '14', label: '14 AWG' },
    { value: '12', label: '12 AWG' },
    { value: '10', label: '10 AWG' },
    { value: '8', label: '8 AWG' },
    { value: '6', label: '6 AWG' },
    { value: '4', label: '4 AWG' },
    { value: '3', label: '3 AWG' },
    { value: '2', label: '2 AWG' },
    { value: '1', label: '1 AWG' },
    { value: '1/0', label: '1/0 AWG' },
    { value: '2/0', label: '2/0 AWG' },
    { value: '3/0', label: '3/0 AWG' },
    { value: '4/0', label: '4/0 AWG' },
    { value: '250', label: '250 kcmil' },
    { value: '300', label: '300 kcmil' },
    { value: '350', label: '350 kcmil' },
    { value: '400', label: '400 kcmil' },
    { value: '500', label: '500 kcmil' },
    { value: '600', label: '600 kcmil' },
    { value: '750', label: '750 kcmil' },
    { value: '1000', label: '1000 kcmil' }
  ];

  // Conductor material options
  const materialOptions = [
    { value: 'copper', label: 'Copper' },
    { value: 'aluminum', label: 'Aluminum' }
  ];

  // Conduit type options
  const conduitOptions = [
    { value: 'steel', label: 'Steel Conduit (EMT/RMC/IMC)' },
    { value: 'pvc', label: 'PVC / Non-Metallic' }
  ];

  // "C" values for short circuit calculations (from IEEE/industry tables)
  // Format: { wireSize: { copper: { steel: value, pvc: value }, aluminum: { steel: value, pvc: value } } }
  const cValues = {
    '14': { copper: { steel: 389, pvc: 389 }, aluminum: { steel: 237, pvc: 237 } },
    '12': { copper: { steel: 617, pvc: 617 }, aluminum: { steel: 376, pvc: 376 } },
    '10': { copper: { steel: 981, pvc: 981 }, aluminum: { steel: 599, pvc: 599 } },
    '8': { copper: { steel: 1557, pvc: 1557 }, aluminum: { steel: 950, pvc: 950 } },
    '6': { copper: { steel: 2425, pvc: 2778 }, aluminum: { steel: 1481, pvc: 1696 } },
    '4': { copper: { steel: 3806, pvc: 4418 }, aluminum: { steel: 2324, pvc: 2698 } },
    '3': { copper: { steel: 4774, pvc: 5569 }, aluminum: { steel: 2916, pvc: 3400 } },
    '2': { copper: { steel: 5907, pvc: 7024 }, aluminum: { steel: 3608, pvc: 4290 } },
    '1': { copper: { steel: 7293, pvc: 8855 }, aluminum: { steel: 4454, pvc: 5407 } },
    '1/0': { copper: { steel: 8925, pvc: 11167 }, aluminum: { steel: 5452, pvc: 6818 } },
    '2/0': { copper: { steel: 10878, pvc: 14082 }, aluminum: { steel: 6644, pvc: 8600 } },
    '3/0': { copper: { steel: 13048, pvc: 17753 }, aluminum: { steel: 7973, pvc: 10842 } },
    '4/0': { copper: { steel: 15351, pvc: 22382 }, aluminum: { steel: 9375, pvc: 13669 } },
    '250': { copper: { steel: 17483, pvc: 26706 }, aluminum: { steel: 10679, pvc: 16308 } },
    '300': { copper: { steel: 19843, pvc: 31883 }, aluminum: { steel: 12121, pvc: 19474 } },
    '350': { copper: { steel: 21851, pvc: 37197 }, aluminum: { steel: 13346, pvc: 22720 } },
    '400': { copper: { steel: 23662, pvc: 42575 }, aluminum: { steel: 14451, pvc: 26006 } },
    '500': { copper: { steel: 26706, pvc: 53412 }, aluminum: { steel: 16314, pvc: 32624 } },
    '600': { copper: { steel: 28033, pvc: 64294 }, aluminum: { steel: 17125, pvc: 39268 } },
    '750': { copper: { steel: 30057, pvc: 80236 }, aluminum: { steel: 18361, pvc: 49003 } },
    '1000': { copper: { steel: 31491, pvc: 106951 }, aluminum: { steel: 19237, pvc: 65328 } }
  };

  // Common transformer impedances for reference
  const typicalImpedances = {
    '15': '2.0-2.5%',
    '25': '2.0-2.5%',
    '37.5': '2.0-2.5%',
    '45': '2.5-3.0%',
    '50': '2.5-3.0%',
    '75': '2.5-3.0%',
    '100': '2.5-3.5%',
    '112.5': '2.5-3.5%',
    '150': '3.0-4.0%',
    '167': '3.0-4.0%',
    '200': '3.5-4.5%',
    '225': '3.5-4.5%',
    '300': '4.0-5.0%',
    '500': '4.5-5.75%',
    '750': '5.0-5.75%',
    '1000': '5.0-6.0%',
    '1500': '5.5-6.0%',
    '2000': '5.5-6.5%',
    '2500': '5.75-6.5%'
  };

  // Calculate transformer fault current
  const calculateTransformerFaultCurrent = () => {
    const kva = parseFloat(transformerKVA);
    const voltage = parseFloat(transformerVoltage);
    const impedance = parseFloat(impedancePercent);
    const phase = parseInt(systemPhase);

    if (isNaN(kva) || isNaN(voltage) || isNaN(impedance) || kva <= 0 || voltage <= 0 || impedance <= 0) {
      return null;
    }

    let faultCurrent;
    let fullLoadAmps;

    if (phase === 3) {
      // Three-phase: I_sc = (kVA × 1000) / (V × √3 × %Z/100)
      fullLoadAmps = (kva * 1000) / (voltage * Math.sqrt(3));
      faultCurrent = fullLoadAmps / (impedance / 100);
    } else {
      // Single-phase: I_sc = (kVA × 1000) / (V × %Z/100)
      fullLoadAmps = (kva * 1000) / voltage;
      faultCurrent = fullLoadAmps / (impedance / 100);
    }

    return {
      faultCurrent: Math.round(faultCurrent),
      fullLoadAmps: Math.round(fullLoadAmps * 10) / 10,
      multiplier: Math.round((100 / impedance) * 10) / 10
    };
  };

  // Calculate fault current at end of conductor run
  const calculateConductorFaultCurrent = () => {
    const sourceI = parseFloat(sourceFaultCurrent);
    const length = parseFloat(conductorLength);

    if (isNaN(sourceI) || isNaN(length) || sourceI <= 0 || length <= 0 || !conductorSize) {
      return null;
    }

    // Get C value for the conductor
    const cValue = cValues[conductorSize]?.[conductorMaterial]?.[conduitType];
    if (!cValue) {
      return null;
    }

    // Multiplier: 1.732 for 3-phase, 2 for 1-phase
    const f = systemPhase === '3' ? 1.732 : 2;

    // Point-to-point formula: I_sc_end = I_sc_start / (1 + (I_sc_start × L × f) / C)
    const faultCurrentEnd = sourceI / (1 + (sourceI * length * f) / cValue);

    // Calculate voltage drop percentage during fault (approximate)
    const voltageDrop = ((sourceI - faultCurrentEnd) / sourceI) * 100;

    return {
      faultCurrentEnd: Math.round(faultCurrentEnd),
      voltageDrop: Math.round(voltageDrop * 10) / 10,
      cValue: cValue,
      reduction: Math.round(sourceI - faultCurrentEnd)
    };
  };

  // Combined calculation (transformer + conductor)
  const calculateCombined = () => {
    const transformerResult = calculateTransformerFaultCurrent();
    if (!transformerResult) return null;

    const length = parseFloat(conductorLength);
    if (isNaN(length) || length <= 0 || !conductorSize) {
      return {
        transformer: transformerResult,
        conductor: null
      };
    }

    const cValue = cValues[conductorSize]?.[conductorMaterial]?.[conduitType];
    if (!cValue) {
      return {
        transformer: transformerResult,
        conductor: null
      };
    }

    const f = systemPhase === '3' ? 1.732 : 2;
    const faultCurrentEnd = transformerResult.faultCurrent / (1 + (transformerResult.faultCurrent * length * f) / cValue);

    return {
      transformer: transformerResult,
      conductor: {
        faultCurrentEnd: Math.round(faultCurrentEnd),
        voltageDrop: Math.round(((transformerResult.faultCurrent - faultCurrentEnd) / transformerResult.faultCurrent) * 100 * 10) / 10,
        cValue: cValue,
        reduction: Math.round(transformerResult.faultCurrent - faultCurrentEnd)
      }
    };
  };

  // Main calculate function
  const handleCalculate = () => {
    let result = null;

    switch (calcMode) {
      case 'transformer':
        result = calculateTransformerFaultCurrent();
        break;
      case 'conductor':
        result = calculateConductorFaultCurrent();
        break;
      case 'combined':
        result = calculateCombined();
        break;
    }

    setResults(result);
  };

  // Reset calculator
  const handleReset = () => {
    setTransformerKVA('');
    setImpedancePercent('');
    setConductorLength('');
    setSourceFaultCurrent('');
    setConductorSize('');
    setResults(null);
  };

  // Mode tabs
  const modeTabs = [
    { id: 'transformer', label: 'Transformer' },
    { id: 'conductor', label: 'Conductor' },
    { id: 'combined', label: 'Combined' }
  ];

  // Format large numbers with commas
  const formatNumber = (num) => {
    return num?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') || '—';
  };

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Mode Selection */}
      <Section
        title="Calculation Type"
        icon={Settings}
        color={theme.blue}
        isDarkMode={isDarkMode}
      >
        {/* Custom Tab Group to prevent text wrapping */}
        <View style={styles.tabContainer}>
          {modeTabs.map(tab => {
            const isActive = calcMode === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => {
                  setCalcMode(tab.id);
                  setResults(null);
                }}
                style={[
                  styles.tab,
                  { backgroundColor: isActive ? theme.blue : (isDarkMode ? theme.inputBg : '#f3f4f6') }
                ]}
              >
                <Text 
                  style={[
                    styles.tabLabel, 
                    { color: isActive ? '#ffffff' : theme.text }
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        
        <Text style={[styles.modeDescription, { color: theme.subtext }]}>
          {calcMode === 'transformer' && 'Calculate available fault current at transformer secondary'}
          {calcMode === 'conductor' && 'Calculate fault current reduction through a conductor run'}
          {calcMode === 'combined' && 'Calculate fault current from transformer through conductors'}
        </Text>
      </Section>

      {/* System Configuration */}
      <Section
        title="System Configuration"
        icon={Zap}
        color={theme.amber}
        isDarkMode={isDarkMode}
      >
        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <InputGroup label="System Phase" isDarkMode={isDarkMode}>
              <Select
                value={systemPhase}
                onValueChange={setSystemPhase}
                options={phaseOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.halfWidth}>
            <InputGroup label="System Voltage" isDarkMode={isDarkMode}>
              <Select
                value={transformerVoltage}
                onValueChange={setTransformerVoltage}
                options={voltageOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {/* Transformer Inputs - shown for transformer and combined modes */}
      {(calcMode === 'transformer' || calcMode === 'combined') && (
        <Section
          title="Transformer Data"
          icon={Zap}
          color={theme.purple}
          isDarkMode={isDarkMode}
        >
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <InputGroup 
                label="Transformer Size" 
                helpText="From nameplate"
                isDarkMode={isDarkMode}
              >
                <Input
                  value={transformerKVA}
                  onChangeText={setTransformerKVA}
                  placeholder="e.g., 500"
                  keyboardType="numeric"
                  unit="kVA"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
            <View style={styles.halfWidth}>
              <InputGroup 
                label="Impedance (%Z)" 
                helpText="From nameplate"
                isDarkMode={isDarkMode}
              >
                <Input
                  value={impedancePercent}
                  onChangeText={setImpedancePercent}
                  placeholder="e.g., 5.75"
                  keyboardType="numeric"
                  unit="%"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          </View>

          <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Typical Impedance Values:">
            <Text style={{ color: theme.text }}>
              • 15-75 kVA: 2.0-3.0%{'\n'}
              • 100-225 kVA: 2.5-4.5%{'\n'}
              • 300-500 kVA: 4.0-5.75%{'\n'}
              • 750-2500 kVA: 5.0-6.5%
            </Text>
          </InfoBox>
        </Section>
      )}

      {/* Conductor Inputs - shown for conductor and combined modes */}
      {(calcMode === 'conductor' || calcMode === 'combined') && (
        <Section
          title="Conductor Data"
          icon={Cable}
          color={theme.green}
          isDarkMode={isDarkMode}
        >
          {calcMode === 'conductor' && (
            <InputGroup 
              label="Source Fault Current" 
              helpText="Available fault current at start of run"
              isDarkMode={isDarkMode}
            >
              <Input
                value={sourceFaultCurrent}
                onChangeText={setSourceFaultCurrent}
                placeholder="e.g., 25000"
                keyboardType="numeric"
                unit="A"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          )}

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <InputGroup label="Conductor Size" isDarkMode={isDarkMode}>
                <Select
                  value={conductorSize}
                  onValueChange={setConductorSize}
                  options={conductorSizeOptions}
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
            <View style={styles.halfWidth}>
              <InputGroup label="Material" isDarkMode={isDarkMode}>
                <Select
                  value={conductorMaterial}
                  onValueChange={setConductorMaterial}
                  options={materialOptions}
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <InputGroup label="Conduit Type" isDarkMode={isDarkMode}>
                <Select
                  value={conduitType}
                  onValueChange={setConduitType}
                  options={conduitOptions}
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
            <View style={styles.halfWidth}>
              <InputGroup 
                label="One-Way Length" 
                helpText="Distance to load"
                isDarkMode={isDarkMode}
              >
                <Input
                  value={conductorLength}
                  onChangeText={setConductorLength}
                  placeholder="e.g., 100"
                  keyboardType="numeric"
                  unit="ft"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          </View>
        </Section>
      )}

      {/* Calculate Button */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.calculateButton, { backgroundColor: theme.blue }]}
          onPress={handleCalculate}
        >
          <Calculator size={20} color="#ffffff" />
          <Text style={styles.calculateButtonText}>Calculate</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.resetButton, { borderColor: theme.border }]}
          onPress={handleReset}
        >
          <Text style={[styles.resetButtonText, { color: theme.text }]}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {results && (
        <Section
          title="Results"
          icon={Zap}
          color={theme.red}
          isDarkMode={isDarkMode}
        >
          {/* Transformer Results */}
          {(calcMode === 'transformer' || calcMode === 'combined') && results.transformer && (
            <>
              <ResultCard
                label="Available Fault Current at Secondary"
                value={formatNumber(results.transformer?.faultCurrent || results.faultCurrent)}
                unit="Amps"
                color={theme.red}
                variant="prominent"
                isDarkMode={isDarkMode}
              />
              
              <View style={[styles.resultRow, { marginTop: 12 }]}>
                <View style={styles.halfWidth}>
                  <ResultCard
                    label="Full Load Amps"
                    value={formatNumber(results.transformer?.fullLoadAmps || results.fullLoadAmps)}
                    unit="A"
                    color={theme.blue}
                    variant="default"
                    isDarkMode={isDarkMode}
                  />
                </View>
                <View style={styles.halfWidth}>
                  <ResultCard
                    label="Multiplier"
                    value={results.transformer?.multiplier || results.multiplier}
                    unit="× FLA"
                    color={theme.purple}
                    variant="default"
                    isDarkMode={isDarkMode}
                  />
                </View>
              </View>
            </>
          )}

          {/* Conductor Results */}
          {(calcMode === 'conductor' || (calcMode === 'combined' && results.conductor)) && (
            <>
              {calcMode === 'combined' && (
                <View style={[styles.sectionDivider, { borderTopColor: theme.border }]}>
                  <Text style={[styles.dividerText, { color: theme.subtext }]}>
                    After Conductor Run
                  </Text>
                </View>
              )}
              
              <ResultCard
                label={calcMode === 'combined' ? 'Fault Current at Load' : 'Fault Current at End of Run'}
                value={formatNumber(results.conductor?.faultCurrentEnd || results.faultCurrentEnd)}
                unit="Amps"
                color={theme.green}
                variant="prominent"
                isDarkMode={isDarkMode}
              />
              
              <View style={[styles.resultRow, { marginTop: 12 }]}>
                <View style={styles.halfWidth}>
                  <ResultCard
                    label="Current Reduction"
                    value={formatNumber(results.conductor?.reduction || results.reduction)}
                    unit="A"
                    color={theme.amber}
                    variant="default"
                    isDarkMode={isDarkMode}
                  />
                </View>
                <View style={styles.halfWidth}>
                  <ResultCard
                    label="% Reduction"
                    value={results.conductor?.voltageDrop || results.voltageDrop}
                    unit="%"
                    color={theme.red}
                    variant="default"
                    isDarkMode={isDarkMode}
                  />
                </View>
              </View>
            </>
          )}

          {/* Warning about AIC ratings */}
          <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode} title="Equipment Ratings">
            <Text style={{ color: theme.text }}>
              Verify all equipment (panels, breakers, disconnects) has an AIC rating ≥ the calculated available fault current per NEC 110.9 and 110.10.
            </Text>
          </InfoBox>
        </Section>
      )}

      {/* Reference Information */}
      <Section
        title="Reference Information"
        icon={Info}
        color={theme.subtext}
        isDarkMode={isDarkMode}
      >
        <View style={[styles.referenceCard, { backgroundColor: theme.inputBg }]}>
          <Text style={[styles.referenceTitle, { color: theme.text }]}>
            NEC Requirements
          </Text>
          <Text style={[styles.referenceText, { color: theme.subtext }]}>
            • <Text style={{ fontWeight: '600' }}>110.9</Text> - Equipment must have interrupting rating ≥ available fault current
            {'\n'}• <Text style={{ fontWeight: '600' }}>110.10</Text> - Equipment must withstand fault current until protective device operates
            {'\n'}• <Text style={{ fontWeight: '600' }}>240.86</Text> - Series ratings permitted under specific conditions
          </Text>
        </View>

        <View style={[styles.referenceCard, { backgroundColor: theme.inputBg, marginTop: 12 }]}>
          <Text style={[styles.referenceTitle, { color: theme.text }]}>
            Common AIC Ratings
          </Text>
          <Text style={[styles.referenceText, { color: theme.subtext }]}>
            • Residential panels: 10,000 - 22,000 AIC
            {'\n'}• Commercial panels: 22,000 - 65,000 AIC
            {'\n'}• Industrial panels: 65,000 - 200,000 AIC
            {'\n'}• High-capacity breakers: Up to 200,000 AIC
          </Text>
        </View>

        <View style={[styles.referenceCard, { backgroundColor: theme.inputBg, marginTop: 12 }]}>
          <Text style={[styles.referenceTitle, { color: theme.text }]}>
            Calculation Method
          </Text>
          <Text style={[styles.referenceText, { color: theme.subtext }]}>
            This calculator uses the point-to-point method from IEEE 141 (Red Book). Results are conservative estimates and should be verified by a professional engineer for critical applications.
          </Text>
        </View>
      </Section>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modeDescription: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 12,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  calculateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
  },
  calculateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  sectionDivider: {
    borderTopWidth: 1,
    marginVertical: 16,
    paddingTop: 16,
  },
  dividerText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  referenceCard: {
    padding: 12,
    borderRadius: 8,
  },
  referenceTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  referenceText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

ShortCircuitCalculator.displayName = 'ShortCircuitCalculator';

export default ShortCircuitCalculator;