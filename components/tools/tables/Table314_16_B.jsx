import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { ChevronLeft, Info, Calculator, Box } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table314_16_B = ({ isDarkMode = false, onBack }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcValues, setCalcValues] = useState({
    awg14: 0,
    awg12: 0,
    awg10: 0,
    awg8: 0,
    awg6: 0,
    devices: 0,
    clamps: false,
    egc: '14', // Largest EGC size
  });

  const colors = getColors(isDarkMode);

  // NEC Table 314.16(B) - Volume Allowance per Conductor
  const volumeData = [
    { awg: '18', volume: 1.50, mmVolume: 24.6 },
    { awg: '16', volume: 1.75, mmVolume: 28.7 },
    { awg: '14', volume: 2.00, mmVolume: 32.8 },
    { awg: '12', volume: 2.25, mmVolume: 36.9 },
    { awg: '10', volume: 2.50, mmVolume: 41.0 },
    { awg: '8', volume: 3.00, mmVolume: 49.2 },
    { awg: '6', volume: 5.00, mmVolume: 81.9 },
  ];

  // Volume lookup helper
  const getVolume = (awg) => {
    const found = volumeData.find(v => v.awg === awg);
    return found ? found.volume : 0;
  };

  // Calculate total box fill
  const calculateFill = () => {
    let total = 0;
    
    // Conductors (each conductor counts as 1×)
    total += calcValues.awg14 * getVolume('14');
    total += calcValues.awg12 * getVolume('12');
    total += calcValues.awg10 * getVolume('10');
    total += calcValues.awg8 * getVolume('8');
    total += calcValues.awg6 * getVolume('6');
    
    // Devices (2× largest conductor connected to device)
    // Find largest conductor used
    let largestConductor = '14';
    if (calcValues.awg6 > 0) largestConductor = '6';
    else if (calcValues.awg8 > 0) largestConductor = '8';
    else if (calcValues.awg10 > 0) largestConductor = '10';
    else if (calcValues.awg12 > 0) largestConductor = '12';
    
    total += calcValues.devices * 2 * getVolume(largestConductor);
    
    // Internal clamps (1× largest conductor)
    if (calcValues.clamps) {
      total += getVolume(largestConductor);
    }
    
    // Equipment grounding conductors (1× largest EGC)
    if (calcValues.egc && calcValues.egc !== 'none') {
      total += getVolume(calcValues.egc);
    }
    
    return total.toFixed(2);
  };

  const tableColors = {
    headerBg: '#10b981',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#064e3b' : '#d1fae5',
    subHeaderText: isDarkMode ? '#6ee7b7' : '#065f46',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    highlightBg: isDarkMode ? '#065f46' : '#d1fae5',
  };

  const CounterInput = ({ label, value, onChange, min = 0, max = 20 }) => (
    <View style={styles.counterRow}>
      <Text style={[styles.counterLabel, { color: colors.text }]}>{label}</Text>
      <View style={styles.counterControls}>
        <TouchableOpacity
          onPress={() => onChange(Math.max(min, value - 1))}
          style={[styles.counterButton, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Text style={[styles.counterButtonText, { color: colors.text }]}>−</Text>
        </TouchableOpacity>
        <View style={[styles.counterValue, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
          <Text style={[styles.counterValueText, { color: colors.text }]}>{value}</Text>
        </View>
        <TouchableOpacity
          onPress={() => onChange(Math.min(max, value + 1))}
          style={[styles.counterButton, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Text style={[styles.counterButtonText, { color: colors.text }]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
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
          <Text style={styles.headerTitle}>Table 314.16(B)</Text>
          <Text style={styles.headerSubtitle}>
            Volume Allowance Required per Conductor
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
          <Text style={[styles.infoPanelTitle, { color: colors.text }]}>Box Fill Rules [314.16(B)]:</Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            <Text style={styles.bold}>(1) Conductor Fill:</Text> Each conductor originating outside box = 1× volume{'\n'}
            <Text style={styles.bold}>(2) Clamp Fill:</Text> All internal clamps (any number) = 1× largest conductor{'\n'}
            <Text style={styles.bold}>(3) Support Fittings:</Text> Each = 1× largest conductor{'\n'}
            <Text style={styles.bold}>(4) Device/Equipment:</Text> Each yoke/strap = 2× largest conductor connected{'\n'}
            <Text style={styles.bold}>(5) Equipment Grounding:</Text> All EGCs (any number) = 1× largest EGC
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Conductors passing through without splice/termination = 1× volume each.
            Loop/coil counted as 2 conductors.
          </Text>
        </View>
      )}

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Table */}
        <View style={[styles.tableCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Header Row */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.awgCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Size of{'\n'}Conductor{'\n'}(AWG)
                </Text>
              </View>
              <View style={[styles.cell, styles.volumeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Free Space{'\n'}Within Box{'\n'}(in³)
                </Text>
              </View>
              <View style={[styles.cell, styles.volumeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Free Space{'\n'}Within Box{'\n'}(cm³)
                </Text>
              </View>
            </View>

            {/* Data Rows */}
            {volumeData.map((row, index) => (
              <View 
                key={row.awg} 
                style={[
                  styles.tableRow, 
                  { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                ]}
              >
                <View style={[styles.cell, styles.awgCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.awgCellText, { color: tableColors.cellText }]}>{row.awg}</Text>
                </View>
                <View style={[styles.cell, styles.volumeCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.volumeCellText, { color: tableColors.cellText }]}>{row.volume.toFixed(2)}</Text>
                </View>
                <View style={[styles.cell, styles.volumeCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.volumeCellText, { color: tableColors.cellText }]}>{row.mmVolume.toFixed(1)}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Reference Card */}
        <View style={[styles.quickRefCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>Quick Reference</Text>
          <View style={styles.quickRefGrid}>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>14 AWG</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>2.00 in³</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>12 AWG</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>2.25 in³</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>10 AWG</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>2.50 in³</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>8 AWG</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>3.00 in³</Text>
            </View>
          </View>
        </View>

        {/* Box Fill Calculator Toggle */}
        <TouchableOpacity
          onPress={() => setShowCalculator(!showCalculator)}
          style={[styles.calculatorToggle, { backgroundColor: tableColors.headerBg }]}
          activeOpacity={0.7}
        >
          <Calculator size={20} color="white" />
          <Text style={styles.calculatorToggleText}>
            {showCalculator ? 'Hide' : 'Show'} Box Fill Calculator
          </Text>
        </TouchableOpacity>

        {/* Box Fill Calculator */}
        {showCalculator && (
          <View style={[styles.calculatorCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <View style={styles.calculatorHeader}>
              <Box size={20} color={tableColors.headerBg} />
              <Text style={[styles.calculatorTitle, { color: colors.text }]}>Box Fill Calculator</Text>
            </View>

            {/* Conductor Counts */}
            <Text style={[styles.sectionLabel, { color: colors.subtext }]}>Conductors (excluding EGC)</Text>
            <CounterInput 
              label="14 AWG conductors" 
              value={calcValues.awg14} 
              onChange={(v) => setCalcValues({...calcValues, awg14: v})}
            />
            <CounterInput 
              label="12 AWG conductors" 
              value={calcValues.awg12} 
              onChange={(v) => setCalcValues({...calcValues, awg12: v})}
            />
            <CounterInput 
              label="10 AWG conductors" 
              value={calcValues.awg10} 
              onChange={(v) => setCalcValues({...calcValues, awg10: v})}
            />
            <CounterInput 
              label="8 AWG conductors" 
              value={calcValues.awg8} 
              onChange={(v) => setCalcValues({...calcValues, awg8: v})}
            />
            <CounterInput 
              label="6 AWG conductors" 
              value={calcValues.awg6} 
              onChange={(v) => setCalcValues({...calcValues, awg6: v})}
            />

            {/* Devices */}
            <Text style={[styles.sectionLabel, { color: colors.subtext, marginTop: 16 }]}>
              Devices & Equipment
            </Text>
            <CounterInput 
              label="Devices (switches, outlets)" 
              value={calcValues.devices} 
              onChange={(v) => setCalcValues({...calcValues, devices: v})}
            />

            {/* Clamps Toggle */}
            <TouchableOpacity
              onPress={() => setCalcValues({...calcValues, clamps: !calcValues.clamps})}
              style={styles.toggleRow}
              activeOpacity={0.7}
            >
              <Text style={[styles.counterLabel, { color: colors.text }]}>Internal cable clamps?</Text>
              <View style={[
                styles.toggle, 
                { backgroundColor: calcValues.clamps ? tableColors.headerBg : colors.inputBg }
              ]}>
                <Text style={[styles.toggleText, { color: calcValues.clamps ? 'white' : colors.subtext }]}>
                  {calcValues.clamps ? 'Yes' : 'No'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* EGC Size */}
            <Text style={[styles.sectionLabel, { color: colors.subtext, marginTop: 16 }]}>
              Equipment Grounding Conductor
            </Text>
            <View style={styles.egcSelector}>
              {['none', '14', '12', '10', '8', '6'].map((size) => (
                <TouchableOpacity
                  key={size}
                  onPress={() => setCalcValues({...calcValues, egc: size})}
                  style={[
                    styles.egcOption,
                    { 
                      backgroundColor: calcValues.egc === size ? tableColors.headerBg : colors.inputBg,
                      borderColor: calcValues.egc === size ? tableColors.headerBg : colors.border,
                    }
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.egcOptionText,
                    { color: calcValues.egc === size ? 'white' : colors.text }
                  ]}>
                    {size === 'none' ? 'None' : size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Result */}
            <View style={[styles.resultBox, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.resultLabel, { color: tableColors.subHeaderText }]}>
                Minimum Required Box Volume:
              </Text>
              <Text style={[styles.resultValue, { color: tableColors.subHeaderText }]}>
                {calculateFill()} in³
              </Text>
            </View>

            {/* Reset Button */}
            <TouchableOpacity
              onPress={() => setCalcValues({
                awg14: 0, awg12: 0, awg10: 0, awg8: 0, awg6: 0,
                devices: 0, clamps: false, egc: '14'
              })}
              style={[styles.resetButton, { borderColor: colors.border }]}
              activeOpacity={0.7}
            >
              <Text style={[styles.resetButtonText, { color: colors.subtext }]}>Reset Calculator</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Per NEC 314.16(B) - Based on 2023 NEC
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
    fontSize: 11,
    marginTop: 2,
    lineHeight: 14,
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
    lineHeight: 18,
    marginBottom: 8,
  },
  bold: {
    fontWeight: '700',
  },
  infoPanelNote: {
    fontSize: 10,
    fontStyle: 'italic',
    lineHeight: 14,
  },
  scrollView: {
    flex: 1,
  },
  tableCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  table: {
    borderWidth: 0,
  },
  tableRow: {
    flexDirection: 'row',
  },
  headerRow: {
    minHeight: 50,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  headerCell: {
    paddingVertical: 8,
  },
  awgCell: {
    flex: 1,
  },
  volumeCell: {
    flex: 1.2,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 15,
  },
  awgCellText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  volumeCellText: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  quickRefCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  quickRefTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  quickRefGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickRefItem: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  quickRefLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  quickRefValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  calculatorToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
    marginTop: 12,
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
  calculatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  calculatorTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  counterLabel: {
    fontSize: 14,
    flex: 1,
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterButtonText: {
    fontSize: 20,
    fontWeight: '500',
  },
  counterValue: {
    width: 44,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValueText: {
    fontSize: 16,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  toggle: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  egcSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  egcOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  egcOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  resultValue: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 4,
  },
  resetButton: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default Table314_16_B;