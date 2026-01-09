import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Calculator, Info, TrendingUp, Zap, DollarSign } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup
} from './CalculatorLayout';

const voltageOptions = [
  { value: '208', label: '208V' },
  { value: '240', label: '240V' },
  { value: '480', label: '480V' },
  { value: '600', label: '600V' }
];

const targetPFOptions = [
  { value: '0.90', label: '0.90 (90%)' },
  { value: '0.92', label: '0.92 (92%)' },
  { value: '0.95', label: '0.95 (95%)' },
  { value: '0.98', label: '0.98 (98%)' },
  { value: '1.00', label: '1.00 (Unity)' }
];

const frequencyOptions = [
  { value: '50', label: '50 Hz' },
  { value: '60', label: '60 Hz' }
];

const PowerFactorCorrection = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('correction');

  // Capacitor Sizing State
  const [realPower, setRealPower] = useState('');
  const [voltage, setVoltage] = useState('480');
  const [existingPF, setExistingPF] = useState('');
  const [targetPF, setTargetPF] = useState('0.95');
  const [frequency, setFrequency] = useState('60');

  // Cost Savings State
  const [savingsRealPower, setSavingsRealPower] = useState('');
  const [savingsExistingPF, setSavingsExistingPF] = useState('');
  const [savingsTargetPF, setSavingsTargetPF] = useState('0.95');
  const [demandCharge, setDemandCharge] = useState('');
  const [energyRate, setEnergyRate] = useState('');
  const [operatingHours, setOperatingHours] = useState('8760');
  const [pfPenalty, setPfPenalty] = useState('');

  const calculateCapacitor = () => {
    if (!realPower || !existingPF) return null;

    const P = parseFloat(realPower);
    const PF1 = parseFloat(existingPF);
    const PF2 = parseFloat(targetPF);
    const V = parseFloat(voltage);
    const f = parseFloat(frequency);

    const theta1 = Math.acos(PF1);
    const theta2 = Math.acos(PF2);
    const Qc = P * Math.tan(theta1) - P * Math.tan(theta2);
    const capacitance = (Qc * 1000000000) / (2 * Math.PI * f * V * V);
    const S1 = P / PF1;
    const S2 = P / PF2;
    const I1 = (S1 * 1000) / (Math.sqrt(3) * V);
    const I2 = (S2 * 1000) / (Math.sqrt(3) * V);
    const currentReduction = ((I1 - I2) / I1) * 100;

    return {
      kVAR: Qc.toFixed(1),
      capacitance: capacitance.toFixed(1),
      currentReduction: currentReduction.toFixed(1),
      existingPF: (PF1 * 100).toFixed(0),
      targetPF: (PF2 * 100).toFixed(0)
    };
  };

  const calculateSavings = () => {
    if (!savingsRealPower || !savingsExistingPF || !demandCharge) return null;

    const P = parseFloat(savingsRealPower);
    const PF1 = parseFloat(savingsExistingPF);
    const PF2 = parseFloat(savingsTargetPF);
    const demandCost = parseFloat(demandCharge);
    const penalty = parseFloat(pfPenalty) || 0;

    const S1 = P / PF1;
    const S2 = P / PF2;
    const kVAReduction = S1 - S2;
    const monthlyDemandSavings = kVAReduction * demandCost;
    const annualDemandSavings = monthlyDemandSavings * 12;
    const annualPenaltySavings = penalty * 12;
    const totalAnnualSavings = annualDemandSavings + annualPenaltySavings;
    
    const theta1 = Math.acos(PF1);
    const theta2 = Math.acos(PF2);
    const kVARRequired = P * (Math.tan(theta1) - Math.tan(theta2));
    const estimatedCost = kVARRequired * 75;
    const paybackMonths = totalAnnualSavings > 0 ? (estimatedCost / totalAnnualSavings) * 12 : 0;

    return {
      totalAnnualSavings: totalAnnualSavings.toFixed(0),
      paybackMonths: paybackMonths.toFixed(1),
      kVARRequired: kVARRequired.toFixed(1),
      estimatedCost: estimatedCost.toFixed(0)
    };
  };

  const capacitorResult = calculateCapacitor();
  const savingsResult = calculateSavings();

  const tabs = [
    { id: 'correction', label: 'Capacitor Sizing' },
    { id: 'savings', label: 'Cost Savings' }
  ];

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <TabGroup 
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        isDarkMode={isDarkMode}
      />

      <View style={styles.tabContent}>
        {/* Capacitor Sizing Tab */}
        {activeTab === 'correction' && (
          <>
            <Section 
              title="System Parameters" 
              icon={Calculator} 
              color="#3b82f6"
              isDarkMode={isDarkMode}
            >
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Power (kW)" isDarkMode={isDarkMode}>
                    <Input
                      value={realPower}
                      onChangeText={setRealPower}
                      placeholder="100"
                      keyboardType="decimal-pad"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Voltage" isDarkMode={isDarkMode}>
                    <Select
                      value={voltage}
                      onValueChange={setVoltage}
                      options={voltageOptions}
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Existing PF" isDarkMode={isDarkMode}>
                    <Input
                      value={existingPF}
                      onChangeText={setExistingPF}
                      placeholder="0.75"
                      keyboardType="decimal-pad"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Target PF" isDarkMode={isDarkMode}>
                    <Select
                      value={targetPF}
                      onValueChange={setTargetPF}
                      options={targetPFOptions}
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItemSmall}>
                  <InputGroup label="Freq" isDarkMode={isDarkMode}>
                    <Select
                      value={frequency}
                      onValueChange={setFrequency}
                      options={frequencyOptions}
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            {capacitorResult && (
              <Section 
                title="Capacitor Requirements" 
                icon={Zap} 
                color="#10b981"
                isDarkMode={isDarkMode}
              >
                <View style={styles.resultsRow}>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="kVAR Required"
                      value={capacitorResult.kVAR}
                      unit="kVAR"
                      color="#3b82f6"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Capacitance"
                      value={capacitorResult.capacitance}
                      unit="µF"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Current ↓"
                      value={capacitorResult.currentReduction}
                      unit="%"
                      color="#10b981"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
                  <Text style={[styles.configText, { color: colors.text }]}>
                    Power Factor: {capacitorResult.existingPF}% → {capacitorResult.targetPF}%
                  </Text>
                </View>
              </Section>
            )}
          </>
        )}

        {/* Cost Savings Tab */}
        {activeTab === 'savings' && (
          <>
            <Section 
              title="Load & Power Factor" 
              icon={Zap} 
              color="#3b82f6"
              isDarkMode={isDarkMode}
            >
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Power (kW)" isDarkMode={isDarkMode}>
                    <Input
                      value={savingsRealPower}
                      onChangeText={setSavingsRealPower}
                      placeholder="100"
                      keyboardType="decimal-pad"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Existing PF" isDarkMode={isDarkMode}>
                    <Input
                      value={savingsExistingPF}
                      onChangeText={setSavingsExistingPF}
                      placeholder="0.75"
                      keyboardType="decimal-pad"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="Target PF" isDarkMode={isDarkMode}>
                    <Select
                      value={savingsTargetPF}
                      onValueChange={setSavingsTargetPF}
                      options={targetPFOptions}
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            <Section 
              title="Utility Rates" 
              icon={DollarSign} 
              color="#f59e0b"
              isDarkMode={isDarkMode}
            >
              <View style={styles.inputRow}>
                <View style={styles.inputItem}>
                  <InputGroup label="Demand ($/kVA)" isDarkMode={isDarkMode}>
                    <Input
                      value={demandCharge}
                      onChangeText={setDemandCharge}
                      placeholder="10"
                      keyboardType="decimal-pad"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
                <View style={styles.inputItem}>
                  <InputGroup label="PF Penalty ($/mo)" isDarkMode={isDarkMode}>
                    <Input
                      value={pfPenalty}
                      onChangeText={setPfPenalty}
                      placeholder="0"
                      keyboardType="decimal-pad"
                      isDarkMode={isDarkMode}
                    />
                  </InputGroup>
                </View>
              </View>
            </Section>

            {savingsResult && (
              <Section 
                title="Savings Analysis" 
                icon={TrendingUp} 
                color="#10b981"
                isDarkMode={isDarkMode}
              >
                <View style={styles.resultsRow}>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Annual Savings"
                      value={`$${savingsResult.totalAnnualSavings}`}
                      unit="/year"
                      color="#10b981"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                  <View style={styles.resultItem}>
                    <ResultCard
                      label="Payback"
                      value={savingsResult.paybackMonths}
                      unit="months"
                      variant="subtle"
                      isDarkMode={isDarkMode}
                    />
                  </View>
                </View>

                <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
                  <Text style={[styles.configText, { color: colors.text }]}>
                    Capacitor: {savingsResult.kVARRequired} kVAR • Est. Cost: ${savingsResult.estimatedCost}
                  </Text>
                </View>
              </Section>
            )}
          </>
        )}
      </View>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          PF = kW ÷ kVA • Low PF causes higher current & utility charges • Target 0.95+
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  tabContent: {
    marginTop: 10
  },
  inputRow: {
    flexDirection: 'row',
    gap: 6
  },
  inputItem: {
    flex: 1
  },
  inputItemSmall: {
    flex: 0.7
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 6
  },
  resultItem: {
    flex: 1
  },
  configSummary: {
    borderRadius: 8,
    padding: 10,
    marginTop: 10
  },
  configText: {
    fontSize: 13
  },
  necText: {
    fontSize: 12
  }
});

export default PowerFactorCorrection;