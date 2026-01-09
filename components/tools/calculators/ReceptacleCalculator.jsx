import React, { useState, forwardRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Home, CheckCircle, Zap, Coffee, Droplet, Check, Info } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup
} from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const GeneralReceptaclesCalculator = ({ generalData, setGeneralData, colors, isDarkMode }) => {
  const calculateReceptacles = () => {
    if (!generalData.roomLength || !generalData.roomWidth) return null;
    
    const length = parseFloat(generalData.roomLength);
    const width = parseFloat(generalData.roomWidth);
    const perimeter = (length + width) * 2;
    
    const wallReceptacles = Math.max(2, Math.ceil(perimeter / 12));
    
    let counterReceptacles = 0;
    if (generalData.hasCounters) {
      const counterLength = parseFloat(generalData.counterLength) || 0;
      counterReceptacles = Math.max(2, Math.ceil(counterLength / 2));
    }
    
    const totalReceptacles = wallReceptacles + counterReceptacles;
    const circuits15A = Math.ceil(totalReceptacles / 8);
    const circuits20A = Math.ceil(totalReceptacles / 10);
    
    return {
      perimeter: perimeter.toFixed(1),
      wallReceptacles,
      counterReceptacles,
      totalReceptacles,
      circuits15A,
      circuits20A
    };
  };

  const results = calculateReceptacles();

  return (
    <View>
      <Section 
        title="Room Dimensions" 
        icon={Home} 
        color="#3b82f6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Length (ft)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={generalData.roomLength}
                onChangeText={(text) => setGeneralData(prev => ({...prev, roomLength: text}))}
                placeholder="0"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Width (ft)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={generalData.roomWidth}
                onChangeText={(text) => setGeneralData(prev => ({...prev, roomWidth: text}))}
                placeholder="0"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>

        <Pressable
          style={styles.checkboxRow}
          onPress={() => setGeneralData(prev => ({...prev, hasCounters: !prev.hasCounters}))}
        >
          <View style={[
            styles.checkbox,
            generalData.hasCounters && styles.checkboxChecked,
            { borderColor: colors.border }
          ]}>
            {generalData.hasCounters && <Check size={14} color="#fff" />}
          </View>
          <Text style={[styles.checkboxLabel, { color: colors.text }]}>
            Has countertops/islands
          </Text>
        </Pressable>

        {generalData.hasCounters && (
          <InputGroup label="Counter Length (ft)" isDarkMode={isDarkMode}>
            <Input
              keyboardType="numeric"
              value={generalData.counterLength}
              onChangeText={(text) => setGeneralData(prev => ({...prev, counterLength: text}))}
              placeholder="0"
              isDarkMode={isDarkMode}
            />
          </InputGroup>
        )}
      </Section>

      {results && (
        <Section 
          title="Required Receptacles" 
          icon={CheckCircle} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Wall"
                value={results.wallReceptacles}
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            {results.counterReceptacles > 0 && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Counter"
                  value={results.counterReceptacles}
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            <View style={styles.resultItem}>
              <ResultCard
                label="Total"
                value={results.totalReceptacles}
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="15A Circuits"
                value={results.circuits15A}
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="20A Circuits"
                value={results.circuits20A}
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>
        </Section>
      )}

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 210.52: Receptacle within 6ft of door, then every 12ft. No point more than 6ft from outlet.
        </Text>
      </InfoBox>
    </View>
  );
};

const KitchenReceptaclesCalculator = ({ kitchenData, setKitchenData, colors, isDarkMode }) => {
  const calculateKitchen = () => {
    if (!kitchenData.counterLength) return null;
    
    const counterLength = parseFloat(kitchenData.counterLength);
    const islandLength = parseFloat(kitchenData.islandLength) || 0;
    
    const counterReceptacles = Math.max(2, Math.ceil(counterLength / 2));
    const islandReceptacles = islandLength >= 2 ? Math.max(1, Math.ceil(islandLength / 4)) : 0;
    const smallApplianceCircuits = 2;
    const gfciRequired = counterReceptacles + islandReceptacles;
    
    let dedicatedCircuits = 0;
    if (kitchenData.dishwasher) dedicatedCircuits++;
    if (kitchenData.disposer) dedicatedCircuits++;
    if (kitchenData.microwave) dedicatedCircuits++;
    if (kitchenData.range) dedicatedCircuits++;
    
    return {
      counterReceptacles,
      islandReceptacles,
      totalReceptacles: counterReceptacles + islandReceptacles,
      smallApplianceCircuits,
      gfciRequired,
      dedicatedCircuits
    };
  };

  const results = calculateKitchen();

  const appliances = [
    { key: 'dishwasher', label: 'Dishwasher' },
    { key: 'disposer', label: 'Disposer' },
    { key: 'microwave', label: 'Microwave' },
    { key: 'range', label: 'Range (240V)' }
  ];

  return (
    <View>
      <Section 
        title="Kitchen Dimensions" 
        icon={Coffee} 
        color="#f59e0b" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Counter (ft)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={kitchenData.counterLength}
                onChangeText={(text) => setKitchenData(prev => ({...prev, counterLength: text}))}
                placeholder="0"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Island (ft)" isDarkMode={isDarkMode}>
              <Input
                keyboardType="numeric"
                value={kitchenData.islandLength}
                onChangeText={(text) => setKitchenData(prev => ({...prev, islandLength: text}))}
                placeholder="0"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      <Section 
        title="Dedicated Appliances" 
        icon={Zap} 
        color="#8b5cf6" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.applianceGrid}>
          {appliances.map((appliance) => (
            <Pressable
              key={appliance.key}
              style={styles.checkboxRow}
              onPress={() => setKitchenData(prev => ({...prev, [appliance.key]: !prev[appliance.key]}))}
            >
              <View style={[
                styles.checkbox,
                kitchenData[appliance.key] && styles.checkboxChecked,
                { borderColor: colors.border }
              ]}>
                {kitchenData[appliance.key] && <Check size={14} color="#fff" />}
              </View>
              <Text style={[styles.checkboxLabel, { color: colors.text }]}>
                {appliance.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Section>

      {results && (
        <Section 
          title="Required Receptacles" 
          icon={CheckCircle} 
          color="#10b981" 
          isDarkMode={isDarkMode}
        >
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Counter"
                value={results.counterReceptacles}
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            {results.islandReceptacles > 0 && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Island"
                  value={results.islandReceptacles}
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
            <View style={styles.resultItem}>
              <ResultCard
                label="GFCI"
                value={results.gfciRequired}
                color="#ef4444"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>

          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Small Appl."
                value={results.smallApplianceCircuits}
                unit="20A"
                color="#f59e0b"
                isDarkMode={isDarkMode}
              />
            </View>
            {results.dedicatedCircuits > 0 && (
              <View style={styles.resultItem}>
                <ResultCard
                  label="Dedicated"
                  value={results.dedicatedCircuits}
                  unit="circuits"
                  variant="subtle"
                  isDarkMode={isDarkMode}
                />
              </View>
            )}
          </View>
        </Section>
      )}

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 210.52(C): Min 2 small appliance circuits (20A). Counter receptacles every 24".
        </Text>
      </InfoBox>
    </View>
  );
};

const BathroomReceptaclesCalculator = ({ bathroomData, setBathroomData, colors, isDarkMode }) => {
  const calculateBathroom = () => {
    const numBasins = parseInt(bathroomData.numBasins) || 1;
    const hasTub = bathroomData.hasTub;
    
    let receptacles = Math.max(1, numBasins);
    if (hasTub) {
      receptacles = Math.max(receptacles, 2);
    }
    
    const dedicatedCircuits = bathroomData.sharedCircuit ? 1 : (numBasins >= 2 ? 2 : 1);
    const gfciRequired = receptacles;
    
    return {
      receptacles,
      dedicatedCircuits,
      gfciRequired
    };
  };

  const results = calculateBathroom();

  return (
    <View>
      <Section 
        title="Bathroom Configuration" 
        icon={Droplet} 
        color="#06b6d4" 
        isDarkMode={isDarkMode}
      >
        <InputGroup label="Number of Basins" isDarkMode={isDarkMode}>
          <Select
            value={bathroomData.numBasins}
            onValueChange={(value) => setBathroomData(prev => ({...prev, numBasins: value}))}
            isDarkMode={isDarkMode}
            options={[
              { value: '1', label: '1 Basin (Single Vanity)' },
              { value: '2', label: '2 Basins (Double Vanity)' },
              { value: '3', label: '3+ Basins (Commercial)' }
            ]}
          />
        </InputGroup>

        <View style={styles.checkboxGroup}>
          <Pressable
            style={styles.checkboxRow}
            onPress={() => setBathroomData(prev => ({...prev, hasTub: !prev.hasTub}))}
          >
            <View style={[
              styles.checkbox,
              bathroomData.hasTub && styles.checkboxChecked,
              { borderColor: colors.border }
            ]}>
              {bathroomData.hasTub && <Check size={14} color="#fff" />}
            </View>
            <Text style={[styles.checkboxLabel, { color: colors.text }]}>
              Has Tub/Shower
            </Text>
          </Pressable>

          <Pressable
            style={styles.checkboxRow}
            onPress={() => setBathroomData(prev => ({...prev, sharedCircuit: !prev.sharedCircuit}))}
          >
            <View style={[
              styles.checkbox,
              bathroomData.sharedCircuit && styles.checkboxChecked,
              { borderColor: colors.border }
            ]}>
              {bathroomData.sharedCircuit && <Check size={14} color="#fff" />}
            </View>
            <Text style={[styles.checkboxLabel, { color: colors.text }]}>
              Share circuit with other bathrooms
            </Text>
          </Pressable>
        </View>
      </Section>

      <Section 
        title="Required Receptacles & Circuits" 
        icon={CheckCircle} 
        color="#10b981" 
        isDarkMode={isDarkMode}
      >
        <View style={styles.resultsRow}>
          <View style={styles.resultItem}>
            <ResultCard
              label="Receptacles"
              value={results.receptacles}
              color="#3b82f6"
              isDarkMode={isDarkMode}
            />
          </View>
          <View style={styles.resultItem}>
            <ResultCard
              label="Circuits"
              value={results.dedicatedCircuits}
              unit="20A"
              color="#f59e0b"
              isDarkMode={isDarkMode}
            />
          </View>
          <View style={styles.resultItem}>
            <ResultCard
              label="GFCI"
              value={results.gfciRequired}
              color="#ef4444"
              isDarkMode={isDarkMode}
            />
          </View>
        </View>
      </Section>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 210.52(D): Min 1 receptacle within 3ft of each basin. All require GFCI.
        </Text>
      </InfoBox>
    </View>
  );
};

const ReceptacleCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('general');
  
  const [generalData, setGeneralData] = useState({
    roomLength: '',
    roomWidth: '',
    hasCounters: false,
    counterLength: ''
  });

  const [kitchenData, setKitchenData] = useState({
    counterLength: '',
    islandLength: '0',
    dishwasher: false,
    disposer: false,
    microwave: false,
    range: false
  });

  const [bathroomData, setBathroomData] = useState({
    numBasins: '1',
    hasTub: false,
    sharedCircuit: false
  });

  const tabs = [
    { id: 'general', label: 'General Room' },
    { id: 'kitchen', label: 'Kitchen' },
    { id: 'bathroom', label: 'Bathroom' }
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
        {activeTab === 'general' && (
          <GeneralReceptaclesCalculator 
            generalData={generalData} 
            setGeneralData={setGeneralData} 
            colors={colors}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'kitchen' && (
          <KitchenReceptaclesCalculator 
            kitchenData={kitchenData} 
            setKitchenData={setKitchenData} 
            colors={colors}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'bathroom' && (
          <BathroomReceptaclesCalculator 
            bathroomData={bathroomData} 
            setBathroomData={setBathroomData} 
            colors={colors}
            isDarkMode={isDarkMode}
          />
        )}
      </View>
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
  checkboxGroup: {
    marginTop: 6
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxChecked: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6'
  },
  checkboxLabel: {
    fontSize: 13,
    fontWeight: '500'
  },
  applianceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  resultsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6
  },
  resultItem: {
    flex: 1
  },
  necText: {
    fontSize: 12
  }
});

export default ReceptacleCalculator;