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
import { ChevronLeft, Search, X, Info, Shield, Zap } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table250_122 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Table 250.122 - Minimum Size Equipment Grounding Conductors
  const egcData = [
    { ocpd: '15', copper: '14', aluminum: '12' },
    { ocpd: '20', copper: '12', aluminum: '10' },
    { ocpd: '30', copper: '10', aluminum: '8' },
    { ocpd: '40', copper: '10', aluminum: '8' },
    { ocpd: '60', copper: '10', aluminum: '8' },
    { ocpd: '100', copper: '8', aluminum: '6' },
    { ocpd: '200', copper: '6', aluminum: '4' },
    { ocpd: '300', copper: '4', aluminum: '2' },
    { ocpd: '400', copper: '3', aluminum: '1' },
    { ocpd: '500', copper: '2', aluminum: '1/0' },
    { ocpd: '600', copper: '1', aluminum: '2/0' },
    { ocpd: '800', copper: '1/0', aluminum: '3/0' },
    { ocpd: '1000', copper: '2/0', aluminum: '4/0' },
    { ocpd: '1200', copper: '3/0', aluminum: '250' },
    { ocpd: '1600', copper: '4/0', aluminum: '350' },
    { ocpd: '2000', copper: '250', aluminum: '400' },
    { ocpd: '2500', copper: '350', aluminum: '600' },
    { ocpd: '3000', copper: '400', aluminum: '600' },
    { ocpd: '4000', copper: '500', aluminum: '800' },
    { ocpd: '5000', copper: '700', aluminum: '1200' },
    { ocpd: '6000', copper: '800', aluminum: '1200' },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return egcData;
    const query = searchTerm.toLowerCase();
    return egcData.filter(row => 
      row.ocpd.includes(query) ||
      row.copper.toLowerCase().includes(query) ||
      row.aluminum.toLowerCase().includes(query)
    );
  }, [searchTerm]);

  const tableColors = {
    headerBg: '#14b8a6',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#134e4a' : '#ccfbf1',
    subHeaderText: isDarkMode ? '#5eead4' : '#0f766e',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f0fdfa',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    accentText: '#14b8a6',
    highlightBg: isDarkMode ? '#1e3a3a' : '#d1fae5',
  };

  // Common residential/commercial OCPD sizes to highlight
  const commonSizes = ['15', '20', '30', '40', '60', '100', '200'];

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
          <Text style={styles.headerTitle}>Table 250.122</Text>
          <Text style={styles.headerSubtitle}>
            Minimum Size Equipment Grounding Conductors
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
      >
        {/* Info Panel */}
        {showInfo && (
          <View style={[styles.infoPanel, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <View style={styles.infoPanelHeader}>
              <Shield size={20} color={tableColors.accentText} />
              <Text style={[styles.infoPanelTitle, { color: tableColors.accentText }]}>
                Equipment Grounding Conductor (EGC)
              </Text>
            </View>
            <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
              The EGC provides a low-impedance path for fault current back to the source, 
              allowing the overcurrent device to trip quickly during a ground fault.
            </Text>
            <View style={[styles.keyPoint, { backgroundColor: isDarkMode ? '#1f2937' : '#fef3c7' }]}>
              <Text style={[styles.keyPointText, { color: isDarkMode ? '#fcd34d' : '#92400e' }]}>
                <Text style={{ fontWeight: '700' }}>Key Point: </Text>
                EGC size is based on the OCPD rating, NOT the circuit conductor size or load.
              </Text>
            </View>
            <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
              <Text style={{ fontWeight: '600' }}>Note: </Text>
              EGC never needs to be larger than the circuit conductors.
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
              placeholder="Search OCPD rating or wire size..."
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

        {/* Main Table */}
        <View style={styles.tableContainer}>
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Header Row */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.ocpdCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Rating of OCPD{'\n'}Not Exceeding{'\n'}(Amperes)
                </Text>
              </View>
              <View style={[styles.cell, styles.egcCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Copper{'\n'}(AWG/kcmil)
                </Text>
              </View>
              <View style={[styles.cell, styles.egcCell, styles.headerCell, { borderColor: tableColors.cellBorder, borderRightWidth: 0 }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Aluminum{'\n'}(AWG/kcmil)
                </Text>
              </View>
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => {
              const isCommon = commonSizes.includes(row.ocpd);
              return (
                <View 
                  key={row.ocpd} 
                  style={[
                    styles.tableRow, 
                    { backgroundColor: isCommon 
                      ? tableColors.highlightBg 
                      : (index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg) 
                    }
                  ]}
                >
                  <View style={[styles.cell, styles.ocpdCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.ocpdCellText, { color: tableColors.cellText }]}>
                      {row.ocpd}
                      {isCommon && <Text style={{ color: tableColors.accentText }}> ★</Text>}
                    </Text>
                  </View>
                  <View style={[styles.cell, styles.egcCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.egcCellText, { color: tableColors.accentText }]}>{row.copper}</Text>
                  </View>
                  <View style={[styles.cell, styles.egcCell, { borderColor: tableColors.cellBorder, borderRightWidth: 0 }]}>
                    <Text style={[styles.egcCellText, { color: tableColors.accentText }]}>{row.aluminum}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Legend */}
        <View style={[styles.legendCard, { backgroundColor: tableColors.highlightBg, borderColor: tableColors.accentText }]}>
          <Text style={[styles.legendText, { color: tableColors.accentText }]}>
            ★ Common residential/commercial circuit sizes highlighted
          </Text>
        </View>

        {/* When to Increase EGC */}
        <View style={[styles.increaseCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.increaseTitle, { color: colors.text }]}>
            When to Increase EGC Size
          </Text>
          <Text style={[styles.increaseText, { color: colors.subtext }]}>
            Per 250.122(B), if ungrounded conductors are increased in size for{' '}
            <Text style={{ fontWeight: '700' }}>voltage drop</Text>, the EGC must be 
            increased proportionally based on circular mil area.
          </Text>
          <View style={[styles.formulaBox, { backgroundColor: isDarkMode ? '#1f2937' : '#f0f9ff' }]}>
            <Text style={[styles.formulaTitle, { color: colors.text }]}>Formula:</Text>
            <Text style={[styles.formulaText, { color: tableColors.accentText }]}>
              New EGC = Table EGC × (Selected conductor cmil ÷ Minimum conductor cmil)
            </Text>
          </View>
          <Text style={[styles.increaseNote, { color: colors.subtext }]}>
            <Text style={{ fontWeight: '600' }}>Note: </Text>
            Do NOT increase EGC when conductors are upsized for ambient temperature 
            correction or conductor fill adjustment factors (NEC 2020+).
          </Text>
        </View>

        {/* Parallel Conductors */}
        <View style={[styles.parallelCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={styles.parallelHeader}>
            <Zap size={18} color="#f59e0b" />
            <Text style={[styles.parallelTitle, { color: colors.text }]}>
              Parallel Conductors - 250.122(F)
            </Text>
          </View>
          <Text style={[styles.parallelText, { color: colors.subtext }]}>
            When conductors are run in parallel in multiple raceways, a{' '}
            <Text style={{ fontWeight: '700' }}>full-sized EGC</Text> must be installed 
            in each raceway, sized based on the total circuit OCPD rating.
          </Text>
        </View>

        {/* Quick Reference */}
        <View style={[styles.quickRefCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>
            Quick Reference - Residential
          </Text>
          <View style={styles.quickRefGrid}>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefBreaker, { color: colors.subtext }]}>15A</Text>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#14 Cu</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefBreaker, { color: colors.subtext }]}>20A</Text>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#12 Cu</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefBreaker, { color: colors.subtext }]}>30A</Text>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#10 Cu</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefBreaker, { color: colors.subtext }]}>50A</Text>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#10 Cu</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefBreaker, { color: colors.subtext }]}>100A</Text>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#8 Cu</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefBreaker, { color: colors.subtext }]}>200A</Text>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#6 Cu</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {egcData.length} OCPD ratings
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Based on NEC 2023. Always verify with your local code edition.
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
  infoPanel: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  infoPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  infoPanelTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoPanelText: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  keyPoint: {
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
  },
  keyPointText: {
    fontSize: 12,
    lineHeight: 17,
  },
  infoPanelNote: {
    fontSize: 11,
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
  tableContainer: {
    paddingHorizontal: 12,
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
  },
  headerRow: {
    minHeight: 60,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  headerCell: {
    paddingVertical: 10,
  },
  ocpdCell: {
    flex: 1,
  },
  egcCell: {
    flex: 1,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 15,
  },
  ocpdCellText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  egcCellText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  legendCard: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 6,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  legendText: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  increaseCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  increaseTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  increaseText: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  formulaBox: {
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
  },
  formulaTitle: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  formulaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  increaseNote: {
    fontSize: 11,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  parallelCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  parallelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  parallelTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  parallelText: {
    fontSize: 12,
    lineHeight: 18,
  },
  quickRefCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  quickRefTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  quickRefGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickRefItem: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  quickRefBreaker: {
    fontSize: 13,
    marginBottom: 2,
  },
  quickRefWire: {
    fontSize: 14,
    fontWeight: '700',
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

export default Table250_122;