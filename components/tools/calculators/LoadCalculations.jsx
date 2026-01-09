import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BarChart3, Info, Home, Building2, Zap } from 'lucide-react-native';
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
  { value: '120', label: '120V' },
  { value: '208', label: '208V' },
  { value: '240', label: '240V' },
  { value: '277', label: '277V' },
  { value: '480', label: '480V' }
];

const phaseOptions = [
  { value: 'single', label: 'Single Phase' },
  { value: 'three', label: 'Three Phase' }
];

const occupancyOptions = [
  { value: 'office', label: 'Office (3.5 VA/sf)' },
  { value: 'warehouse', label: 'Warehouse (0.25 VA/sf)' },
  { value: 'retail', label: 'Retail (3.0 VA/sf)' },
  { value: 'school', label: 'School (3.0 VA/sf)' },
  { value: 'restaurant', label: 'Restaurant (2.0 VA/sf)' },
  { value: 'hospital', label: 'Hospital (2.0 VA/sf)' }
];

const lightingVAPerSqFt = {
  'office': 3.5, 'warehouse': 0.25, 'retail': 3.0,
  'school': 3.0, 'restaurant': 2.0, 'hospital': 2.0
};

// Residential Load Calculator (NEC 220.82)
const ResidentialLoadCalculator = ({ data, setData, isDarkMode, colors }) => {
  const calculateResidentialLoad = () => {
    const sqft = parseFloat(data.squareFootage) || 0;
    const sac = parseFloat(data.smallApplianceCircuits) || 0;
    const laundry = parseFloat(data.laundryCircuits) || 0;
    const range = parseFloat(data.rangeKW) || 0;
    const dryer = parseFloat(data.dryerKW) || 0;
    const waterHeater = parseFloat(data.waterHeaterKW) || 0;
    const hvac = parseFloat(data.hvacKW) || 0;
    const volts = parseFloat(data.voltage);

    const generalLighting = sqft * 3;
    const smallApplianceLoad = sac * 1500;
    const laundryLoad = laundry * 1500;
    const subtotalVA = generalLighting + smallApplianceLoad + laundryLoad;

    // NEC 220.82 demand factors
    let demandLighting = subtotalVA <= 3000 ? subtotalVA : 3000 + ((subtotalVA - 3000) * 0.35);

    // Range demand per NEC Table 220.55
    const rangeDemand = range > 0 ? (range <= 12 ? 8000 : 8000 + ((range - 12) * 400)) : 0;
    const dryerDemand = dryer > 0 ? Math.max(dryer * 1000, 5000) : 0;
    const waterHeaterDemand = waterHeater * 1000;
    const hvacDemand = hvac * 1000;

    const totalDemandVA = demandLighting + rangeDemand + dryerDemand + waterHeaterDemand + hvacDemand;
    const totalAmperage = totalDemandVA / volts;

    let recommendedService = 100;
    if (totalAmperage > 200) recommendedService = 400;
    else if (totalAmperage > 150) recommendedService = 200;
    else if (totalAmperage > 100) recommendedService = 150;

    return { totalDemandVA, totalAmperage, recommendedService };
  };

  const results = calculateResidentialLoad();

  return (
    <View>
      <Section title="Basic Information" icon={Home} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Square Feet" isDarkMode={isDarkMode}>
              <Input
                value={data.squareFootage}
                onChangeText={(value) => setData(prev => ({...prev, squareFootage: value}))}
                placeholder="0"
                keyboardType="numeric"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Small Appliance" isDarkMode={isDarkMode}>
              <Input
                value={data.smallApplianceCircuits}
                onChangeText={(value) => setData(prev => ({...prev, smallApplianceCircuits: value}))}
                placeholder="2"
                keyboardType="numeric"
                unit="ckts"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Laundry" isDarkMode={isDarkMode}>
              <Input
                value={data.laundryCircuits}
                onChangeText={(value) => setData(prev => ({...prev, laundryCircuits: value}))}
                placeholder="1"
                keyboardType="numeric"
                unit="ckts"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      <Section title="Major Appliances" icon={Zap} color="#f59e0b" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Range" isDarkMode={isDarkMode}>
              <Input
                value={data.rangeKW}
                onChangeText={(value) => setData(prev => ({...prev, rangeKW: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Dryer" isDarkMode={isDarkMode}>
              <Input
                value={data.dryerKW}
                onChangeText={(value) => setData(prev => ({...prev, dryerKW: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Water Heater" isDarkMode={isDarkMode}>
              <Input
                value={data.waterHeaterKW}
                onChangeText={(value) => setData(prev => ({...prev, waterHeaterKW: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="HVAC" isDarkMode={isDarkMode}>
              <Input
                value={data.hvacKW}
                onChangeText={(value) => setData(prev => ({...prev, hvacKW: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {results.totalDemandVA > 0 && (
        <Section title="Results" icon={BarChart3} color="#10b981" isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Demand"
                value={(results.totalDemandVA / 1000).toFixed(1)}
                unit="kW"
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="Amperage"
                value={results.totalAmperage.toFixed(0)}
                unit="A"
                color="#10b981"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="Service"
                value={results.recommendedService}
                unit="A"
                color="#f59e0b"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>
        </Section>
      )}
    </View>
  );
};

// Commercial Load Calculator
const CommercialLoadCalculator = ({ data, setData, isDarkMode, colors }) => {
  const calculateCommercialLoad = () => {
    const sqft = parseFloat(data.squareFootage) || 0;
    const hvac = parseFloat(data.hvacLoad) || 0;
    const receptacles = parseFloat(data.receptacleLoad) || 0;
    const motors = parseFloat(data.motorLoads) || 0;
    const demand = parseFloat(data.demandFactor) / 100;
    const volts = parseFloat(data.voltage);

    const lightingKW = (sqft * lightingVAPerSqFt[data.occupancyType]) / 1000;
    const totalConnectedKW = lightingKW + hvac + receptacles + motors;
    const demandLoadKW = totalConnectedKW * demand;

    const amperage = data.phase === 'single' 
      ? (demandLoadKW * 1000) / volts 
      : (demandLoadKW * 1000) / (1.732 * volts);

    return { lightingKW, totalConnectedKW, demandLoadKW, amperage };
  };

  const results = calculateCommercialLoad();

  return (
    <View>
      <Section title="Building Information" icon={Building2} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Square Feet" isDarkMode={isDarkMode}>
              <Input
                value={data.squareFootage}
                onChangeText={(value) => setData(prev => ({...prev, squareFootage: value}))}
                placeholder="0"
                keyboardType="numeric"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItemLarge}>
            <InputGroup label="Occupancy Type" isDarkMode={isDarkMode}>
              <Select
                value={data.occupancyType}
                onValueChange={(value) => setData(prev => ({...prev, occupancyType: value}))}
                options={occupancyOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>

        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="Voltage" isDarkMode={isDarkMode}>
              <Select
                value={data.voltage}
                onValueChange={(value) => setData(prev => ({...prev, voltage: value}))}
                options={voltageOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Phase" isDarkMode={isDarkMode}>
              <Select
                value={data.phase}
                onValueChange={(value) => setData(prev => ({...prev, phase: value}))}
                options={phaseOptions}
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Demand Factor" isDarkMode={isDarkMode}>
              <Input
                value={data.demandFactor}
                onChangeText={(value) => setData(prev => ({...prev, demandFactor: value}))}
                placeholder="80"
                keyboardType="numeric"
                unit="%"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      <Section title="Additional Loads" icon={Zap} color="#f59e0b" isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="HVAC" isDarkMode={isDarkMode}>
              <Input
                value={data.hvacLoad}
                onChangeText={(value) => setData(prev => ({...prev, hvacLoad: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Receptacles" isDarkMode={isDarkMode}>
              <Input
                value={data.receptacleLoad}
                onChangeText={(value) => setData(prev => ({...prev, receptacleLoad: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="Motors" isDarkMode={isDarkMode}>
              <Input
                value={data.motorLoads}
                onChangeText={(value) => setData(prev => ({...prev, motorLoads: value}))}
                placeholder="0"
                keyboardType="decimal-pad"
                unit="kW"
                isDarkMode={isDarkMode}
              />
            </InputGroup>
          </View>
        </View>
      </Section>

      {results.totalConnectedKW > 0 && (
        <Section title="Results" icon={BarChart3} color="#10b981" isDarkMode={isDarkMode}>
          <View style={styles.resultsRow}>
            <View style={styles.resultItem}>
              <ResultCard
                label="Connected"
                value={results.totalConnectedKW.toFixed(1)}
                unit="kW"
                variant="subtle"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="Demand"
                value={results.demandLoadKW.toFixed(1)}
                unit="kW"
                color="#3b82f6"
                isDarkMode={isDarkMode}
              />
            </View>
            <View style={styles.resultItem}>
              <ResultCard
                label="Amperage"
                value={results.amperage.toFixed(0)}
                unit="A"
                color="#10b981"
                isDarkMode={isDarkMode}
              />
            </View>
          </View>
          <View style={[styles.configSummary, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
            <Text style={[styles.configText, { color: colors.text }]}>
              Lighting: {results.lightingKW.toFixed(1)} kW ({data.squareFootage} sf × {lightingVAPerSqFt[data.occupancyType]} VA/sf)
            </Text>
          </View>
        </Section>
      )}
    </View>
  );
};

// Main Component
const LoadCalculations = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('residential');

  const [residentialData, setResidentialData] = useState({
    squareFootage: '',
    smallApplianceCircuits: '2',
    laundryCircuits: '1',
    rangeKW: '',
    dryerKW: '',
    waterHeaterKW: '',
    hvacKW: '',
    voltage: '240'
  });

  const [commercialData, setCommercialData] = useState({
    squareFootage: '',
    occupancyType: 'office',
    phase: 'three',
    voltage: '480',
    demandFactor: '80',
    hvacLoad: '',
    receptacleLoad: '',
    motorLoads: ''
  });

  const tabs = [
    { id: 'residential', label: 'Residential' },
    { id: 'commercial', label: 'Commercial' }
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
        {activeTab === 'residential' ? (
          <ResidentialLoadCalculator data={residentialData} setData={setResidentialData} isDarkMode={isDarkMode} colors={colors} />
        ) : (
          <CommercialLoadCalculator data={commercialData} setData={setCommercialData} isDarkMode={isDarkMode} colors={colors} />
        )}
      </View>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.necText, { color: colors.subtext }]}>
          NEC 220.82 Residential • NEC 220.12 Commercial Lighting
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
  inputItemLarge: {
    flex: 1.5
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

export default LoadCalculations;