import { AlertTriangle, Cable, Circle, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { conduitSizeLabels, conduitTypes, getAvailableSizes, getConduitInfo } from '../../../data/conduitData';
import { getAvailableWireSizes, getWireArea, wireTypes } from '../../../data/wireData';
import { getColors } from '../../../constants/theme';
import CalculatorLayout, {
    InfoBox,
    Input,
    InputGroup,
    ResultCard,
    Section,
    Select
} from './CalculatorLayout';

const ConduitFillCalculator = ({ isDarkMode = false }) => {
  const colors = getColors(isDarkMode);

  const [conduitMaterial, setConduitMaterial] = useState('emt');
  const [conduitSize, setConduitSize] = useState('0.5');
  const [conductors, setConductors] = useState([
    { wireType: 'thwn', size: '12', count: '' }
  ]);

  const availableSizes = getAvailableSizes(conduitMaterial);

  const handleConduitTypeChange = (newType) => {
    setConduitMaterial(newType);
    const newAvailableSizes = getAvailableSizes(newType);
    if (!newAvailableSizes.includes(conduitSize)) {
      setConduitSize(newAvailableSizes[0] || '0.5');
    }
  };

  const addConductor = () => {
    setConductors([...conductors, { wireType: 'thwn', size: '12', count: '' }]);
  };

  const removeConductor = (index) => {
    if (conductors.length > 1) {
      setConductors(conductors.filter((_, i) => i !== index));
    }
  };

  const updateConductor = (index, field, value) => {
    const newConductors = [...conductors];
    newConductors[index][field] = value;
    setConductors(newConductors);
  };

  const calculateFill = () => {
    const conduitInfo = getConduitInfo(conduitMaterial, conduitSize);
    if (!conduitInfo) return null;
    
    const conduitArea = conduitInfo.area;
    let totalWireArea = 0;
    let totalWireCount = 0;
    
    conductors.forEach(conductor => {
      const count = parseInt(conductor.count) || 0;
      const wireArea = getWireArea(conductor.wireType, conductor.size);
      totalWireArea += wireArea * count;
      totalWireCount += count;
    });
    
    const fillPercentage = (totalWireArea / conduitArea * 100).toFixed(1);
    
    let maxFill = 40;
    if (totalWireCount === 1) maxFill = 53;
    else if (totalWireCount === 2) maxFill = 31;
    
    return {
      conduitArea: conduitArea.toFixed(3),
      totalWireArea: totalWireArea.toFixed(3),
      fillPercentage: parseFloat(fillPercentage),
      maxFill,
      totalWireCount,
      isOverfilled: parseFloat(fillPercentage) > maxFill
    };
  };

  const results = calculateFill();

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Conduit Selection */}
      <Section 
        title="Conduit Selection" 
        icon={Circle} 
        color="#dc2626" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Type" isDarkMode={isDarkMode}>
              <Select
                value={conduitMaterial}
                onValueChange={handleConduitTypeChange}
                isDarkMode={isDarkMode}
                options={conduitTypes.map(type => ({
                  value: type.value,
                  label: type.label
                }))}
              />
            </InputGroup>
          </View>

          <View style={styles.inputItem}>
            <InputGroup label="Size" isDarkMode={isDarkMode}>
              <Select
                value={conduitSize}
                onValueChange={setConduitSize}
                isDarkMode={isDarkMode}
                options={availableSizes.map(size => ({
                  value: size,
                  label: conduitSizeLabels[size] || size
                }))}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {/* Conductors */}
      <Section 
        title="Conductors" 
        icon={Cable} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        {conductors.map((conductor, index) => (
          <View 
            key={index}
            style={[
              styles.conductorCard,
              { 
                backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb',
                borderColor: colors.border
              }
            ]}
          >
            <View style={styles.conductorHeader}>
              <Text style={[styles.conductorLabel, { color: colors.text }]}>
                Conductor {index + 1}
              </Text>
              {conductors.length > 1 && (
                <Pressable
                  onPress={() => removeConductor(index)}
                  style={styles.removeButton}
                >
                  <Trash2 size={14} color="#ef4444" />
                </Pressable>
              )}
            </View>

            <View style={styles.conductorInputs}>
              <View style={styles.conductorInput}>
                <InputGroup label="Type" isDarkMode={isDarkMode}>
                  <Select
                    value={conductor.wireType}
                    onValueChange={(value) => updateConductor(index, 'wireType', value)}
                    isDarkMode={isDarkMode}
                    options={wireTypes.map(type => ({
                      value: type.value,
                      label: type.label
                    }))}
                  />
                </InputGroup>
              </View>

              <View style={styles.conductorInput}>
                <InputGroup label="Size" isDarkMode={isDarkMode}>
                  <Select
                    value={conductor.size}
                    onValueChange={(value) => updateConductor(index, 'size', value)}
                    isDarkMode={isDarkMode}
                    options={getAvailableWireSizes(conductor.wireType).map(size => {
                      const isKcmil = !size.includes('/') && parseInt(size) >= 250;
                      const unit = isKcmil ? 'kcmil' : 'AWG';
                      return {
                        value: size,
                        label: `${size} ${unit}`
                      };
                    })}
                  />
                </InputGroup>
              </View>

              <View style={styles.conductorInputSmall}>
                <InputGroup label="Qty" isDarkMode={isDarkMode}>
                  <Input
                    value={conductor.count}
                    onChangeText={(text) => updateConductor(index, 'count', text)}
                    placeholder="0"
                    isDarkMode={isDarkMode}
                    keyboardType="numeric"
                  />
                </InputGroup>
              </View>
            </View>
          </View>
        ))}
        
        <Pressable 
          onPress={addConductor}
          style={styles.addButton}
        >
          <Plus size={14} color="#3b82f6" />
          <Text style={styles.addButtonText}>Add Conductor</Text>
        </Pressable>
      </Section>

      {/* Results */}
      {results && results.totalWireCount > 0 && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultSmall}>
              <ResultCard
                label="Conduit"
                value={results.conduitArea}
                unit="sq.in."
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultSmall}>
              <ResultCard
                label="Wire"
                value={results.totalWireArea}
                unit="sq.in."
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultSmall}>
              <ResultCard
                label="Fill"
                value={`${results.fillPercentage}%`}
                unit={`Max ${results.maxFill}%`}
                color={results.isOverfilled ? '#ef4444' : '#10b981'}
                variant="prominent"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          {results.isOverfilled && (
            <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
              <Text style={[styles.statusTitle, { color: colors.text }]}>
                OVERFILLED - Violates NEC Chapter 9
              </Text>
            </InfoBox>
          )}
        </Section>
      )}

      {/* NEC Reference */}
      <InfoBox type="info" isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC Ch.9 Table 1: 1 wire = 53% • 2 wires = 31% • 3+ wires = 40%
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: 6
  },
  inputItem: {
    flex: 1
  },
  conductorCard: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    marginBottom: 8
  },
  conductorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  conductorLabel: {
    fontSize: 12,
    fontWeight: '600'
  },
  removeButton: {
    padding: 2
  },
  conductorInputs: {
    flexDirection: 'row',
    gap: 6
  },
  conductorInput: {
    flex: 1
  },
  conductorInputSmall: {
    flex: 0.6
  },
  addButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#3b82f6',
    borderRadius: 6,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  addButtonText: {
    color: '#3b82f6',
    fontSize: 13,
    fontWeight: '600'
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 6
  },
  resultSmall: {
    flex: 1
  },
  statusTitle: {
    fontWeight: '600',
    fontSize: 13
  },
  necText: {
    fontSize: 12
  }
});

export default ConduitFillCalculator;