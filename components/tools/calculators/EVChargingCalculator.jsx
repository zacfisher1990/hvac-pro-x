import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Plus, Trash2, CheckCircle, Info, Settings } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  Button
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const EVChargingCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  
  // State for EVSE inputs
  const [evseList, setEvseList] = useState([
    { name: 'EVSE 1', ratingAmps: '', voltage: '240', count: '1' }
  ]);
  const [loadType, setLoadType] = useState('continuous');
  const [diversityFactor, setDiversityFactor] = useState('100');
  const [useDiversityTable] = useState(false);

  const addEVSE = () => {
    const nextNum = evseList.length + 1;
    setEvseList([...evseList, { 
      name: `EVSE ${nextNum}`, 
      ratingAmps: '', 
      voltage: '240', 
      count: '1' 
    }]);
  };

  const removeEVSE = (index) => {
    if (evseList.length > 1) {
      setEvseList(evseList.filter((_, i) => i !== index));
    }
  };

  const updateEVSE = (index, field, value) => {
    const newEvseList = [...evseList];
    newEvseList[index][field] = value;
    setEvseList(newEvseList);
  };

  // NEC 625.42 Diversity Table
  const getDiversityFromTable = (numberOfEVSE) => {
    if (numberOfEVSE === 1) return 100;
    if (numberOfEVSE === 2) return 100;
    if (numberOfEVSE === 3) return 90;
    if (numberOfEVSE === 4) return 80;
    if (numberOfEVSE === 5) return 70;
    if (numberOfEVSE === 6) return 60;
    if (numberOfEVSE >= 7 && numberOfEVSE <= 8) return 50;
    if (numberOfEVSE >= 9 && numberOfEVSE <= 11) return 45;
    if (numberOfEVSE >= 12 && numberOfEVSE <= 14) return 40;
    if (numberOfEVSE >= 15 && numberOfEVSE <= 19) return 35;
    if (numberOfEVSE >= 20) return 30;
    return 100;
  };

  const calculateEVCharging = () => {
    let totalLoad = 0;
    let totalEVSECount = 0;
    
    const evseDetails = evseList.map(evse => {
      const rating = parseFloat(evse.ratingAmps) || 0;
      const voltage = parseFloat(evse.voltage) || 240;
      const count = parseInt(evse.count) || 0;
      
      const loadFactor = loadType === 'continuous' ? 1.25 : 1.0;
      const loadPerUnit = rating * loadFactor;
      const totalUnitLoad = loadPerUnit * count;
      const powerPerUnit = (rating * voltage) / 1000;
      
      totalLoad += totalUnitLoad;
      totalEVSECount += count;
      
      return {
        name: evse.name,
        rating,
        voltage,
        count,
        loadFactor,
        loadPerUnit: loadPerUnit.toFixed(2),
        totalUnitLoad: totalUnitLoad.toFixed(2),
        powerPerUnit: powerPerUnit.toFixed(2)
      };
    });

    let diversityPercent = parseFloat(diversityFactor) || 100;
    if (useDiversityTable) {
      diversityPercent = getDiversityFromTable(totalEVSECount);
    }
    
    const calculatedLoad = totalLoad * (diversityPercent / 100);
    const feederLoad = calculatedLoad;
    
    const standardBreakers = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000, 1200];
    const minOCPD = standardBreakers.find(size => size >= feederLoad) || Math.ceil(feederLoad);
    const minConductorAmpacity = minOCPD;

    return {
      evseDetails: evseDetails.filter(e => e.count > 0),
      totalEVSECount,
      totalConnectedLoad: totalLoad.toFixed(2),
      diversityPercent,
      calculatedLoad: calculatedLoad.toFixed(2),
      feederLoad: feederLoad.toFixed(2),
      minOCPD,
      minConductorAmpacity: minConductorAmpacity.toFixed(0),
      loadType,
      hasLoad: totalLoad > 0
    };
  };

  // Expose exportPDF function to parent via ref (PDF export not implemented in RN yet)
  useImperativeHandle(ref, () => ({
    exportPDF: () => {
      console.log('PDF export not yet implemented in React Native version');
    }
  }));

  const results = calculateEVCharging();

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      {/* Load Configuration */}
      <Section 
        title="Load Configuration" 
        icon={Settings} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.configRow}>
          <View style={styles.configItem}>
            <InputGroup label="Load Type" isDarkMode={isDarkMode}>
              <Select 
                value={loadType} 
                onValueChange={setLoadType}
                isDarkMode={isDarkMode}
                options={[
                  { value: 'continuous', label: 'Continuous (125%)' },
                  { value: 'fastcharge', label: 'Fast Charge (100%)' }
                ]}
              />
            </InputGroup>
          </View>

          <View style={styles.configItem}>
            <InputGroup 
              label="Diversity Factor" 
              helpText="100% = no diversity"
              isDarkMode={isDarkMode}
            >
              <Input
                value={diversityFactor}
                onChangeText={setDiversityFactor}
                unit="%"
                isDarkMode={isDarkMode}
                keyboardType="numeric"
              />
            </InputGroup>
          </View>
        </View>

        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
          <Text style={[styles.infoText, { color: colors.subtext }]}>
            <Text style={[styles.boldText, { color: colors.text }]}>Continuous loads:</Text> Calculate at 125% per NEC 625.41 (charging for 3+ hours).{'\n'}
            <Text style={[styles.boldText, { color: colors.text }]}>Fast charging:</Text> Calculate at 100% (less than 3 hours).
          </Text>
        </InfoBox>
      </Section>

      {/* EVSE List */}
      <Section 
        title="EV Charging Equipment" 
        icon={Plus} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        {evseList.map((evse, index) => (
          <View 
            key={index}
            style={[
              styles.evseCard,
              { 
                backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb',
                borderColor: colors.border
              }
            ]}
          >
            <View style={styles.evseHeader}>
              <Input
                value={evse.name}
                onChangeText={(text) => updateEVSE(index, 'name', text)}
                isDarkMode={isDarkMode}
                style={[styles.evseNameInput, { color: colors.text }]}
              />
              {evseList.length > 1 && (
                <Pressable
                  onPress={() => removeEVSE(index)}
                  style={styles.removeButton}
                >
                  <Trash2 size={16} color="#ef4444" />
                </Pressable>
              )}
            </View>

            <View style={styles.evseInputs}>
              <View style={styles.evseInput}>
                <InputGroup label="Rating (A)" isDarkMode={isDarkMode}>
                  <Input
                    value={evse.ratingAmps}
                    onChangeText={(text) => updateEVSE(index, 'ratingAmps', text)}
                    placeholder="32"
                    isDarkMode={isDarkMode}
                    keyboardType="decimal-pad"
                  />
                </InputGroup>
              </View>

              <View style={styles.evseInput}>
                <InputGroup label="Voltage" isDarkMode={isDarkMode}>
                  <Select
                    value={evse.voltage}
                    onValueChange={(value) => updateEVSE(index, 'voltage', value)}
                    isDarkMode={isDarkMode}
                    options={[
                      { value: '120', label: '120V' },
                      { value: '208', label: '208V' },
                      { value: '240', label: '240V' },
                      { value: '480', label: '480V' }
                    ]}
                  />
                </InputGroup>
              </View>

              <View style={styles.evseInput}>
                <InputGroup label="Quantity" isDarkMode={isDarkMode}>
                  <Input
                    value={evse.count}
                    onChangeText={(text) => updateEVSE(index, 'count', text)}
                    isDarkMode={isDarkMode}
                    keyboardType="numeric"
                  />
                </InputGroup>
              </View>
            </View>
          </View>
        ))}

        <Pressable 
          onPress={addEVSE}
          style={styles.addButton}
        >
          <Plus size={16} color="#3b82f6" />
          <Text style={styles.addButtonText}>Add EVSE</Text>
        </Pressable>
      </Section>

      {/* Results */}
      {results && results.hasLoad && (
        <Section 
          title="Load Calculation Results" 
          icon={CheckCircle} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.resultsGrid}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Total Connected Load"
                value={results.totalConnectedLoad}
                unit="Amps"
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultItem}>
              <ResultCard
                label="Calculated Load"
                value={results.calculatedLoad}
                unit={`Amps (${results.diversityPercent}%)`}
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            
            <View style={styles.resultItem}>
              <ResultCard
                label="Total EVSE"
                value={results.totalEVSECount}
                unit="Units"
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          <View style={styles.resultsGrid}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Minimum OCPD"
                value={results.minOCPD}
                unit="Amps (Breaker/Fuse)"
                color="#10b981"
                isDarkMode={isDarkMode}
              />
            </View>

            <View style={styles.resultItem}>
              <ResultCard
                label="Min. Conductor Ampacity"
                value={results.minConductorAmpacity}
                unit="Amps (Before Derating)"
                color="#f59e0b"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          {/* EVSE Breakdown */}
          {results.evseDetails.length > 0 && (
            <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="EVSE Breakdown">
              {results.evseDetails.map((detail, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.breakdownItem,
                    index > 0 && { 
                      marginTop: 8,
                      paddingTop: 8,
                      borderTopWidth: 1,
                      borderTopColor: colors.border 
                    }
                  ]}
                >
                  <Text style={[styles.breakdownTitle, { color: colors.text }]}>
                    {detail.name} - {detail.rating}A @ {detail.voltage}V × {detail.count}
                  </Text>
                  <Text style={[styles.breakdownText, { color: colors.subtext }]}>
                    {detail.powerPerUnit} kW/unit • Load: {detail.loadPerUnit}A/unit • Total: {detail.totalUnitLoad}A
                  </Text>
                </View>
              ))}
            </InfoBox>
          )}

          <InfoBox type="success" icon={CheckCircle} isDarkMode={isDarkMode}>
            <View>
              <Text style={[styles.statusTitle, { color: colors.text }]}>
                Calculation Complete
              </Text>
              <Text style={[styles.statusText, { color: colors.subtext }]}>
                {loadType === 'continuous' 
                  ? 'Continuous load factor of 125% applied per NEC 625.41'
                  : 'Fast charging load calculated at 100%'
                }
              </Text>
              {results.diversityPercent < 100 && (
                <Text style={[styles.statusText, { color: colors.subtext }]}>
                  Diversity factor of {results.diversityPercent}% applied to total load
                </Text>
              )}
            </View>
          </InfoBox>
        </Section>
      )}

      {/* NEC Reference */}
      <Section 
        title="NEC Article 625 Reference" 
        icon={Info} 
        color="#8b5cf6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.necReference}>
          <View style={styles.necItem}>
            <Text style={[styles.necLabel, { color: colors.text }]}>625.41 Rating:</Text>
            <Text style={[styles.necText, { color: colors.subtext }]}>
              {' '}EV load computed at 125% of max load for continuous charging
            </Text>
          </View>
          <View style={styles.necItem}>
            <Text style={[styles.necLabel, { color: colors.text }]}>625.42 Feeder/Service:</Text>
            <Text style={[styles.necText, { color: colors.subtext }]}>
              {' '}Diversity factors permitted for multiple EVSE
            </Text>
          </View>
          <View style={styles.necItem}>
            <Text style={[styles.necLabel, { color: colors.text }]}>625.43 OCPD:</Text>
            <Text style={[styles.necText, { color: colors.subtext }]}>
              {' '}Overcurrent protection shall be sized for calculated loads
            </Text>
          </View>
        </View>
      </Section>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  configRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  configItem: {
    flex: 1
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20
  },
  boldText: {
    fontWeight: '600'
  },
  evseCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12
  },
  evseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  evseNameInput: {
    flex: 1,
    fontWeight: '600'
  },
  removeButton: {
    padding: 4,
    borderRadius: 4
  },
  evseInputs: {
    flexDirection: 'row',
    gap: 8
  },
  evseInput: {
    flex: 1
  },
  addButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#3b82f6',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  addButtonText: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600'
  },
  resultsGrid: {
    gap: 12,
    marginBottom: 12
  },
  resultItem: {
    width: '100%'
  },
  breakdownItem: {
    marginBottom: 4
  },
  breakdownTitle: {
    fontWeight: '600',
    marginBottom: 4,
    fontSize: 13
  },
  breakdownText: {
    fontSize: 12
  },
  statusTitle: {
    fontWeight: '600',
    marginBottom: 4
  },
  statusText: {
    fontSize: 13,
    marginTop: 4
  },
  necReference: {
    gap: 8
  },
  necItem: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  necLabel: {
    fontWeight: '600',
    fontSize: 13
  },
  necText: {
    fontSize: 13,
    lineHeight: 20
  }
});

export default EVChargingCalculator;