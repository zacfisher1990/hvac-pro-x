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
import { ChevronLeft, Search, X, Info, Shield, AlertTriangle } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table250_66 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Table 250.66 - Grounding Electrode Conductor for Alternating-Current Systems
  const gecData = [
    { 
      serviceSize: '2 or smaller', 
      serviceSizeAl: '1/0 or smaller',
      gecCopper: '8', 
      gecAluminum: '6' 
    },
    { 
      serviceSize: '1 or 1/0', 
      serviceSizeAl: '2/0 or 3/0',
      gecCopper: '6', 
      gecAluminum: '4' 
    },
    { 
      serviceSize: '2/0 or 3/0', 
      serviceSizeAl: '4/0 or 250',
      gecCopper: '4', 
      gecAluminum: '2' 
    },
    { 
      serviceSize: 'Over 3/0 through 350', 
      serviceSizeAl: 'Over 250 through 500',
      gecCopper: '2', 
      gecAluminum: '1/0' 
    },
    { 
      serviceSize: 'Over 350 through 600', 
      serviceSizeAl: 'Over 500 through 900',
      gecCopper: '1/0', 
      gecAluminum: '3/0' 
    },
    { 
      serviceSize: 'Over 600 through 1100', 
      serviceSizeAl: 'Over 900 through 1750',
      gecCopper: '2/0', 
      gecAluminum: '4/0' 
    },
    { 
      serviceSize: 'Over 1100', 
      serviceSizeAl: 'Over 1750',
      gecCopper: '3/0', 
      gecAluminum: '250' 
    },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return gecData;
    const query = searchTerm.toLowerCase();
    return gecData.filter(row => 
      row.serviceSize.toLowerCase().includes(query) ||
      row.serviceSizeAl.toLowerCase().includes(query) ||
      row.gecCopper.toLowerCase().includes(query) ||
      row.gecAluminum.toLowerCase().includes(query)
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
          <Text style={styles.headerTitle}>Table 250.66</Text>
          <Text style={styles.headerSubtitle}>
            Grounding Electrode Conductor for AC Systems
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
                Grounding Electrode Conductor (GEC)
              </Text>
            </View>
            <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
              The GEC connects the grounded conductor or equipment to the grounding electrode 
              system. Size is based on the largest ungrounded service-entrance conductor.
            </Text>
            <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
              For parallel conductors, calculate the total equivalent circular mil area 
              before using this table.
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

        {/* Main Table */}
        <View style={styles.tableContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            contentContainerStyle={styles.horizontalScrollContent}
          >
            <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
              {/* Header Row 1 */}
              <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
                <View style={[styles.cell, styles.serviceHeaderCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                    Size of Largest Ungrounded{'\n'}Service-Entrance Conductor or{'\n'}Equivalent Area for Parallel{'\n'}Conductors (AWG/kcmil)
                  </Text>
                </View>
                <View style={[styles.cell, styles.gecHeaderCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                    Size of Grounding{'\n'}Electrode Conductor{'\n'}(AWG/kcmil)
                  </Text>
                </View>
              </View>

              {/* Header Row 2 - Material Labels */}
              <View style={[styles.tableRow, styles.materialRow, { backgroundColor: tableColors.headerBg }]}>
                <View style={[styles.cell, styles.serviceCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                  <Text style={[styles.materialText, { color: tableColors.headerText }]}>Copper</Text>
                </View>
                <View style={[styles.cell, styles.serviceCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                  <Text style={[styles.materialText, { color: tableColors.headerText }]}>Aluminum or{'\n'}Copper-Clad Al</Text>
                </View>
                <View style={[styles.cell, styles.gecCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                  <Text style={[styles.materialText, { color: tableColors.headerText }]}>Copper</Text>
                </View>
                <View style={[styles.cell, styles.gecCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                  <Text style={[styles.materialText, { color: tableColors.headerText }]}>Aluminum or{'\n'}Copper-Clad Al</Text>
                </View>
              </View>

              {/* Data Rows */}
              {filteredData.map((row, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.tableRow, 
                    { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                  ]}
                >
                  <View style={[styles.cell, styles.serviceCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.serviceCellText, { color: tableColors.cellText }]}>{row.serviceSize}</Text>
                  </View>
                  <View style={[styles.cell, styles.serviceCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.serviceCellText, { color: tableColors.cellText }]}>{row.serviceSizeAl}</Text>
                  </View>
                  <View style={[styles.cell, styles.gecCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.gecCellText, { color: tableColors.accentText }]}>{row.gecCopper}</Text>
                  </View>
                  <View style={[styles.cell, styles.gecCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.gecCellText, { color: tableColors.accentText }]}>{row.gecAluminum}</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Important Exceptions */}
        <View style={[styles.exceptionsCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={styles.exceptionsHeader}>
            <AlertTriangle size={18} color="#f59e0b" />
            <Text style={[styles.exceptionsTitle, { color: colors.text }]}>
              Important Exceptions
            </Text>
          </View>

          <View style={[styles.exceptionItem, { backgroundColor: isDarkMode ? '#1f2937' : '#fef3c7' }]}>
            <Text style={[styles.exceptionLabel, { color: '#d97706' }]}>250.66(A) - Rod, Pipe, or Plate Electrodes</Text>
            <Text style={[styles.exceptionText, { color: colors.subtext }]}>
              GEC to ground rods, pipes, or plates is never required to be larger than{' '}
              <Text style={{ fontWeight: '700', color: tableColors.accentText }}>6 AWG copper</Text> or{' '}
              <Text style={{ fontWeight: '700', color: tableColors.accentText }}>4 AWG aluminum</Text>
            </Text>
          </View>

          <View style={[styles.exceptionItem, { backgroundColor: isDarkMode ? '#1f2937' : '#dbeafe' }]}>
            <Text style={[styles.exceptionLabel, { color: '#2563eb' }]}>250.66(B) - Concrete-Encased Electrodes (Ufer)</Text>
            <Text style={[styles.exceptionText, { color: colors.subtext }]}>
              GEC to concrete-encased electrode is never required to be larger than{' '}
              <Text style={{ fontWeight: '700', color: tableColors.accentText }}>4 AWG copper</Text>
            </Text>
          </View>

          <View style={[styles.exceptionItem, { backgroundColor: isDarkMode ? '#1f2937' : '#dcfce7' }]}>
            <Text style={[styles.exceptionLabel, { color: '#16a34a' }]}>250.66(C) - Ground Rings</Text>
            <Text style={[styles.exceptionText, { color: colors.subtext }]}>
              GEC to ground ring is never required to be larger than the ground ring conductor 
              (minimum 2 AWG copper, 20 ft, buried 30" deep)
            </Text>
          </View>
        </View>

        {/* Quick Reference */}
        <View style={[styles.quickRefCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>
            Quick Reference - Common Services
          </Text>
          
          <View style={styles.quickRefRow}>
            <Text style={[styles.quickRefService, { color: colors.subtext }]}>100A Service (1/0 Cu)</Text>
            <Text style={[styles.quickRefGec, { color: tableColors.accentText }]}>→ 6 AWG Cu GEC</Text>
          </View>
          <View style={styles.quickRefRow}>
            <Text style={[styles.quickRefService, { color: colors.subtext }]}>200A Service (3/0 Cu)</Text>
            <Text style={[styles.quickRefGec, { color: tableColors.accentText }]}>→ 4 AWG Cu GEC</Text>
          </View>
          <View style={styles.quickRefRow}>
            <Text style={[styles.quickRefService, { color: colors.subtext }]}>400A Service (500 kcmil Cu)</Text>
            <Text style={[styles.quickRefGec, { color: tableColors.accentText }]}>→ 1/0 AWG Cu GEC</Text>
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
    marginBottom: 6,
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
  horizontalScrollContent: {
    paddingBottom: 8,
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
    minHeight: 70,
  },
  materialRow: {
    minHeight: 44,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  serviceHeaderCell: {
    width: 220,
  },
  gecHeaderCell: {
    width: 160,
  },
  serviceCell: {
    width: 110,
  },
  gecCell: {
    width: 80,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 15,
  },
  materialText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },
  serviceCellText: {
    fontSize: 12,
    textAlign: 'center',
  },
  gecCellText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  exceptionsCard: {
    marginHorizontal: 12,
    marginTop: 16,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  exceptionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  exceptionsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  exceptionItem: {
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
  },
  exceptionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  exceptionText: {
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
    marginBottom: 10,
  },
  quickRefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  quickRefService: {
    fontSize: 13,
  },
  quickRefGec: {
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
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

export default Table250_66;