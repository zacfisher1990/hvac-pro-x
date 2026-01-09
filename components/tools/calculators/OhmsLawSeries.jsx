import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Info, Plus, Trash2, Calculator, GitBranch } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';
import { Section, InputGroup, Input, ResultCard, InfoBox } from './CalculatorLayout';

const OhmsLawSeries = ({ isDarkMode }) => {
  const colors = getColors(isDarkMode);
  const [seriesComponents, setSeriesComponents] = useState([
    { id: 1, R: '', V: '', I: '', P: '' }
  ]);
  const [seriesTotals, setSeriesTotals] = useState({ R: '', V: '', I: '', P: '' });

  const isTotalFieldDisabled = (totals, fieldName) => {
    const filledFields = Object.entries(totals)
      .filter(([key, val]) => key !== fieldName && val && val !== '')
      .map(([key]) => key);
    return filledFields.length >= 2;
  };

  const addSeriesComponent = () => {
    const newId = Math.max(...seriesComponents.map(c => c.id), 0) + 1;
    setSeriesComponents([...seriesComponents, { id: newId, R: '', V: '', I: '', P: '' }]);
  };

  const removeSeriesComponent = (id) => {
    if (seriesComponents.length > 1) {
      setSeriesComponents(seriesComponents.filter(c => c.id !== id));
    }
  };

  const updateSeriesComponent = (id, field, value) => {
    setSeriesComponents(seriesComponents.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const validateSeriesTotals = (components, totals) => {
    const conflicts = [];
    if (totals.I && totals.I !== '') {
      const totalI = parseFloat(totals.I);
      components.forEach((comp, idx) => {
        if (comp.I && comp.I !== '') {
          const compI = parseFloat(comp.I);
          if (Math.abs(compI - totalI) > 0.01) {
            conflicts.push(`Total current (${totalI}A) conflicts with Component ${idx + 1} current (${compI}A)`);
          }
        }
      });
    }
    return conflicts;
  };

  const calculateSeries = () => {
    const conflicts = validateSeriesTotals(seriesComponents, seriesTotals);
    if (conflicts.length > 0) {
      Alert.alert('Conflicts Detected', conflicts.join('\n'));
      return;
    }

    let components = [...seriesComponents];
    
    if (seriesTotals.I && seriesTotals.I !== '') {
      const totalI = parseFloat(seriesTotals.I);
      components = components.map(comp => {
        if (!comp.I || comp.I === '') {
          return { ...comp, I: totalI.toFixed(1) };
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
      
      let knownCurrent = null;
      for (let comp of components) {
        if (comp.I && !isNaN(parseFloat(comp.I))) {
          knownCurrent = parseFloat(comp.I);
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

    setSeriesComponents(components);

    const totalR = components.reduce((sum, c) => sum + (parseFloat(c.R) || 0), 0);
    const totalV = components.reduce((sum, c) => sum + (parseFloat(c.V) || 0), 0);
    const avgI = components.find(c => c.I && c.I !== '')?.I || '';
    const totalP = components.reduce((sum, c) => sum + (parseFloat(c.P) || 0), 0);

    setSeriesTotals({
      R: totalR > 0 ? totalR.toFixed(1) : seriesTotals.R,
      V: totalV > 0 ? totalV.toFixed(1) : seriesTotals.V,
      I: avgI || seriesTotals.I,
      P: totalP > 0 ? totalP.toFixed(1) : seriesTotals.P
    });
  };

  const clearSeries = () => {
    setSeriesComponents([{ id: 1, R: '', V: '', I: '', P: '' }]);
    setSeriesTotals({ R: '', V: '', I: '', P: '' });
  };

  const styles = getStyles(isDarkMode, colors);

  return (
    <ScrollView>
      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.infoText, { color: colors.subtext }]}>
          Series circuits: Current is the same through all components. Total resistance is the sum of all resistances.
        </Text>
      </InfoBox>

      <Section 
        title="Circuit Totals (Optional)" 
        icon={GitBranch} 
        color="#8b5cf6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputHalf}>
            <InputGroup label="Total Voltage" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={seriesTotals.V}
                onChangeText={(value) => setSeriesTotals({...seriesTotals, V: value})}
                placeholder="Auto"
                editable={!isTotalFieldDisabled(seriesTotals, 'V')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>

          <View style={styles.inputHalf}>
            <InputGroup label="Current (I)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={seriesTotals.I}
                onChangeText={(value) => setSeriesTotals({...seriesTotals, I: value})}
                placeholder="Same for all"
                editable={!isTotalFieldDisabled(seriesTotals, 'I')}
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
                value={seriesTotals.R}
                onChangeText={(value) => setSeriesTotals({...seriesTotals, R: value})}
                placeholder="Auto"
                editable={!isTotalFieldDisabled(seriesTotals, 'R')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>

          <View style={styles.inputHalf}>
            <InputGroup label="Total Power" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={seriesTotals.P}
                onChangeText={(value) => setSeriesTotals({...seriesTotals, P: value})}
                placeholder="Auto"
                editable={!isTotalFieldDisabled(seriesTotals, 'P')}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {/* Components */}
      {seriesComponents.map((comp, index) => (
        <Section 
          key={comp.id}
          title={`Component ${index + 1}`}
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
                  onChangeText={(value) => updateSeriesComponent(comp.id, 'V', value)}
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
                  onChangeText={(value) => updateSeriesComponent(comp.id, 'I', value)}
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
                  onChangeText={(value) => updateSeriesComponent(comp.id, 'R', value)}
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
                  onChangeText={(value) => updateSeriesComponent(comp.id, 'P', value)}
                  placeholder="Watts"
                  isDarkMode={isDarkMode}
                />
              </InputGroup>
            </View>
          </View>

          {seriesComponents.length > 1 && (
            <TouchableOpacity 
              onPress={() => removeSeriesComponent(comp.id)}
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
            onPress={addSeriesComponent}
            style={[styles.button, styles.addButton]}
            activeOpacity={0.7}
          >
            <Plus size={16} color="white" />
            <Text style={styles.buttonText}>Add</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={calculateSeries}
            style={[styles.button, styles.calculateButton]}
            activeOpacity={0.7}
          >
            <Calculator size={16} color="white" />
            <Text style={styles.buttonText}>Calculate</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={clearSeries}
            style={[styles.button, styles.clearButton]}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonText}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Results */}
      {(seriesTotals.V || seriesTotals.I || seriesTotals.R || seriesTotals.P) && (
        <Section 
          title="Total Results" 
          icon={GitBranch} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.resultGrid}>
            {seriesTotals.V && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Total Voltage"
                  value={seriesTotals.V}
                  unit="Volts"
                  color="#3b82f6"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {seriesTotals.I && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Circuit Current"
                  value={seriesTotals.I}
                  unit="Amps"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {seriesTotals.R && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Total Resistance"
                  value={seriesTotals.R}
                  unit="Ohms"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            {seriesTotals.P && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Total Power"
                  value={seriesTotals.P}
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

export default OhmsLawSeries;