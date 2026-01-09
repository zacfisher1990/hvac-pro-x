import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  ScrollView, 
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { ChevronLeft, Search, X, Info, Calculator } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table430_52 = ({ isDarkMode = false, onBack }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [flc, setFlc] = useState('');
  const [motorType, setMotorType] = useState('squirrelCage');

  const colors = getColors(isDarkMode);

  // NEC Table 430.52 - Maximum Rating or Setting of Motor Branch-Circuit
  // Short-Circuit and Ground-Fault Protective Devices
  const protectionData = [
    { 
      type: 'Single-Phase Motors', 
      motors: ['All types'],
      dualElement: 175,
      instantaneous: 800,
      inverseCB: 250,
      instantCB: 800
    },
    { 
      type: 'AC Polyphase Motors', 
      subtype: 'Squirrel Cage',
      motors: ['Design B energy efficient', 'Design B', 'Design C'],
      dualElement: 175,
      instantaneous: 800,
      inverseCB: 250,
      instantCB: 800
    },
    { 
      type: 'AC Polyphase Motors', 
      subtype: 'Squirrel Cage',
      motors: ['Design A', 'Design D'],
      dualElement: 175,
      instantaneous: 1100,
      inverseCB: 250,
      instantCB: 1100
    },
    { 
      type: 'AC Polyphase Motors', 
      subtype: 'Wound Rotor',
      motors: ['Wound Rotor'],
      dualElement: 150,
      instantaneous: 800,
      inverseCB: 150,
      instantCB: 800
    },
    { 
      type: 'DC Motors', 
      subtype: 'Constant Voltage',
      motors: ['DC Constant Voltage'],
      dualElement: 150,
      instantaneous: 250,
      inverseCB: 150,
      instantCB: 250
    },
  ];

  // Flat data for display
  const displayData = [
    { motor: 'Single-Phase (All Types)', dualElement: 175, instantFuse: 800, inverseCB: 250, instantCB: 800 },
    { motor: 'Squirrel Cage - Design B', dualElement: 175, instantFuse: 800, inverseCB: 250, instantCB: 800 },
    { motor: 'Squirrel Cage - Design B Energy Efficient', dualElement: 175, instantFuse: 800, inverseCB: 250, instantCB: 800 },
    { motor: 'Squirrel Cage - Design C', dualElement: 175, instantFuse: 800, inverseCB: 250, instantCB: 800 },
    { motor: 'Squirrel Cage - Design A', dualElement: 175, instantFuse: 1100, inverseCB: 250, instantCB: 1100 },
    { motor: 'Squirrel Cage - Design D', dualElement: 175, instantFuse: 1100, inverseCB: 250, instantCB: 1100 },
    { motor: 'Wound Rotor', dualElement: 150, instantFuse: 800, inverseCB: 150, instantCB: 800 },
    { motor: 'DC - Constant Voltage', dualElement: 150, instantFuse: 250, inverseCB: 150, instantCB: 250 },
  ];

  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return displayData;
    const query = searchTerm.toLowerCase();
    return displayData.filter(row => 
      row.motor.toLowerCase().includes(query)
    );
  }, [searchTerm]);

  // Calculator multipliers
  const multipliers = {
    squirrelCage: { dualElement: 1.75, instantFuse: 8.0, inverseCB: 2.5, instantCB: 8.0 },
    designAD: { dualElement: 1.75, instantFuse: 11.0, inverseCB: 2.5, instantCB: 11.0 },
    woundRotor: { dualElement: 1.5, instantFuse: 8.0, inverseCB: 1.5, instantCB: 8.0 },
    dc: { dualElement: 1.5, instantFuse: 2.5, inverseCB: 1.5, instantCB: 2.5 },
    singlePhase: { dualElement: 1.75, instantFuse: 8.0, inverseCB: 2.5, instantCB: 8.0 },
  };

  const calculateProtection = () => {
    const current = parseFloat(flc);
    if (isNaN(current) || current <= 0) return null;
    
    const m = multipliers[motorType];
    return {
      dualElement: (current * m.dualElement).toFixed(1),
      instantFuse: (current * m.instantFuse).toFixed(1),
      inverseCB: (current * m.inverseCB).toFixed(1),
      instantCB: (current * m.instantCB).toFixed(1),
    };
  };

  const calcResult = calculateProtection();

  const tableColors = {
    headerBg: '#ef4444',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#7f1d1d' : '#fee2e2',
    subHeaderText: isDarkMode ? '#fca5a5' : '#991b1b',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#fef2f2',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    highlightBg: isDarkMode ? '#7f1d1d' : '#fee2e2',
  };

  const MotorTypeButton = ({ label, value }) => (
    <TouchableOpacity
      onPress={() => setMotorType(value)}
      style={[
        styles.motorTypeButton,
        {
          backgroundColor: motorType === value ? tableColors.headerBg : colors.inputBg,
          borderColor: motorType === value ? tableColors.headerBg : colors.border,
        }
      ]}
      activeOpacity={0.7}
    >
      <Text style={[
        styles.motorTypeButtonText,
        { color: motorType === value ? 'white' : colors.text }
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: tableColors.headerBg }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Table 430.52</Text>
          <Text style={styles.headerSubtitle}>
            Motor Branch Circuit Short-Circuit & Ground-Fault Protection
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowInfo(!showInfo)}
          style={styles.infoButton}
          activeOpacity={0.7}
        >
          <Info size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Info Panel */}
      {showInfo && (
        <View style={[styles.infoPanel, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.infoPanelTitle, { color: colors.text }]}>Table Notes:</Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • Values are MAXIMUM percentages of motor FLC{'\n'}
            • If calculated value doesn't match standard size, next higher standard size permitted{'\n'}
            • For motor starting issues, may increase to next higher standard size (430.52(C)(1) Exception 1){'\n'}
            • Design letters (A, B, C, D) typically on motor nameplate
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Per NEC 430.52 - These are maximums; smaller sizes may be used.
          </Text>
        </View>
      )}

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.mainBg }]}>
          <View style={[styles.searchInputContainer, { 
            backgroundColor: colors.inputBg,
            borderColor: colors.border 
          }]}>
            <Search size={18} color={colors.subtext} style={styles.searchIcon} />
            <TextInput
              placeholder="Search motor type..."
              placeholderTextColor={colors.subtext}
              value={searchTerm}
              onChangeText={setSearchTerm}
              style={[styles.searchInput, { color: colors.text }]}
            />
            {searchTerm.length > 0 && (
              <TouchableOpacity 
                onPress={() => setSearchTerm('')}
                style={styles.clearButton}
              >
                <X size={18} color={colors.subtext} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Table */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Header Row 1 - Protection Type */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.motorCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              <View style={[styles.cell, styles.fuseGroupHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.groupHeaderText, { color: tableColors.subHeaderText }]}>
                  Fuse (% of FLC)
                </Text>
              </View>
              <View style={[styles.cell, styles.cbGroupHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.groupHeaderText, { color: tableColors.subHeaderText }]}>
                  Circuit Breaker (% of FLC)
                </Text>
              </View>
            </View>

            {/* Header Row 2 - Device Types */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.motorCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Motor Type</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Dual{'\n'}Element{'\n'}(Time-Delay)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Instantaneous{'\n'}Trip</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Inverse{'\n'}Time</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Instantaneous{'\n'}Trip</Text>
              </View>
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => (
              <View 
                key={row.motor} 
                style={[
                  styles.tableRow, 
                  { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                ]}
              >
                <View style={[styles.cell, styles.motorCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.motorCellText, { color: tableColors.cellText }]}>{row.motor}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.dualElement}%</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.instantFuse}%</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.inverseCB}%</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.instantCB}%</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Calculator Toggle */}
        <TouchableOpacity
          onPress={() => setShowCalculator(!showCalculator)}
          style={[styles.calculatorToggle, { backgroundColor: tableColors.headerBg }]}
          activeOpacity={0.7}
        >
          <Calculator size={20} color="white" />
          <Text style={styles.calculatorToggleText}>
            {showCalculator ? 'Hide' : 'Show'} Protection Calculator
          </Text>
        </TouchableOpacity>

        {/* Calculator */}
        {showCalculator && (
          <View style={[styles.calculatorCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.calcTitle, { color: colors.text }]}>Motor Protection Calculator</Text>
            
            {/* FLC Input */}
            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Motor Full-Load Current (FLC)</Text>
            <View style={[styles.flcInputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <TextInput
                placeholder="Enter FLC in Amps..."
                placeholderTextColor={colors.subtext}
                value={flc}
                onChangeText={setFlc}
                keyboardType="numeric"
                style={[styles.flcInput, { color: colors.text }]}
              />
              <Text style={[styles.flcUnit, { color: colors.subtext }]}>A</Text>
            </View>

            {/* Motor Type Selection */}
            <Text style={[styles.inputLabel, { color: colors.subtext, marginTop: 12 }]}>Motor Type</Text>
            <View style={styles.motorTypeGrid}>
              <MotorTypeButton label="Single Phase" value="singlePhase" />
              <MotorTypeButton label="Squirrel Cage B/C" value="squirrelCage" />
              <MotorTypeButton label="Squirrel Cage A/D" value="designAD" />
              <MotorTypeButton label="Wound Rotor" value="woundRotor" />
              <MotorTypeButton label="DC Motor" value="dc" />
            </View>

            {/* Results */}
            {calcResult && (
              <View style={[styles.resultsBox, { backgroundColor: tableColors.highlightBg }]}>
                <Text style={[styles.resultsTitle, { color: tableColors.subHeaderText }]}>
                  Maximum Protection Sizes:
                </Text>
                <View style={styles.resultsGrid}>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: tableColors.subHeaderText }]}>Dual-Element Fuse</Text>
                    <Text style={[styles.resultValue, { color: tableColors.subHeaderText }]}>{calcResult.dualElement} A</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: tableColors.subHeaderText }]}>Instant. Fuse</Text>
                    <Text style={[styles.resultValue, { color: tableColors.subHeaderText }]}>{calcResult.instantFuse} A</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: tableColors.subHeaderText }]}>Inverse-Time CB</Text>
                    <Text style={[styles.resultValue, { color: tableColors.subHeaderText }]}>{calcResult.inverseCB} A</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: tableColors.subHeaderText }]}>Instant. Trip CB</Text>
                    <Text style={[styles.resultValue, { color: tableColors.subHeaderText }]}>{calcResult.instantCB} A</Text>
                  </View>
                </View>
                <Text style={[styles.resultsNote, { color: tableColors.subHeaderText }]}>
                  Select next standard size from Table 240.6(A) if calculated value doesn't match.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Standard Sizes Reference */}
        <View style={[styles.noteCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.noteTitle, { color: colors.text }]}>Standard Fuse/Breaker Sizes</Text>
          <Text style={[styles.noteText, { color: colors.subtext }]}>
            15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600...
          </Text>
          <Text style={[styles.noteSubtext, { color: colors.subtext }]}>
            Per Table 240.6(A) - Select next higher standard size when calculated value falls between.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Scroll horizontally to see all columns →
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Based on NEC 2023, Table 430.52
          </Text>
        </View>

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 10,
    marginTop: 2,
    lineHeight: 13,
  },
  infoButton: {
    padding: 8,
  },
  infoPanel: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  infoPanelTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  infoPanelText: {
    fontSize: 11,
    lineHeight: 17,
    marginBottom: 8,
  },
  infoPanelNote: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  scrollView: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
  },
  clearButton: {
    padding: 4,
  },
  horizontalScrollContent: {
    paddingHorizontal: 12,
  },
  table: {
    borderWidth: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
  },
  headerRow: {
    minHeight: 44,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  headerCell: {
    paddingVertical: 8,
  },
  motorCell: {
    width: 150,
    alignItems: 'flex-start',
    paddingHorizontal: 8,
  },
  dataCell: {
    width: 75,
  },
  fuseGroupHeader: {
    width: 150, // 2 data cells
  },
  cbGroupHeader: {
    width: 150, // 2 data cells
  },
  headerCellText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  groupHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  subHeaderText: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 12,
  },
  motorCellText: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'left',
  },
  dataCellText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  calculatorToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  calculatorToggleText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  calculatorCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  calcTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  flcInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  flcInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: '600',
  },
  flcUnit: {
    fontSize: 16,
    fontWeight: '500',
  },
  motorTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  motorTypeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  motorTypeButtonText: {
    fontSize: 11,
    fontWeight: '600',
  },
  resultsBox: {
    marginTop: 16,
    borderRadius: 8,
    padding: 12,
  },
  resultsTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  resultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  resultItem: {
    width: '48%',
    marginBottom: 8,
  },
  resultLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  resultValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  resultsNote: {
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 8,
  },
  noteCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  noteText: {
    fontSize: 11,
    lineHeight: 18,
    marginBottom: 6,
  },
  noteSubtext: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  footer: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
  },
  footerNote: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

export default Table430_52;