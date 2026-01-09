import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Home, Zap, Briefcase, List, Activity, Info } from 'lucide-react-native';
import CalculatorLayout, { 
  Section, 
  InputGroup, 
  Input, 
  Select, 
  ResultCard, 
  InfoBox,
  TabGroup
} from './CalculatorLayout';
import { getTheme, getColors } from '../../../constants/theme';

// Compact load row - tighter spacing
const LoadRow = ({ label, value, isBold, hasBorder, theme }) => (
  <View style={[
    styles.loadRow,
    hasBorder && [styles.loadRowBorder, { borderColor: theme.border }]
  ]}>
    <Text 
      style={[
        styles.loadLabel, 
        isBold && styles.boldText,
        { color: theme.text }
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
    <Text 
      style={[
        styles.loadValue, 
        isBold && styles.boldText,
        { color: theme.text }
      ]}
      numberOfLines={1}
    >
      {value}
    </Text>
  </View>
);

// Compact inline input group - no bottom margin
const CompactInputGroup = ({ label, isDarkMode, children }) => {
  const colors = getColors(isDarkMode);
  return (
    <View style={styles.compactInputGroup}>
      {label && (
        <Text style={[styles.compactLabel, { color: colors.text }]}>{label}</Text>
      )}
      {children}
    </View>
  );
};

const ServiceEntranceSizing = ({ isDarkMode = false }) => {
  const [activeTab, setActiveTab] = useState('residential');
  const theme = getTheme(isDarkMode);
  const colors = getColors(isDarkMode);

  // Residential Service State
  const [squareFootage, setSquareFootage] = useState('');
  const [hvacLoad, setHvacLoad] = useState('');
  const [waterHeater, setWaterHeater] = useState('');
  const [rangeOven, setRangeOven] = useState('');
  const [dryer, setDryer] = useState('');
  const [otherLoads, setOtherLoads] = useState('');
  const [resVoltage, setResVoltage] = useState('240');

  // Commercial Service State
  const [connectedLoad, setConnectedLoad] = useState('');
  const [demandFactor, setDemandFactor] = useState('80');
  const [comVoltage, setComVoltage] = useState('480');
  const [phase, setPhase] = useState('three');
  const [futureExpansion, setFutureExpansion] = useState('25');

  // Residential Service Calculation
  const calculateResidentialService = () => {
    const sqft = parseFloat(squareFootage) || 0;
    const hvac = parseFloat(hvacLoad) || 0;
    const wh = parseFloat(waterHeater) || 0;
    const range = parseFloat(rangeOven) || 0;
    const dry = parseFloat(dryer) || 0;
    const other = parseFloat(otherLoads) || 0;
    const volts = parseFloat(resVoltage);

    const generalLighting = sqft * 3;
    const smallAppliance = 2 * 1500;
    const laundry = 1500;
    const subtotal = generalLighting + smallAppliance + laundry;

    let demandLighting = 0;
    if (subtotal <= 3000) {
      demandLighting = subtotal;
    } else {
      demandLighting = 3000 + ((subtotal - 3000) * 0.35);
    }

    let rangeDemand = 0;
    if (range > 0) {
      if (range <= 12000) {
        rangeDemand = 8000;
      } else {
        rangeDemand = 8000 + ((range - 12000) * 0.05);
      }
    }

    // Fixed: Only apply 5kW minimum if dryer exists
    const dryerDemand = dry > 0 ? Math.max(dry, 5000) : 0;
    const whDemand = wh;
    const hvacDemand = hvac;
    const otherDemand = other;

    const totalDemand = demandLighting + rangeDemand + dryerDemand + whDemand + hvacDemand + otherDemand;
    const totalAmperage = totalDemand / volts;

    let recommendedService = 100;
    if (totalAmperage > 200) recommendedService = 400;
    else if (totalAmperage > 150) recommendedService = 200;
    else if (totalAmperage > 100) recommendedService = 150;

    const serviceConductorSizes = {
      100: '4 AWG',
      150: '1/0 AWG',
      200: '2/0 AWG',
      400: '400 kcmil'
    };

    return {
      generalLighting,
      smallAppliance,
      laundry,
      subtotal,
      demandLighting,
      rangeDemand,
      dryerDemand,
      whDemand,
      hvacDemand,
      otherDemand,
      totalDemand,
      totalAmperage,
      recommendedService,
      conductorSize: serviceConductorSizes[recommendedService]
    };
  };

  // Commercial Service Calculation
  const calculateCommercialService = () => {
    const connected = parseFloat(connectedLoad) || 0;
    const demand = parseFloat(demandFactor) / 100;
    const expansion = parseFloat(futureExpansion) / 100;
    const volts = parseFloat(comVoltage);

    const demandLoad = connected * demand;
    const futureLoad = demandLoad * (1 + expansion);

    let amperage;
    if (phase === 'single') {
      amperage = (futureLoad * 1000) / volts;
    } else {
      amperage = (futureLoad * 1000) / (1.732 * volts);
    }

    const standardSizes = [100, 150, 200, 225, 400, 600, 800, 1000, 1200, 1600, 2000, 2500, 3000, 4000];
    const recommendedService = standardSizes.find(size => size >= amperage) || Math.ceil(amperage / 100) * 100;

    return {
      connectedLoad: connected,
      demandLoad,
      futureLoad,
      amperage,
      recommendedService
    };
  };

  const residentialResults = calculateResidentialService();
  const commercialResults = calculateCommercialService();

  const tabs = [
    { id: 'residential', label: 'Residential' },
    { id: 'commercial', label: 'Commercial' }
  ];

  return (
    <ScrollView style={styles.container}>
      <CalculatorLayout isDarkMode={isDarkMode}>
        <TabGroup 
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          isDarkMode={isDarkMode}
        />

        {activeTab === 'residential' ? (
          <View>
            {/* Dwelling Information - Compact */}
            <Section 
              title="Dwelling Information" 
              icon={Home} 
              color={theme.blue}
              isDarkMode={isDarkMode}
              style={styles.compactSection}
            >
              <View style={styles.row}>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Square Footage" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={squareFootage} 
                      onChangeText={setSquareFootage}
                      placeholder="Living area"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Service Voltage" isDarkMode={isDarkMode}>
                    <Select 
                      value={resVoltage} 
                      onValueChange={setResVoltage}
                      isDarkMode={isDarkMode}
                      options={[{ value: '240', label: '120/240V' }]}
                    />
                  </CompactInputGroup>
                </View>
              </View>
            </Section>

            {/* Major Appliances - Compact 2-column */}
            <Section 
              title="Major Appliances (Optional)" 
              icon={Zap} 
              color={theme.amber}
              isDarkMode={isDarkMode}
              style={styles.compactSection}
            >
              <View style={styles.row}>
                <View style={styles.flex1}>
                  <CompactInputGroup label="HVAC / Heat" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={hvacLoad} 
                      onChangeText={setHvacLoad}
                      placeholder="Watts"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Water Heater" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={waterHeater} 
                      onChangeText={setWaterHeater}
                      placeholder="Watts"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Range / Oven" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={rangeOven} 
                      onChangeText={setRangeOven}
                      placeholder="Watts"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Dryer" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={dryer} 
                      onChangeText={setDryer}
                      placeholder="Watts"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
              </View>

              <CompactInputGroup label="Other Loads (pool, spa, EV, etc.)" isDarkMode={isDarkMode}>
                <Input 
                  keyboardType="numeric" 
                  value={otherLoads} 
                  onChangeText={setOtherLoads}
                  placeholder="Watts"
                  isDarkMode={isDarkMode}
                />
              </CompactInputGroup>
            </Section>

            {squareFootage && (
              <View>
                {/* Results - Custom compact display */}
                <Section 
                  title="Service Size Results" 
                  icon={Zap} 
                  color={theme.amber}
                  isDarkMode={isDarkMode}
                  style={styles.compactSection}
                >
                  {/* Inline stats row */}
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: colors.subtext }]}>TOTAL DEMAND</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>{residentialResults.totalDemand.toFixed(0)} W</Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: colors.subtext }]}>AMPERAGE</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>{residentialResults.totalAmperage.toFixed(1)} A</Text>
                    </View>
                  </View>

                  {/* Main result - compact */}
                  <View style={[styles.mainResult, { backgroundColor: `${theme.blue}15`, borderColor: `${theme.blue}30` }]}>
                    <Text style={[styles.mainResultLabel, { color: colors.subtext }]}>RECOMMENDED SERVICE</Text>
                    <Text style={[styles.mainResultValue, { color: theme.blue }]}>{residentialResults.recommendedService}A</Text>
                    <Text style={[styles.conductorText, { color: colors.subtext }]}>
                      Conductors: {residentialResults.conductorSize} Cu (75°C)
                    </Text>
                  </View>
                </Section>

                {/* Load Breakdown - Compact inline display */}
                <Section 
                  title="Load Breakdown (NEC 220.82)" 
                  icon={List} 
                  color={theme.green}
                  isDarkMode={isDarkMode}
                  style={styles.compactSection}
                >
                  <View style={styles.loadBreakdown}>
                    <LoadRow label="General Lighting" value={`${residentialResults.generalLighting.toLocaleString()} VA`} theme={theme} />
                    <LoadRow label="Small Appliance (2 ckt)" value={`${residentialResults.smallAppliance.toLocaleString()} VA`} theme={theme} />
                    <LoadRow label="Laundry Circuit" value={`${residentialResults.laundry.toLocaleString()} VA`} theme={theme} />
                    <LoadRow label="Subtotal" value={`${residentialResults.subtotal.toLocaleString()} VA`} isBold hasBorder theme={theme} />
                    <LoadRow label="After Demand Factors" value={`${residentialResults.demandLighting.toFixed(0)} W`} theme={theme} />
                    {rangeOven ? <LoadRow label="Range Demand" value={`${residentialResults.rangeDemand.toFixed(0)} W`} theme={theme} /> : null}
                    {dryer ? <LoadRow label="Dryer Demand" value={`${residentialResults.dryerDemand.toFixed(0)} W`} theme={theme} /> : null}
                    {waterHeater ? <LoadRow label="Water Heater" value={`${residentialResults.whDemand.toFixed(0)} W`} theme={theme} /> : null}
                    {hvacLoad ? <LoadRow label="HVAC" value={`${residentialResults.hvacDemand.toFixed(0)} W`} theme={theme} /> : null}
                    {otherLoads ? <LoadRow label="Other Loads" value={`${residentialResults.otherDemand.toFixed(0)} W`} theme={theme} /> : null}
                  </View>
                </Section>
              </View>
            )}

            {/* Note - compact */}
            <View style={[styles.noteBox, { backgroundColor: `${theme.amber}15`, borderColor: `${theme.amber}30` }]}>
              <Info size={14} color={theme.amber} />
              <Text style={[styles.noteText, { color: colors.text }]}>
                Per NEC 310.12. Apply derating factors per 310.15(B)(16) as needed.
              </Text>
            </View>
          </View>
        ) : (
          <View>
            {/* Commercial Load Information - Compact */}
            <Section 
              title="Load Information" 
              icon={Briefcase} 
              color={theme.blue}
              isDarkMode={isDarkMode}
              style={styles.compactSection}
            >
              <View style={styles.row}>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Connected Load (kW)" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={connectedLoad} 
                      onChangeText={setConnectedLoad}
                      placeholder="Total"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Demand Factor (%)" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={demandFactor} 
                      onChangeText={setDemandFactor}
                      placeholder="80"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Expansion (%)" isDarkMode={isDarkMode}>
                    <Input 
                      keyboardType="numeric" 
                      value={futureExpansion} 
                      onChangeText={setFutureExpansion}
                      placeholder="25"
                      isDarkMode={isDarkMode}
                    />
                  </CompactInputGroup>
                </View>
                <View style={styles.flex1}>
                  <CompactInputGroup label="Voltage" isDarkMode={isDarkMode}>
                    <Select 
                      value={comVoltage} 
                      onValueChange={setComVoltage}
                      isDarkMode={isDarkMode}
                      options={[
                        { value: '208', label: '208V' },
                        { value: '240', label: '240V' },
                        { value: '480', label: '480V' },
                        { value: '600', label: '600V' }
                      ]}
                    />
                  </CompactInputGroup>
                </View>
              </View>

              <CompactInputGroup label="System Phase" isDarkMode={isDarkMode}>
                <Select 
                  value={phase} 
                  onValueChange={setPhase}
                  isDarkMode={isDarkMode}
                  options={[
                    { value: 'single', label: 'Single Phase' },
                    { value: 'three', label: 'Three Phase' }
                  ]}
                />
              </CompactInputGroup>
            </Section>

            {connectedLoad && (
              <View>
                {/* Commercial Results - Compact */}
                <Section 
                  title="Service Size Results" 
                  icon={Zap} 
                  color={theme.amber}
                  isDarkMode={isDarkMode}
                  style={styles.compactSection}
                >
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: colors.subtext }]}>AMPERAGE</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>{commercialResults.amperage.toFixed(1)} A</Text>
                    </View>
                  </View>

                  <View style={[styles.mainResult, { backgroundColor: `${theme.blue}15`, borderColor: `${theme.blue}30` }]}>
                    <Text style={[styles.mainResultLabel, { color: colors.subtext }]}>RECOMMENDED SERVICE</Text>
                    <Text style={[styles.mainResultValue, { color: theme.blue }]}>{commercialResults.recommendedService}A</Text>
                    <Text style={[styles.conductorText, { color: colors.subtext }]}>
                      {comVoltage}V {phase === 'three' ? '3Ø' : '1Ø'}
                    </Text>
                  </View>
                </Section>

                {/* Load Calculation */}
                <Section 
                  title="Load Calculation" 
                  icon={Activity} 
                  color={theme.green}
                  isDarkMode={isDarkMode}
                  style={styles.compactSection}
                >
                  <View style={styles.loadBreakdown}>
                    <LoadRow label="Connected Load" value={`${commercialResults.connectedLoad.toFixed(1)} kW`} theme={theme} />
                    <LoadRow label={`Demand (${demandFactor}%)`} value={`${commercialResults.demandLoad.toFixed(1)} kW`} theme={theme} />
                    <LoadRow label={`w/ Expansion (+${futureExpansion}%)`} value={`${commercialResults.futureLoad.toFixed(1)} kW`} isBold hasBorder theme={theme} />
                  </View>
                </Section>
              </View>
            )}

            {/* Commercial Note - compact */}
            <View style={[styles.noteBox, { backgroundColor: `${theme.amber}15`, borderColor: `${theme.amber}30` }]}>
              <Info size={14} color={theme.amber} />
              <Text style={[styles.noteText, { color: colors.text }]}>
                Per NEC 220.40 & Article 220 Part IV. Account for motors, HVAC, and utility requirements.
              </Text>
            </View>
          </View>
        )}

        {/* NEC Footer - minimal */}
        <Text style={[styles.necFooter, { color: colors.subtext }]}>
          NEC 220.82 • 230.42 • 230.79 • 230.90
        </Text>
      </CalculatorLayout>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Override section padding
  compactSection: {
    padding: 12,
    marginBottom: 8,
  },
  // Two-column rows
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  flex1: {
    flex: 1,
  },
  // Compact input group (no margin)
  compactInputGroup: {
    marginBottom: 0,
  },
  compactLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  // Load breakdown - tight
  loadBreakdown: {
    gap: 1,
  },
  loadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
    minHeight: 20,
  },
  loadRowBorder: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginVertical: 2,
    paddingVertical: 4,
  },
  loadLabel: {
    fontSize: 11,
    flex: 1,
    marginRight: 8,
  },
  loadValue: {
    fontSize: 11,
    fontWeight: '600',
  },
  boldText: {
    fontWeight: '700',
  },
  // Compact stats row
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  statDivider: {
    width: 1,
    height: 24,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  // Main result - compact alternative to ResultCard
  mainResult: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  mainResultLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  mainResultValue: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
  },
  conductorText: {
    fontSize: 11,
    marginTop: 4,
  },
  // Compact note box
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  noteText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
  },
  // Footer
  necFooter: {
    fontSize: 10,
    textAlign: 'center',
    paddingVertical: 8,
  },
});

export default ServiceEntranceSizing;