import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { getColors } from '../../../../constants/theme';
import CalculatorLayout, { TabGroup } from '../CalculatorLayout';
import InductiveReactanceTab from './InductiveReactanceTab';
import CapacitiveReactanceTab from './CapacitiveReactanceTab';
import ImpedanceCalculatorTab from './ImpedanceCalculatorTab';
import ResonantFrequencyTab from './ResonantFrequencyTab';
import {
  calculateInductiveReactance,
  calculateCapacitiveReactance,
  calculateImpedance,
  calculateResonantFrequency
} from './reactanceCalculations';

const ReactanceImpedanceCalculator = ({ isDarkMode = false }) => {
  const [activeTab, setActiveTab] = useState('inductive');

  // Inductive Reactance State
  const [inductiveFrequency, setInductiveFrequency] = useState('60');
  const [inductance, setInductance] = useState('');
  const [inductanceUnit, setInductanceUnit] = useState('mH');
  const [inductiveResult, setInductiveResult] = useState(null);

  // Capacitive Reactance State
  const [capacitiveFrequency, setCapacitiveFrequency] = useState('60');
  const [capacitance, setCapacitance] = useState('');
  const [capacitanceUnit, setCapacitanceUnit] = useState('μF');
  const [capacitiveResult, setCapacitiveResult] = useState(null);

  // Impedance State
  const [reactanceType, setReactanceType] = useState('inductive');
  const [resistance, setResistance] = useState('');
  const [reactance, setReactance] = useState('');
  const [impedanceResult, setImpedanceResult] = useState(null);

  // Resonant Frequency State
  const [resonantInductance, setResonantInductance] = useState('');
  const [resonantInductanceUnit, setResonantInductanceUnit] = useState('mH');
  const [resonantCapacitance, setResonantCapacitance] = useState('');
  const [resonantCapacitanceUnit, setResonantCapacitanceUnit] = useState('μF');
  const [resonantResult, setResonantResult] = useState(null);

  // Calculate Inductive Reactance
  useEffect(() => {
    if (inductiveFrequency && inductance) {
      const result = calculateInductiveReactance(inductiveFrequency, inductance, inductanceUnit);
      setInductiveResult(result);
    } else {
      setInductiveResult(null);
    }
  }, [inductiveFrequency, inductance, inductanceUnit]);

  // Calculate Capacitive Reactance
  useEffect(() => {
    if (capacitiveFrequency && capacitance) {
      const result = calculateCapacitiveReactance(capacitiveFrequency, capacitance, capacitanceUnit);
      setCapacitiveResult(result);
    } else {
      setCapacitiveResult(null);
    }
  }, [capacitiveFrequency, capacitance, capacitanceUnit]);

  // Calculate Impedance
  useEffect(() => {
    if (resistance && reactance) {
      const result = calculateImpedance(resistance, reactance, reactanceType);
      setImpedanceResult(result);
    } else {
      setImpedanceResult(null);
    }
  }, [resistance, reactance, reactanceType]);

  // Calculate Resonant Frequency
  useEffect(() => {
    if (resonantInductance && resonantCapacitance) {
      const result = calculateResonantFrequency(
        resonantInductance, 
        resonantInductanceUnit, 
        resonantCapacitance, 
        resonantCapacitanceUnit
      );
      setResonantResult(result);
    } else {
      setResonantResult(null);
    }
  }, [resonantInductance, resonantInductanceUnit, resonantCapacitance, resonantCapacitanceUnit]);

  const tabs = [
    { id: 'inductive', label: 'Inductive' },
    { id: 'capacitive', label: 'Capacitive' },
    { id: 'impedance', label: 'Impedance' },
    { id: 'resonant', label: 'Resonant' }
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
        {activeTab === 'inductive' && (
          <InductiveReactanceTab
            frequency={inductiveFrequency}
            setFrequency={setInductiveFrequency}
            inductance={inductance}
            setInductance={setInductance}
            inductanceUnit={inductanceUnit}
            setInductanceUnit={setInductanceUnit}
            result={inductiveResult}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'capacitive' && (
          <CapacitiveReactanceTab
            frequency={capacitiveFrequency}
            setFrequency={setCapacitiveFrequency}
            capacitance={capacitance}
            setCapacitance={setCapacitance}
            capacitanceUnit={capacitanceUnit}
            setCapacitanceUnit={setCapacitanceUnit}
            result={capacitiveResult}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'impedance' && (
          <ImpedanceCalculatorTab
            reactanceType={reactanceType}
            setReactanceType={setReactanceType}
            resistance={resistance}
            setResistance={setResistance}
            reactance={reactance}
            setReactance={setReactance}
            result={impedanceResult}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'resonant' && (
          <ResonantFrequencyTab
            inductance={resonantInductance}
            setInductance={setResonantInductance}
            inductanceUnit={resonantInductanceUnit}
            setInductanceUnit={setResonantInductanceUnit}
            capacitance={resonantCapacitance}
            setCapacitance={setResonantCapacitance}
            capacitanceUnit={resonantCapacitanceUnit}
            setCapacitanceUnit={setResonantCapacitanceUnit}
            result={resonantResult}
            isDarkMode={isDarkMode}
          />
        )}
      </View>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  tabContent: {
    marginTop: 10
  }
});

export default ReactanceImpedanceCalculator;