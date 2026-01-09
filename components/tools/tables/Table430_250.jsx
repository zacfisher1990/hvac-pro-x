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

const Table430_250 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // NEC Table 430.250 - Full-Load Current, Three-Phase AC Motors
  // Induction Type, Squirrel Cage and Wound Rotor (Amperes)
  const threePhaseMotorData = [
    { hp: '1/2', v115: 4.4, v200: 2.5, v208: 2.4, v230: 2.2, v460: 1.1, v575: 0.9 },
    { hp: '3/4', v115: 6.4, v200: 3.7, v208: 3.5, v230: 3.2, v460: 1.6, v575: 1.3 },
    { hp: '1', v115: 8.4, v200: 4.8, v208: 4.6, v230: 4.2, v460: 2.1, v575: 1.7 },
    { hp: '1-1/2', v115: 12, v200: 6.9, v208: 6.6, v230: 6.0, v460: 3.0, v575: 2.4 },
    { hp: '2', v115: 13.6, v200: 7.8, v208: 7.5, v230: 6.8, v460: 3.4, v575: 2.7 },
    { hp: '3', v115: '—', v200: 11, v208: 10.6, v230: 9.6, v460: 4.8, v575: 3.9 },
    { hp: '5', v115: '—', v200: 17.5, v208: 16.7, v230: 15.2, v460: 7.6, v575: 6.1 },
    { hp: '7-1/2', v115: '—', v200: 25.3, v208: 24.2, v230: 22, v460: 11, v575: 9 },
    { hp: '10', v115: '—', v200: 32.2, v208: 30.8, v230: 28, v460: 14, v575: 11 },
    { hp: '15', v115: '—', v200: 48.3, v208: 46.2, v230: 42, v460: 21, v575: 17 },
    { hp: '20', v115: '—', v200: 62.1, v208: 59.4, v230: 54, v460: 27, v575: 22 },
    { hp: '25', v115: '—', v200: 78.2, v208: 74.8, v230: 68, v460: 34, v575: 27 },
    { hp: '30', v115: '—', v200: 92, v208: 88, v230: 80, v460: 40, v575: 32 },
    { hp: '40', v115: '—', v200: 120, v208: 114, v230: 104, v460: 52, v575: 41 },
    { hp: '50', v115: '—', v200: 150, v208: 143, v230: 130, v460: 65, v575: 52 },
    { hp: '60', v115: '—', v200: 177, v208: 169, v230: 154, v460: 77, v575: 62 },
    { hp: '75', v115: '—', v200: 221, v208: 211, v230: 192, v460: 96, v575: 77 },
    { hp: '100', v115: '—', v200: 285, v208: 273, v230: 248, v460: 124, v575: 99 },
    { hp: '125', v115: '—', v200: 359, v208: 343, v230: 312, v460: 156, v575: 125 },
    { hp: '150', v115: '—', v200: 414, v208: 396, v230: 360, v460: 180, v575: 144 },
    { hp: '200', v115: '—', v200: 552, v208: 528, v230: 480, v460: 240, v575: 192 },
    { hp: '250', v115: '—', v200: '—', v208: '—', v230: 602, v460: 301, v575: 242 },
    { hp: '300', v115: '—', v200: '—', v208: '—', v230: 720, v460: 361, v575: 289 },
    { hp: '350', v115: '—', v200: '—', v208: '—', v230: 842, v460: 414, v575: 336 },
    { hp: '400', v115: '—', v200: '—', v208: '—', v230: 954, v460: 477, v575: 382 },
    { hp: '450', v115: '—', v200: '—', v208: '—', v230: 1068, v460: 515, v575: 412 },
    { hp: '500', v115: '—', v200: '—', v208: '—', v230: 1180, v460: 590, v575: 472 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return threePhaseMotorData;
    const query = searchTerm.toLowerCase();
    return threePhaseMotorData.filter(row => 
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
          <Text style={styles.headerTitle}>Table 430.250</Text>
          <Text style={styles.headerSubtitle}>
            Full-Load Current - Three-Phase AC Motors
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
            • Induction type: squirrel cage and wound rotor motors{'\n'}
            • For 208V, use 200V values × 1.06{'\n'}
            • For 440-480V, use 460V column{'\n'}
            • For 550-600V, use 575V column{'\n'}
            • Synchronous motors: see Table 430.250 notes
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Per NEC 430.250 - Always use nameplate current if available.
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

      {/* Scrollable Table */}
      <ScrollView 
        style={styles.tableScrollView}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.horizontalScrollContent}
        >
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
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>460V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>575V</Text>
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
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v460}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v575}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Quick Reference Card */}
        <View style={[styles.quickRefCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>Common 3-Phase Values (460V)</Text>
          <View style={styles.quickRefGrid}>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>5 HP</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>7.6 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>10 HP</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>14 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>25 HP</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>34 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>50 HP</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>65 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>100 HP</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>124 A</Text>
            </View>
            <View style={[styles.quickRefItem, { backgroundColor: tableColors.highlightBg }]}>
              <Text style={[styles.quickRefLabel, { color: tableColors.subHeaderText }]}>200 HP</Text>
              <Text style={[styles.quickRefValue, { color: tableColors.subHeaderText }]}>240 A</Text>
            </View>
          </View>
        </View>

        {/* Motor Circuit Sizing Note */}
        <View style={[styles.noteCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.noteTitle, { color: colors.text }]}>Motor Circuit Sizing</Text>
          <View style={[styles.formulaBox, { backgroundColor: tableColors.highlightBg }]}>
            <Text style={[styles.formulaText, { color: tableColors.subHeaderText }]}>
              <Text style={styles.bold}>Conductors:</Text> FLC × 1.25{'\n'}
              <Text style={styles.bold}>Overload:</Text> FLC × 1.15 to 1.25{'\n'}
              <Text style={styles.bold}>Short-Circuit Protection:</Text> See Table 430.52
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {threePhaseMotorData.length} motor sizes
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Current in Amperes • Scroll horizontally →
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
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  headerCell: {
    paddingVertical: 12,
  },
  hpCell: {
    width: 60,
  },
  dataCell: {
    width: 55,
  },
  headerCellText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  voltageText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  hpCellText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 13,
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
    width: '31%',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  quickRefLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  quickRefValue: {
    fontSize: 16,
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
    marginBottom: 10,
  },
  formulaBox: {
    borderRadius: 8,
    padding: 12,
  },
  formulaText: {
    fontSize: 13,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '700',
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

export default Table430_250;