import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Info, Plus, Trash2, Calculator, GitMerge } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';
import { Section, InputGroup, Input, ResultCard, InfoBox } from './CalculatorLayout';

const OhmsLawParallel = ({ isDarkMode }) => {
  const colors = getColors(isDarkMode);
  const [parallelComponents, setParallelComponents] = useState([
    { id: 1, R: '', V: '', I: '', P: '' }
  ]);
  const [parallelTotals, setParallelTotals] = useState({ R: '', V: '', I: '', P: '' });

  const isTotalFieldDisabled = (totals, fieldName) => {
    const filledFields = Object.entries(totals)
      .filter(([key, val]) => key !== fieldName && val && val !== '')
      .map(([key]) => key);
    return filledFields.length >= 2;
  };

  const addParallelComponent = () => {
    const newId = Math.max(...parallelComponents.map(c => c.id), 0) + 1;
    setParallelComponents([...parallelComponents, { id: newId, R: '', V: '', I: '', P: '' }]);
  };

  const removeParallelComponent = (id) => {
    if (parallelComponents.length > 1) {
      setParallelComponents(parallelComponents.filter(c => c.id !== id));
    }
  };

  const updateParallelComponent = (id, field, value) => {
    setParallelComponents(parallelComponents.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const validateParallelTotals = (components, totals) => {
    const conflicts = [];
    if (totals.V && totals.V !== '') {
      const totalV = parseFloat(totals.V);
      components.forEach((comp, idx) => {
        if (comp.V && comp.V !== '') {
          const compV = parseFloat(comp.V);
          if (Math.abs(compV - totalV) > 0.01) {
            conflicts.push(`Total voltage (${totalV}V) conflicts with Component ${idx + 1} voltage (${compV}V)`);
          }
        }
      });
    }
    return conflicts;
  };

  const calculateParallel = () => {
    const conflicts = validateParallelTotals(parallelComponents, parallelTotals);
    if (conflicts.length > 0) {
      Alert.alert('Conflicts Detected', conflicts.join('\n'));
      return;
    }

    let components = [...parallelComponents];
    
    if (parallelTotals.V && parallelTotals.V !== '') {
      const totalV = parseFloat(parallelTotals.V);
      components = components.map(comp => {
        if (!comp.V || comp.V === '') {
          return { ...comp, V: totalV.toFixed(1) };
        }
        return comp;
      });
    }

    let changed = true;
    let iterations = 0;
    const maxIterations = 50;

    while (changed && iterations < maxIterations) {
      changed = false;
      iterations++;
      
      let knownVoltage = null;
      for (let comp of components) {
        if (comp.V && !isNaN(parseFloat(comp.V))) {
          knownVoltage = parseFloat(comp.V);
          break;
        }
      }

      components = components.map((comp, idx) => {
        const newComp = { ...comp };
        const V = parseFloat(comp.V) || 0;
        const I = parseFloat(comp.I) || 0;
        const R = parseFloat(comp.R) || 0;
        const P = parseFloat(comp.P) || 0;

        if (!comp.V && I && R) {
          newComp.V = (I * R).toFixed(1);
          changed = true;
        }
        if (!comp.I && V && R && R !== 0) {
          newComp.I = (V / R).toFixed(1);
          changed = true;
        }
        if (!comp.R && V && I && I !== 0) {
          newComp.R = (V / I).toFixed(1);
          changed = true;
        }
        if (!comp.P && V && I) {
          newComp.P = (V * I).toFixed(1);
          changed = true;
        }

        return newComp;
      });
    }

    setParallelComponents(components);

    const resistances = components.map(c => parseFloat(c.R)).filter(r => r > 0);
    let totalR = '';
    if (resistances.length > 0) {
      const sumOfReciprocals = resistances.reduce((sum, r) => sum + 1/r, 0);
      totalR = (1 / sumOfReciprocals).toFixed(1);
    }

    const avgV = components.find(c => c.V && c.V !== '')?.V || '';
    const totalI = components.reduce((sum, c) => sum + (parseFloat(c.I) || 0), 0);
    const totalP = components.reduce((sum, c) => sum + (parseFloat(c.P) || 0), 0);

    setParallelTotals({
      R: totalR || parallelTotals.R,
      V: avgV || parallelTotals.V,
      I: totalI > 0 ? totalI.toFixed(1) : parallelTotals.I,
      P: totalP > 0 ? totalP.toFixed(1) : parallelTotals.P
    });
  };

  const clearParallel = () => {
    setParallelComponents([{ id: 1, R: '', V: '', I: '', P: '' }]);
    setParallelTotals({ R: '', V: '', I: '', P: '' });
  };

  const styles = getStyles(isDarkMode, colors);

  return (
    <ScrollView>
      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.infoText, { color: colors.subtext }]}>
          Parallel circuits: Voltage is the same across all components. Total current is the sum of all branch currents.
        </Text>
      </InfoBox>

      <Section 
        title="Circuit Totals (Optional)" 
        icon={GitMerge} 
        color="#8b5cf6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputHalf}>
            <InputGroup label="Voltage (E)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={parallelTotals.V}
                onChangeText={(value) => setParallelTotals({...parallelTotals, V: value})}
                placeholder="Same for all"
                editable={!isTotalFieldDisabled(parallelTotals, 'V')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>

          <View style={styles.inputHalf}>
            <InputGroup label="Total Current" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={parallelTotals.I}
                onChangeText={(value) => setParallelTotals({...parallelTotals, I: value})}
                placeholder="Auto"
                editable={!isTotalFieldDisabled(parallelTotals, 'I')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>

        <View style={styles.inputRow}>
          <View style={styles.inputHalf}>
            <InputGroup label="Total Resistance" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={parallelTotals.R}
                onChangeText={(value) => setParallelTotals({...parallelTotals, R: value})}
                placeholder="Auto"
                editable={!isTotalFieldDisabled(parallelTotals, 'R')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>

          <View style={styles.inputHalf}>
            <InputGroup label="Total Power" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={parallelTotals.P}
                onChangeText={(value) => setParallelTotals({...parallelTotals, P: value})}
                placeholder="Auto"
                editable={!isTotalFieldDisabled(parallelTotals, 'P')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {/* Components */}
      {parallelComponents.map((comp, index) => (
        <Section 
          key={comp.id}
          title={`Branch ${index + 1}`}
          icon={Calculator}
          color="#3b82f6"
          isDarkMode={isDarkMode}
        >
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Voltage (E)" isDarkMode={isDarkMode}>
                <Input
                  keyboardType="numeric"
                  value={comp.V}
                  onChangeText={(value) => updateParallelComponent(comp.id, 'V', value)}
                  placeholder="Volts"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Current (I)" isDarkMode={isDarkMode}>
                <Input
                  keyboardType="numeric"
                  value={comp.I}
                  onChangeText={(value) => updateParallelComponent(comp.id, 'I', value)}
                  placeholder="Amps"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <InputGroup label="Resistance (R)" isDarkMode={isDarkMode}>
                <Input
                  keyboardType="numeric"
                  value={comp.R}
                  onChangeText={(value) => updateParallelComponent(comp.id, 'R', value)}
                  placeholder="Ohms"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>

            <View style={styles.inputHalf}>
              <InputGroup label="Power (P)" isDarkMode={isDarkMode}>
                <Input
                  keyboardType="numeric"
                  value={comp.P}
                  onChangeText={(value) => updateParallelComponent(comp.id, 'P', value)}
                  placeholder="Watts"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          </View>

          {parallelComponents.length > 1 && (
            <TouchableOpacity 
              onPress={() => removeParallelComponent(comp.id)}
              style={styles.removeButton}
              activeOpacity={0.7}
            >
              <Trash2 size={16} color="white" />
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          )}
        </Section>
      ))}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            onPress={addParallelComponent}
            style={[styles.button, styles.addButton]}
            activeOpacity={0.7}
          >
            <Plus size={16} color="white" />
            <Text style={styles.buttonText}>Add</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={calculateParallel}
            style={[styles.button, styles.calculateButton]}
            activeOpacity={0.7}
          >
            <Calculator size={16} color="white" />
            <Text style={styles.buttonText}>Calculate</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={clearParallel}
            style={[styles.button, styles.clearButton]}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonText}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Results */}
      {(parallelTotals.V || parallelTotals.I || parallelTotals.R || parallelTotals.P) && (
        <Section 
          title="Total Results" 
          icon={GitMerge} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.resultGrid}>
            {parallelTotals.V && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Circuit Voltage"
                  value={parallelTotals.V}
                  unit="Volts"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {parallelTotals.I && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Total Current"
                  value={parallelTotals.I}
                  unit="Amps"
                  color="#3b82f6"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {parallelTotals.R && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Total Resistance"
                  value={parallelTotals.R}
                  unit="Ohms"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {parallelTotals.P && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Total Power"
                  value={parallelTotals.P}
                  unit="Watts"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
          </View>
        </Section>
      )}
    </ScrollView>
  );
};

const getStyles = (isDarkMode, colors) => StyleSheet.create({
  infoText: {
    fontSize: 14,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  inputHalf: {
    flex: 1,
  },
  removeButton: {
    backgroundColor: '#ef4444',
    padding: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  removeButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  actionButtons: {
    marginVertical: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addButton: {
    backgroundColor: '#10b981',
  },
  calculateButton: {
    backgroundColor: '#3b82f6',
  },
  clearButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  resultItem: {
    flex: 1,
    minWidth: '45%',
  },
});

export default OhmsLawParallel;