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
import { ChevronLeft, Info, Search, X } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table310_15_B_1 = ({ isDarkMode = false, onBack }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const colors = getColors(isDarkMode);

  // Temperature correction factors data from NEC Table 310.15(B)(1)
  const correctionData = [
    { tempC: '10 or less', tempF: '50 or less', col60: 1.29, col75: 1.20, col90: 1.15 },
    { tempC: '11-15', tempF: '51-59', col60: 1.22, col75: 1.15, col90: 1.12 },
    { tempC: '16-20', tempF: '60-68', col60: 1.15, col75: 1.11, col90: 1.08 },
    { tempC: '21-25', tempF: '69-77', col60: 1.08, col75: 1.05, col90: 1.04 },
    { tempC: '26-30', tempF: '78-86', col60: 1.00, col75: 1.00, col90: 1.00 },
    { tempC: '31-35', tempF: '87-95', col60: 0.91, col75: 0.94, col90: 0.96 },
    { tempC: '36-40', tempF: '96-104', col60: 0.82, col75: 0.88, col90: 0.91 },
    { tempC: '41-45', tempF: '105-113', col60: 0.71, col75: 0.82, col90: 0.87 },
    { tempC: '46-50', tempF: '114-122', col60: 0.58, col75: 0.75, col90: 0.82 },
    { tempC: '51-55', tempF: '123-131', col60: 0.41, col75: 0.67, col90: 0.76 },
    { tempC: '56-60', tempF: '132-140', col60: '—', col75: 0.58, col90: 0.71 },
    { tempC: '61-65', tempF: '141-149', col60: '—', col75: 0.47, col90: 0.65 },
    { tempC: '66-70', tempF: '150-158', col60: '—', col75: 0.33, col90: 0.58 },
    { tempC: '71-75', tempF: '159-167', col60: '—', col75: '—', col90: 0.50 },
    { tempC: '76-80', tempF: '168-176', col60: '—', col75: '—', col90: 0.41 },
    { tempC: '81-85', tempF: '177-185', col60: '—', col75: '—', col90: 0.29 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return correctionData;
    const term = searchTerm.toLowerCase();
    return correctionData.filter(row => 
      row.tempC.toLowerCase().includes(term) ||
      row.tempF.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  const tableColors = {
    headerBg: '#ef4444',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#4a2828' : '#fee2e2',
    subHeaderText: isDarkMode ? '#fca5a5' : '#991b1b',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#fef2f2',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    accentText: '#ef4444',
    baseRowBg: isDarkMode ? '#1e3a2e' : '#dcfce7',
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
          <Text style={styles.headerTitle}>Table 310.15(B)(1)</Text>
          <Text style={styles.headerSubtitle}>
            Ambient Temperature Correction Factors Based on 30°C (86°F)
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

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Info Panel */}
        {showInfo && (
          <View style={[styles.infoPanel, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.infoPanelTitle, { color: tableColors.accentText }]}>
              When to Apply This Table
            </Text>
            <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
              For ambient temperatures other than 30°C (86°F), multiply the allowable 
              ampacity from Table 310.16 by the appropriate correction factor from this table.
            </Text>
            <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
              <Text style={{ fontWeight: '700' }}>Note: </Text>
              At 30°C (86°F) the correction factor is 1.00 (no correction needed). 
              For temperatures below 30°C, ampacity increases. For temperatures above 30°C, ampacity decreases.
            </Text>
          </View>
        )}

        {/* Search Bar */}
        <View style={[styles.searchContainer, { 
          backgroundColor: colors.inputBg,
          borderColor: colors.border 
        }]}>
          <Search size={18} color={colors.subtext} style={styles.searchIcon} />
          <TextInput
            placeholder="Search temperature..."
            placeholderTextColor={colors.subtext}
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={[styles.searchInput, { color: colors.text }]}
            keyboardType="numeric"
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

        {/* Main Table */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Table Header Row 1 - Temperature Rating Label */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.tempCellWide, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Ambient{'\n'}Temperature
                </Text>
              </View>
              <View style={[styles.cell, styles.factorGroupCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Temperature Rating of Conductor
                </Text>
              </View>
            </View>

            {/* Table Header Row 2 - Column Labels */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.tempCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>°C</Text>
              </View>
              <View style={[styles.cell, styles.tempCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>°F</Text>
              </View>
              <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>60°C{'\n'}(140°F)</Text>
              </View>
              <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>75°C{'\n'}(167°F)</Text>
              </View>
              <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>90°C{'\n'}(194°F)</Text>
              </View>
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => {
              const isBaseRow = row.tempC === '26-30';
              return (
                <View 
                  key={row.tempC} 
                  style={[
                    styles.tableRow, 
                    { backgroundColor: isBaseRow 
                      ? tableColors.baseRowBg 
                      : (index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg) 
                    }
                  ]}
                >
                  <View style={[styles.cell, styles.tempCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.tempText, { color: tableColors.cellText }]}>{row.tempC}</Text>
                  </View>
                  <View style={[styles.cell, styles.tempCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.tempText, { color: tableColors.cellText }]}>{row.tempF}</Text>
                  </View>
                  <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[
                      styles.factorText, 
                      { color: row.col60 === '—' ? colors.subtext : (isBaseRow ? '#166534' : tableColors.cellText) }
                    ]}>
                      {row.col60}
                    </Text>
                  </View>
                  <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[
                      styles.factorText, 
                      { color: row.col75 === '—' ? colors.subtext : (isBaseRow ? '#166534' : tableColors.cellText) }
                    ]}>
                      {row.col75}
                    </Text>
                  </View>
                  <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[
                      styles.factorText, 
                      { color: row.col90 === '—' ? colors.subtext : (isBaseRow ? '#166534' : tableColors.cellText) }
                    ]}>
                      {row.col90}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Legend */}
        <View style={[styles.legendCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={styles.legendRow}>
            <View style={[styles.legendColor, { backgroundColor: tableColors.baseRowBg }]} />
            <Text style={[styles.legendText, { color: colors.subtext }]}>
              Base temperature (30°C / 86°F) - No correction needed
            </Text>
          </View>
          <View style={styles.legendRow}>
            <Text style={[styles.legendDash, { color: colors.subtext }]}>—</Text>
            <Text style={[styles.legendText, { color: colors.subtext }]}>
              Not permitted for this conductor temperature rating
            </Text>
          </View>
        </View>

        {/* Example Calculation */}
        <View style={[styles.exampleCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.exampleTitle, { color: colors.text }]}>
            Example Calculation
          </Text>
          <Text style={[styles.exampleText, { color: colors.subtext }]}>
            <Text style={{ fontWeight: '700' }}>Given: </Text>
            10 AWG THHN copper in an attic with 45°C (113°F) ambient temperature
          </Text>
          <View style={[styles.exampleCalc, { backgroundColor: isDarkMode ? '#1f2937' : '#f3f4f6' }]}>
            <Text style={[styles.calcText, { color: colors.text }]}>
              Base ampacity (90°C column): <Text style={{ fontWeight: '700', color: tableColors.accentText }}>40A</Text>
            </Text>
            <Text style={[styles.calcText, { color: colors.text }]}>
              Correction factor (41-45°C, 90°C): <Text style={{ fontWeight: '700', color: tableColors.accentText }}>0.87</Text>
            </Text>
            <Text style={[styles.calcText, { color: colors.text }]}>
              Corrected ampacity: 40A × 0.87 = <Text style={{ fontWeight: '700', color: tableColors.accentText }}>34.8A</Text>
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Based on NEC 2023. Always verify with your local code edition.
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Scroll horizontally to see all columns →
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 12,
  },
  infoPanel: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  infoPanelTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  infoPanelText: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  infoPanelNote: {
    fontSize: 12,
    lineHeight: 17,
    fontStyle: 'italic',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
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
    paddingBottom: 8,
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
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
  tempCell: {
    width: 70,
  },
  tempCellWide: {
    width: 140,
  },
  factorCell: {
    width: 70,
  },
  factorGroupCell: {
    width: 210,
    borderRightWidth: 0,
  },
  headerCellText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 16,
  },
  subHeaderText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  tempText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  factorText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  legendCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 10,
  },
  legendDash: {
    width: 20,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginRight: 10,
  },
  legendText: {
    fontSize: 12,
    flex: 1,
  },
  exampleCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  exampleTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  exampleText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
  },
  exampleCalc: {
    borderRadius: 6,
    padding: 12,
  },
  calcText: {
    fontSize: 13,
    lineHeight: 22,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  footerNote: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

export default Table310_15_B_1;