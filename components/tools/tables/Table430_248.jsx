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

const Table430_248 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // NEC Table 430.248 - Full-Load Currents in Amperes, Single-Phase AC Motors
  const singlePhaseMotorData = [
    { hp: '1/6', v115: 4.4, v200: 2.5, v208: 2.4, v230: 2.2 },
    { hp: '1/4', v115: 5.8, v200: 3.3, v208: 3.2, v230: 2.9 },
    { hp: '1/3', v115: 7.2, v200: 4.1, v208: 4.0, v230: 3.6 },
    { hp: '1/2', v115: 9.8, v200: 5.6, v208: 5.4, v230: 4.9 },
    { hp: '3/4', v115: 13.8, v200: 7.9, v208: 7.6, v230: 6.9 },
    { hp: '1', v115: 16, v200: 9.2, v208: 8.8, v230: 8 },
    { hp: '1-1/2', v115: 20, v200: 11.5, v208: 11, v230: 10 },
    { hp: '2', v115: 24, v200: 13.8, v208: 13.2, v230: 12 },
    { hp: '3', v115: 34, v200: 19.6, v208: 18.7, v230: 17 },
    { hp: '5', v115: 56, v200: 32.2, v208: 30.8, v230: 28 },
    { hp: '7-1/2', v115: 80, v200: 46, v208: 44, v230: 40 },
    { hp: '10', v115: 100, v200: 57.5, v208: 55, v230: 50 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return singlePhaseMotorData;
    const query = searchTerm.toLowerCase();
    return singlePhaseMotorData.filter(row => 
      row.hp.toLowerCase().includes(query)
    );
  }, [searchTerm]);

  const tableColors = {
    headerBg: '#f59e0b',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#78350f' : '#fef3c7',
    subHeaderText: isDarkMode ? '#fcd34d' : '#92400e',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#fffbeb',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    highlightBg: isDarkMode ? '#78350f' : '#fef3c7',
  };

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
          <Text style={styles.headerTitle}>Table 430.248</Text>
          <Text style={styles.headerSubtitle}>
            Full-Load Current - Single-Phase AC Motors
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
            • Values for motors running at usual speeds with normal torque{'\n'}
            • Motors with lower speeds or high torque may have higher current{'\n'}
            • Multispeed motors: use highest FLC rating{'\n'}
            • For 110-120V, use 115V column{'\n'}
            • For 220-240V, use 230V column
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Per NEC 430.248 - Always use nameplate current if available.
          </Text>
        </View>
      )}

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.mainBg }]}>
        <View style={[styles.searchInputContainer, { 
          backgroundColor: colors.inputBg,
          borderColor: colors.border 
        }]}>
          <Search size={18} color={colors.subtext} style={styles.searchIcon} />
          <TextInput
            placeholder="Search horsepower..."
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
        style={styles.tableScrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tableContainer}>
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Header Row */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.hpCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>HP</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>115V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>200V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>208V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>230V</Text>
              </View>
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => (
              <View 
                key={row.hp} 
                style={[
                  styles.tableRow, 
                  { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                ]}
              >
                <View style={[styles.cell, styles.hpCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.hpCellText, { color: tableColors.subHeaderText }]}>{row.hp}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v115}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v200}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v208}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v230}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Reference Card */}
        <View style={[styles.quickRefCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>Common Values</Text>
          <View style={styles.quickRefGrid}>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>1 HP @ 115V</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>16 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>1 HP @ 230V</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>8 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>5 HP @ 230V</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>28 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>10 HP @ 230V</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>50 A</Text>
            </View>
          </View>
        </View>

        {/* Conductor Sizing Note */}
        <View style={[styles.noteCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.noteTitle, { color: colors.text }]}>Conductor Sizing</Text>
          <Text style={[styles.noteText, { color: colors.subtext }]}>
            Per NEC 430.22, branch circuit conductors must be sized at minimum 125% of motor FLC.
          </Text>
          <View style={[styles.formulaBox, { backgroundColor: tableColors.highlightBg }]}>
            <Text style={[styles.formulaText, { color: tableColors.subHeaderText }]}>
              Min. Conductor Ampacity = FLC × 1.25
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {singlePhaseMotorData.length} motor sizes
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Current in Amperes • Based on NEC 2023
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
    minHeight: 44,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  headerCell: {
    paddingVertical: 12,
  },
  hpCell: {
    width: 70,
  },
  dataCell: {
    flex: 1,
  },
  headerCellText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  voltageText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  hpCellText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  quickRefCard: {
    marginHorizontal: 12,
    marginTop: 16,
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
    fontSize: 11,
    fontWeight: '500',
  },
  quickRefValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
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
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  formulaBox: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  formulaText: {
    fontSize: 14,
    fontWeight: '600',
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

export default Table430_248;