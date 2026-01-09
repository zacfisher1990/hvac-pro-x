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
import { ChevronLeft, Search, X, Info } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table9_9 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [conduitType, setConduitType] = useState('pvc'); // 'pvc', 'aluminum', 'steel'

  const colors = getColors(isDarkMode);

  // NEC Chapter 9, Table 9 - AC Resistance and Reactance for 600V Cables
  // Values in ohms per kilometer at 75°C
  // XL = Reactance for all conduit types at 60Hz
  const acResistanceData = [
    // AWG sizes - Copper
    { size: '14', material: 'copper',
      pvc: { r: 10.2, xl: 0.190 },
      aluminum: { r: 10.2, xl: 0.190 },
      steel: { r: 10.2, xl: 0.240 } },
    { size: '12', material: 'copper',
      pvc: { r: 6.6, xl: 0.177 },
      aluminum: { r: 6.6, xl: 0.177 },
      steel: { r: 6.6, xl: 0.223 } },
    { size: '10', material: 'copper',
      pvc: { r: 3.9, xl: 0.164 },
      aluminum: { r: 3.9, xl: 0.164 },
      steel: { r: 3.9, xl: 0.207 } },
    { size: '8', material: 'copper',
      pvc: { r: 2.56, xl: 0.171 },
      aluminum: { r: 2.56, xl: 0.171 },
      steel: { r: 2.56, xl: 0.213 } },
    { size: '6', material: 'copper',
      pvc: { r: 1.61, xl: 0.167 },
      aluminum: { r: 1.61, xl: 0.167 },
      steel: { r: 1.61, xl: 0.210 } },
    { size: '4', material: 'copper',
      pvc: { r: 1.02, xl: 0.157 },
      aluminum: { r: 1.02, xl: 0.157 },
      steel: { r: 1.02, xl: 0.197 } },
    { size: '3', material: 'copper',
      pvc: { r: 0.82, xl: 0.154 },
      aluminum: { r: 0.82, xl: 0.154 },
      steel: { r: 0.82, xl: 0.194 } },
    { size: '2', material: 'copper',
      pvc: { r: 0.66, xl: 0.148 },
      aluminum: { r: 0.66, xl: 0.148 },
      steel: { r: 0.66, xl: 0.187 } },
    { size: '1', material: 'copper',
      pvc: { r: 0.52, xl: 0.151 },
      aluminum: { r: 0.52, xl: 0.151 },
      steel: { r: 0.52, xl: 0.187 } },
    { size: '1/0', material: 'copper',
      pvc: { r: 0.39, xl: 0.144 },
      aluminum: { r: 0.43, xl: 0.144 },
      steel: { r: 0.43, xl: 0.180 } },
    { size: '2/0', material: 'copper',
      pvc: { r: 0.33, xl: 0.141 },
      aluminum: { r: 0.33, xl: 0.141 },
      steel: { r: 0.33, xl: 0.177 } },
    { size: '3/0', material: 'copper',
      pvc: { r: 0.259, xl: 0.138 },
      aluminum: { r: 0.269, xl: 0.138 },
      steel: { r: 0.279, xl: 0.171 } },
    { size: '4/0', material: 'copper',
      pvc: { r: 0.203, xl: 0.135 },
      aluminum: { r: 0.220, xl: 0.135 },
      steel: { r: 0.230, xl: 0.167 } },
    { size: '250', material: 'copper',
      pvc: { r: 0.171, xl: 0.135 },
      aluminum: { r: 0.187, xl: 0.135 },
      steel: { r: 0.194, xl: 0.164 } },
    { size: '300', material: 'copper',
      pvc: { r: 0.144, xl: 0.131 },
      aluminum: { r: 0.161, xl: 0.131 },
      steel: { r: 0.167, xl: 0.161 } },
    { size: '350', material: 'copper',
      pvc: { r: 0.125, xl: 0.128 },
      aluminum: { r: 0.141, xl: 0.128 },
      steel: { r: 0.148, xl: 0.157 } },
    { size: '400', material: 'copper',
      pvc: { r: 0.108, xl: 0.128 },
      aluminum: { r: 0.125, xl: 0.128 },
      steel: { r: 0.131, xl: 0.154 } },
    { size: '500', material: 'copper',
      pvc: { r: 0.089, xl: 0.125 },
      aluminum: { r: 0.105, xl: 0.125 },
      steel: { r: 0.111, xl: 0.151 } },
    { size: '600', material: 'copper',
      pvc: { r: 0.075, xl: 0.121 },
      aluminum: { r: 0.092, xl: 0.121 },
      steel: { r: 0.102, xl: 0.148 } },
    { size: '750', material: 'copper',
      pvc: { r: 0.062, xl: 0.118 },
      aluminum: { r: 0.079, xl: 0.118 },
      steel: { r: 0.089, xl: 0.144 } },
    { size: '1000', material: 'copper',
      pvc: { r: 0.049, xl: 0.115 },
      aluminum: { r: 0.062, xl: 0.115 },
      steel: { r: 0.075, xl: 0.141 } },
    
    // AWG sizes - Aluminum
    { size: '12', material: 'aluminum',
      pvc: { r: 10.5, xl: 0.177 },
      aluminum: { r: 10.5, xl: 0.177 },
      steel: { r: 10.5, xl: 0.223 } },
    { size: '10', material: 'aluminum',
      pvc: { r: 6.6, xl: 0.164 },
      aluminum: { r: 6.6, xl: 0.164 },
      steel: { r: 6.6, xl: 0.207 } },
    { size: '8', material: 'aluminum',
      pvc: { r: 4.3, xl: 0.171 },
      aluminum: { r: 4.3, xl: 0.171 },
      steel: { r: 4.3, xl: 0.213 } },
    { size: '6', material: 'aluminum',
      pvc: { r: 2.7, xl: 0.167 },
      aluminum: { r: 2.7, xl: 0.167 },
      steel: { r: 2.7, xl: 0.210 } },
    { size: '4', material: 'aluminum',
      pvc: { r: 1.7, xl: 0.157 },
      aluminum: { r: 1.7, xl: 0.157 },
      steel: { r: 1.7, xl: 0.197 } },
    { size: '3', material: 'aluminum',
      pvc: { r: 1.31, xl: 0.154 },
      aluminum: { r: 1.31, xl: 0.154 },
      steel: { r: 1.31, xl: 0.194 } },
    { size: '2', material: 'aluminum',
      pvc: { r: 1.05, xl: 0.148 },
      aluminum: { r: 1.05, xl: 0.148 },
      steel: { r: 1.05, xl: 0.187 } },
    { size: '1', material: 'aluminum',
      pvc: { r: 0.82, xl: 0.151 },
      aluminum: { r: 0.82, xl: 0.151 },
      steel: { r: 0.82, xl: 0.187 } },
    { size: '1/0', material: 'aluminum',
      pvc: { r: 0.66, xl: 0.144 },
      aluminum: { r: 0.69, xl: 0.144 },
      steel: { r: 0.72, xl: 0.180 } },
    { size: '2/0', material: 'aluminum',
      pvc: { r: 0.52, xl: 0.141 },
      aluminum: { r: 0.56, xl: 0.141 },
      steel: { r: 0.59, xl: 0.177 } },
    { size: '3/0', material: 'aluminum',
      pvc: { r: 0.43, xl: 0.138 },
      aluminum: { r: 0.46, xl: 0.138 },
      steel: { r: 0.49, xl: 0.171 } },
    { size: '4/0', material: 'aluminum',
      pvc: { r: 0.33, xl: 0.135 },
      aluminum: { r: 0.36, xl: 0.135 },
      steel: { r: 0.39, xl: 0.167 } },
    { size: '250', material: 'aluminum',
      pvc: { r: 0.279, xl: 0.135 },
      aluminum: { r: 0.308, xl: 0.135 },
      steel: { r: 0.341, xl: 0.164 } },
    { size: '300', material: 'aluminum',
      pvc: { r: 0.233, xl: 0.131 },
      aluminum: { r: 0.269, xl: 0.131 },
      steel: { r: 0.299, xl: 0.161 } },
    { size: '350', material: 'aluminum',
      pvc: { r: 0.200, xl: 0.128 },
      aluminum: { r: 0.236, xl: 0.128 },
      steel: { r: 0.269, xl: 0.157 } },
    { size: '400', material: 'aluminum',
      pvc: { r: 0.177, xl: 0.128 },
      aluminum: { r: 0.210, xl: 0.128 },
      steel: { r: 0.243, xl: 0.154 } },
    { size: '500', material: 'aluminum',
      pvc: { r: 0.141, xl: 0.125 },
      aluminum: { r: 0.174, xl: 0.125 },
      steel: { r: 0.203, xl: 0.151 } },
    { size: '600', material: 'aluminum',
      pvc: { r: 0.118, xl: 0.121 },
      aluminum: { r: 0.148, xl: 0.121 },
      steel: { r: 0.180, xl: 0.148 } },
    { size: '750', material: 'aluminum',
      pvc: { r: 0.095, xl: 0.118 },
      aluminum: { r: 0.125, xl: 0.118 },
      steel: { r: 0.155, xl: 0.144 } },
    { size: '1000', material: 'aluminum',
      pvc: { r: 0.075, xl: 0.115 },
      aluminum: { r: 0.102, xl: 0.115 },
      steel: { r: 0.128, xl: 0.141 } },
  ];

  // Group by material
  const copperData = acResistanceData.filter(r => r.material === 'copper');
  const aluminumData = acResistanceData.filter(r => r.material === 'aluminum');

  const [selectedMaterial, setSelectedMaterial] = useState('copper');

  const currentData = selectedMaterial === 'copper' ? copperData : aluminumData;

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return currentData;
    const query = searchTerm.toLowerCase();
    return currentData.filter(row => 
      row.size.toLowerCase().includes(query)
    );
  }, [searchTerm, currentData]);

  const tableColors = {
    headerBg: '#6366f1',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#312e81' : '#e0e7ff',
    subHeaderText: isDarkMode ? '#a5b4fc' : '#3730a3',
    pvcBg: isDarkMode ? '#164e63' : '#cffafe',
    pvcText: isDarkMode ? '#67e8f9' : '#0e7490',
    aluminumBg: isDarkMode ? '#374151' : '#f3f4f6',
    aluminumText: isDarkMode ? '#9ca3af' : '#4b5563',
    steelBg: isDarkMode ? '#1f2937' : '#e5e7eb',
    steelText: isDarkMode ? '#d1d5db' : '#374151',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
  };

  const ConduitButton = ({ label, value, color }) => (
    <TouchableOpacity
      onPress={() => setConduitType(value)}
      style={[
        styles.filterButton,
        {
          backgroundColor: conduitType === value ? color : colors.inputBg,
          borderColor: conduitType === value ? color : colors.border,
        }
      ]}
      activeOpacity={0.7}
    >
      <Text style={[
        styles.filterButtonText,
        { color: conduitType === value ? 'white' : colors.text }
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const MaterialButton = ({ label, value }) => (
    <TouchableOpacity
      onPress={() => setSelectedMaterial(value)}
      style={[
        styles.materialButton,
        {
          backgroundColor: selectedMaterial === value ? tableColors.headerBg : 'transparent',
          borderColor: selectedMaterial === value ? tableColors.headerBg : colors.border,
        }
      ]}
      activeOpacity={0.7}
    >
      <Text style={[
        styles.materialButtonText,
        { color: selectedMaterial === value ? 'white' : colors.text }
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
          <Text style={styles.headerTitle}>Chapter 9, Table 9</Text>
          <Text style={styles.headerSubtitle}>
            AC Resistance and Reactance for 600V Cables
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
            • Effective Z = R cos(θ) + XL sin(θ){'\n'}
            • Values at 75°C (167°F) in ohms per kilometer{'\n'}
            • For 3-phase voltage drop: VD = √3 × I × Z × L{'\n'}
            • For single-phase: VD = 2 × I × Z × L{'\n'}
            • Reactance (XL) higher in steel conduit due to magnetic effects
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Use R for resistive loads (PF=1), use Z for motor loads.
          </Text>
        </View>
      )}

      {/* Material Selector */}
      <View style={[styles.materialSelector, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <Text style={[styles.materialLabel, { color: colors.subtext }]}>Conductor Material:</Text>
        <View style={styles.materialButtons}>
          <MaterialButton label="Copper" value="copper" />
          <MaterialButton label="Aluminum" value="aluminum" />
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.mainBg }]}>
        <View style={[styles.searchInputContainer, { 
          backgroundColor: colors.inputBg,
          borderColor: colors.border 
        }]}>
          <Search size={18} color={colors.subtext} style={styles.searchIcon} />
          <TextInput
            placeholder="Search conductor size..."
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

      {/* Conduit Type Filter */}
      <View style={styles.filterContainer}>
        <Text style={[styles.filterLabel, { color: colors.subtext }]}>Conduit:</Text>
        <ConduitButton label="PVC" value="pvc" color={tableColors.pvcText} />
        <ConduitButton label="Aluminum" value="aluminum" color={tableColors.aluminumText} />
        <ConduitButton label="Steel" value="steel" color={tableColors.steelText} />
      </View>

      {/* Scrollable Table */}
      <ScrollView 
        style={styles.tableScrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tableContainer}>
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Header Row */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Size{'\n'}AWG/kcmil
                </Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Resistance{'\n'}(Ω/km)
                </Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Reactance{'\n'}XL (Ω/km)
                </Text>
              </View>
              <View style={[styles.cell, styles.zCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Impedance Z{'\n'}@ 0.85 PF
                </Text>
              </View>
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => {
              const data = row[conduitType];
              // Calculate Z at 0.85 power factor
              // Z = R*cos(θ) + XL*sin(θ) where cos(θ)=0.85, sin(θ)=0.527
              const z = (data.r * 0.85 + data.xl * 0.527).toFixed(3);
              
              return (
                <View 
                  key={`${row.size}-${row.material}`} 
                  style={[
                    styles.tableRow, 
                    { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                  ]}
                >
                  <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.sizeCellText, { color: tableColors.cellText }]}>{row.size}</Text>
                  </View>
                  <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{data.r}</Text>
                  </View>
                  <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{data.xl}</Text>
                  </View>
                  <View style={[styles.cell, styles.zCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.zCellText, { color: tableColors.headerBg }]}>{z}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Quick Reference Card */}
        <View style={[styles.quickRefCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>Voltage Drop Formulas</Text>
          <View style={[styles.formulaBox, { backgroundColor: tableColors.subHeaderBg }]}>
            <Text style={[styles.formulaText, { color: tableColors.subHeaderText }]}>
              <Text style={styles.bold}>3-Phase:</Text> VD = √3 × I × Z × L / 1000{'\n'}
              <Text style={styles.bold}>1-Phase:</Text> VD = 2 × I × Z × L / 1000{'\n\n'}
              <Text style={styles.formulaNote}>Where: I = current (A), Z = impedance (Ω/km), L = length (m)</Text>
            </Text>
          </View>
          <Text style={[styles.quickRefNote, { color: colors.subtext }]}>
            For purely resistive loads (PF ≈ 1.0), use R instead of Z.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} {selectedMaterial} conductor sizes
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            AC values at 75°C, 60 Hz • Based on NEC 2023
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
    lineHeight: 17,
    marginBottom: 8,
  },
  infoPanelNote: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  materialSelector: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  materialLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginRight: 12,
  },
  materialButtons: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  materialButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  materialButtonText: {
    fontSize: 13,
    fontWeight: '600',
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
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tableScrollView: {
    flex: 1,
  },
  tableContainer: {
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
    minHeight: 48,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  headerCell: {
    paddingVertical: 8,
  },
  sizeCell: {
    width: 80,
  },
  dataCell: {
    flex: 1,
  },
  zCell: {
    flex: 1,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 15,
  },
  sizeCellText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  zCellText: {
    fontSize: 14,
    fontWeight: '700',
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
  formulaBox: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  formulaText: {
    fontSize: 12,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
  },
  formulaNote: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  quickRefNote: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  footer: {
    paddingVertical: 12,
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

export default Table9_9;