import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Box, Cable, Info, CheckCircle, AlertTriangle, Plus, Trash2 } from 'lucide-react-native';
import { 
  boxCapacities, 
  wireVolumeAllowances, 
  availableWireSizes,
  getBoxCapacity,
  getWireVolumeAllowance
} from '../../../data/boxFillData';
import { getColors } from '../../../constants/theme';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox 
} from './CalculatorLayout';

const BoxFillCalculator = ({ isDarkMode = false }) => {
  const colors = getColors(isDarkMode);

  const [boxType, setBoxType] = useState('4x1.5-square');
  const [customBoxCapacity, setCustomBoxCapacity] = useState('');
  const [isCustomBox, setIsCustomBox] = useState(false);
  const [conductors, setConductors] = useState([
    { size: '12', count: '' }
  ]);
  const [devices, setDevices] = useState({
    outlets: '',
    switches: '',
    clamps: '',
    groundWires: false
  });

  const addConductor = () => {
    setConductors([...conductors, { size: '12', count: '' }]);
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

  const handleBoxTypeChange = (value) => {
    if (value === 'custom') {
      setIsCustomBox(true);
      setBoxType('custom');
    } else {
      setIsCustomBox(false);
      setBoxType(value);
      setCustomBoxCapacity('');
    }
  };

  const calculateFill = () => {
    let totalFill = 0;
    
    const conductorDetails = conductors.map(conductor => {
      const count = parseInt(conductor.count) || 0;
      const wireAllowance = getWireVolumeAllowance(conductor.size);
      const subtotal = wireAllowance * count;
      
      totalFill += subtotal;
      
      return {
        size: conductor.size,
        count: count,
        allowanceEach: wireAllowance,
        subtotal: subtotal
      };
    });
    
    // Find largest wire size (smallest AWG number) that has a count > 0
    const largestWireSize = conductors.reduce((largest, conductor) => {
      const count = parseInt(conductor.count) || 0;
      if (count > 0) {
        const currentSize = parseInt(conductor.size.replace('/', '')) || 0;
        const largestSize = parseInt(largest.replace('/', '')) || 0;
        return currentSize < largestSize ? conductor.size : largest;
      }
      return largest;
    }, '14');
    
    const deviceWireAllowance = getWireVolumeAllowance(largestWireSize);
    const outlets = parseInt(devices.outlets) || 0;
    const switches = parseInt(devices.switches) || 0;
    const deviceFill = (outlets + switches) * 2 * deviceWireAllowance;
    totalFill += deviceFill;
    
    const clamps = parseInt(devices.clamps) || 0;
    const clampFill = clamps > 0 ? deviceWireAllowance : 0;
    totalFill += clampFill;
    
    const groundFill = devices.groundWires ? deviceWireAllowance : 0;
    totalFill += groundFill;
    
    return {
      conductorDetails,
      deviceFill,
      clampFill,
      groundFill,
      totalFill,
      largestWireSize,
      deviceWireAllowance
    };
  };

  const results = calculateFill();
  const boxCapacity = isCustomBox 
    ? (parseFloat(customBoxCapacity) || 0) 
    : getBoxCapacity(boxType);
  const fillPercentage = boxCapacity > 0 ? ((results.totalFill / boxCapacity) * 100).toFixed(1) : 0;
  const isOverfilled = results.totalFill > boxCapacity;

  // Prepare select options
  const boxOptions = [
    { value: 'custom', label: 'Custom Box (Enter cu.in. below)' },
    ...Object.entries(boxCapacities)
      .filter(([key, box]) => box.type === 'device' && key.startsWith('3x2'))
      .map(([key, box]) => ({
        value: key,
        label: `${box.name} - ${box.capacity} cu.in.`
      })),
    ...Object.entries(boxCapacities)
      .filter(([key, box]) => box.type === 'device' && key.startsWith('4x2'))
      .map(([key, box]) => ({
        value: key,
        label: `${box.name} - ${box.capacity} cu.in.`
      })),
    ...Object.entries(boxCapacities)
      .filter(([key, box]) => box.type === 'square')
      .map(([key, box]) => ({
        value: key,
        label: `${box.name} - ${box.capacity} cu.in.`
      })),
    ...Object.entries(boxCapacities)
      .filter(([key, box]) => box.type === 'round-octagon')
      .map(([key, box]) => ({
        value: key,
        label: `${box.name} - ${box.capacity} cu.in.`
      })),
    ...Object.entries(boxCapacities)
      .filter(([key, box]) => box.type === 'masonry')
      .map(([key, box]) => ({
        value: key,
        label: `${box.name} - ${box.capacity} cu.in.`
      })),
    ...Object.entries(boxCapacities)
      .filter(([key, box]) => box.type === 'fs-fd')
      .map(([key, box]) => ({
        value: key,
        label: `${box.name} - ${box.capacity} cu.in.`
      }))
  ];

  const wireSizeOptions = availableWireSizes.map(size => ({
    value: size,
    label: `${size} AWG`
  }));

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Box Selection */}
      <Section 
        title="Box Selection" 
        icon={Box} 
        color="#dc2626" 
        isDarkMode={isDarkMode}
      >
        <InputGroup label="Box Type" isDarkMode={isDarkMode}>
          <Select 
            value={boxType} 
            onValueChange={handleBoxTypeChange}
            isDarkMode={isDarkMode}
            options={boxOptions}
          />
        </InputGroup>

        {isCustomBox && (
          <InputGroup label="Custom Box Capacity" isDarkMode={isDarkMode}>
            <Input
              value={customBoxCapacity}
              onChangeText={setCustomBoxCapacity}
              placeholder="Enter capacity"
              isDarkMode={isDarkMode}
              unit="cu.in."
              keyboardType="decimal-pad"
            />
          </InputGroup>
        )}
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
                <InputGroup label="Wire Size" isDarkMode={isDarkMode}>
                  <Select
                    value={conductor.size}
                    onValueChange={(value) => updateConductor(index, 'size', value)}
                    isDarkMode={isDarkMode}
                    options={wireSizeOptions}
                  />
                </InputGroup>
              </View>

              <View style={styles.conductorInput}>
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

      {/* Devices & Other */}
      <Section 
        title="Devices & Other" 
        icon={Info} 
        color="#f59e0b" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.deviceRow}>
          <View style={styles.deviceInput}>
            <InputGroup label="Outlets" isDarkMode={isDarkMode}>
              <Input
                value={devices.outlets}
                onChangeText={(text) => setDevices({...devices, outlets: text})}
                placeholder="0"
                isDarkMode={isDarkMode}
                keyboardType="numeric"
              />
            </InputGroup>
          </View>
          <View style={styles.deviceInput}>
            <InputGroup label="Switches" isDarkMode={isDarkMode}>
              <Input
                value={devices.switches}
                onChangeText={(text) => setDevices({...devices, switches: text})}
                placeholder="0"
                isDarkMode={isDarkMode}
                keyboardType="numeric"
              />
            </InputGroup>
          </View>
          <View style={styles.deviceInput}>
            <InputGroup label="Clamps" isDarkMode={isDarkMode}>
              <Input
                value={devices.clamps}
                onChangeText={(text) => setDevices({...devices, clamps: text})}
                placeholder="0"
                isDarkMode={isDarkMode}
                keyboardType="numeric"
              />
            </InputGroup>
          </View>
        </View>

        <Pressable 
          onPress={() => setDevices({...devices, groundWires: !devices.groundWires})}
          style={styles.checkboxContainer}
        >
          <View style={[styles.checkbox, devices.groundWires && styles.checkboxChecked]}>
            {devices.groundWires && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <View style={styles.checkboxTextContainer}>
            <Text style={[styles.checkboxLabel, { color: colors.text }]}>
              Ground Wires Present
            </Text>
            <Text style={[styles.checkboxHelp, { color: colors.subtext }]}>
              All grounds count as 1 conductor volume
            </Text>
          </View>
        </Pressable>
      </Section>

      {/* Results */}
      {boxCapacity > 0 && (
        <Section isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultSmall}>
              <ResultCard
                label="Capacity"
                value={boxCapacity}
                unit="cu.in."
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultSmall}>
              <ResultCard
                label="Fill"
                value={results.totalFill.toFixed(1)}
                unit="cu.in."
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultSmall}>
              <ResultCard
                label="Percentage"
                value={`${fillPercentage}%`}
                unit={isOverfilled ? 'OVER' : 'OK'}
                color={isOverfilled ? '#ef4444' : '#10b981'}
                variant="prominent"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          {/* Status Message */}
          {isOverfilled && (
            <InfoBox type="warning" icon={AlertTriangle} isDarkMode={isDarkMode}>
              <Text style={[styles.statusTitle, { color: colors.text }]}>
                BOX OVERFILLED - Violates NEC 314.16
              </Text>
            </InfoBox>
          )}
        </Section>
      )}

      {/* NEC Reference */}
      <InfoBox type="info" isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 314.16: Conductor = table volume • Device = 2× • Grounds = 1× • Clamps = 1×
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
};

const styles = StyleSheet.create({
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
  deviceRow: {
    flexDirection: 'row',
    gap: 6
  },
  deviceInput: {
    flex: 1
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
    marginTop: 4
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderRadius: 4,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxChecked: {
    backgroundColor: '#3b82f6'
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  checkboxTextContainer: {
    flex: 1
  },
  checkboxLabel: {
    fontSize: 13,
    fontWeight: '600'
  },
  checkboxHelp: {
    fontSize: 11,
    marginTop: 1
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

export default BoxFillCalculator;