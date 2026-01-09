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

const Table430_247 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // NEC Table 430.247 - Full-Load Current in Amperes, Direct-Current Motors
  // Armature Voltage Rating
  const dcMotorData = [
    { hp: '1/4', v90: 4.0, v120: 3.1, v180: 2.0, v240: 1.6, v500: '—', v550: '—' },
    { hp: '1/3', v90: 5.2, v120: 4.1, v180: 2.6, v240: 2.0, v500: '—', v550: '—' },
    { hp: '1/2', v90: 6.8, v120: 5.4, v180: 3.4, v240: 2.7, v500: '—', v550: '—' },
    { hp: '3/4', v90: 9.6, v120: 7.6, v180: 4.8, v240: 3.8, v500: '—', v550: '—' },
    { hp: '1', v90: 12.2, v120: 9.5, v180: 6.1, v240: 4.7, v500: '—', v550: '—' },
    { hp: '1-1/2', v90: '—', v120: 13.2, v180: 8.3, v240: 6.6, v500: '—', v550: '—' },
    { hp: '2', v90: '—', v120: 17, v180: 10.8, v240: 8.5, v500: '—', v550: '—' },
    { hp: '3', v90: '—', v120: 25, v180: 16, v240: 12.2, v500: '—', v550: '—' },
    { hp: '5', v90: '—', v120: 40, v180: 27, v240: 20, v500: '—', v550: '—' },
    { hp: '7-1/2', v90: '—', v120: 58, v180: '—', v240: 29, v500: 13.6, v550: 12.2 },
    { hp: '10', v90: '—', v120: 76, v180: '—', v240: 38, v500: 18, v550: 16 },
    { hp: '15', v90: '—', v120: '—', v180: '—', v240: 55, v500: 27, v550: 24 },
    { hp: '20', v90: '—', v120: '—', v180: '—', v240: 72, v500: 34, v550: 31 },
    { hp: '25', v90: '—', v120: '—', v180: '—', v240: 89, v500: 43, v550: 38 },
    { hp: '30', v90: '—', v120: '—', v180: '—', v240: 106, v500: 51, v550: 46 },
    { hp: '40', v90: '—', v120: '—', v180: '—', v240: 140, v500: 67, v550: 61 },
    { hp: '50', v90: '—', v120: '—', v180: '—', v240: 173, v500: 83, v550: 75 },
    { hp: '60', v90: '—', v120: '—', v180: '—', v240: 206, v500: 99, v550: 90 },
    { hp: '75', v90: '—', v120: '—', v180: '—', v240: 255, v500: 123, v550: 111 },
    { hp: '100', v90: '—', v120: '—', v180: '—', v240: 341, v500: 164, v550: 148 },
    { hp: '125', v90: '—', v120: '—', v180: '—', v240: 425, v500: 205, v550: 185 },
    { hp: '150', v90: '—', v120: '—', v180: '—', v240: 506, v500: 246, v550: 222 },
    { hp: '200', v90: '—', v120: '—', v180: '—', v240: 675, v500: 330, v550: 294 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return dcMotorData;
    const query = searchTerm.toLowerCase();
    return dcMotorData.filter(row => 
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
          <Text style={styles.headerTitle}>Table 430.247</Text>
          <Text style={styles.headerSubtitle}>
            Full-Load Current - Direct-Current Motors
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
            • These are full-load currents for DC motors at rated voltage{'\n'}
            • Current values are for motors running at base speed{'\n'}
            • Use these values for sizing conductors and protection{'\n'}
            • For 230V motors, use 240V column values
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Per NEC 430.247 - Use nameplate current if available.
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
            {/* Header Row 1 - Title */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.hpCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              <View style={[styles.cell, styles.voltageGroupHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.groupHeaderText, { color: tableColors.subHeaderText }]}>
                  Armature Voltage Rating
                </Text>
              </View>
            </View>

            {/* Header Row 2 - Voltage Values */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.hpCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>HP</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>90V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>120V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>180V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>240V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>500V</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.voltageText, { color: tableColors.subHeaderText }]}>550V</Text>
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
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v90}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v120}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v180}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v240}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v500}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.v550}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {dcMotorData.length} motor sizes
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
    minHeight: 40,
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
    paddingVertical: 10,
  },
  hpCell: {
    width: 60,
  },
  dataCell: {
    width: 55,
  },
  voltageGroupHeader: {
    width: 330, // 6 data cells
  },
  headerCellText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  groupHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  voltageText: {
    fontSize: 11,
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

export default Table430_247;