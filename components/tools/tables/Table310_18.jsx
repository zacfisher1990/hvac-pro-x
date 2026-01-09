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
import { ChevronLeft, Search, X, Info, Flame } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table310_18 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Table 310.18 - Ampacities of Insulated Conductors Rated Up to and Including 2000 Volts
  // 150°C Through 250°C (302°F Through 482°F)
  // Not More Than Three Current-Carrying Conductors in Raceway or Cable
  // Based on Ambient Air Temperature of 40°C (104°F)
  const ampacityData = [
    // Nickel or Nickel-Coated Copper
    { size: '14', type: 'nickel', temp150: 31, temp200: 38, temp250: 45 },
    { size: '12', type: 'nickel', temp150: 40, temp200: 50, temp250: 59 },
    { size: '10', type: 'nickel', temp150: 53, temp200: 67, temp250: 79 },
    { size: '8', type: 'nickel', temp150: 71, temp200: 90, temp250: 107 },
    { size: '6', type: 'nickel', temp150: 94, temp200: 119, temp250: 142 },
    { size: '4', type: 'nickel', temp150: 123, temp200: 156, temp250: 186 },
    { size: '3', type: 'nickel', temp150: 141, temp200: 180, temp250: 214 },
    { size: '2', type: 'nickel', temp150: 162, temp200: 207, temp250: 245 },
    { size: '1', type: 'nickel', temp150: 189, temp200: 242, temp250: 287 },
    { size: '1/0', type: 'nickel', temp150: 217, temp200: 278, temp250: 330 },
    { size: '2/0', type: 'nickel', temp150: 249, temp200: 320, temp250: 379 },
    { size: '3/0', type: 'nickel', temp150: 286, temp200: 368, temp250: 436 },
    { size: '4/0', type: 'nickel', temp150: 329, temp200: 424, temp250: 502 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return ampacityData;
    return ampacityData.filter(row => 
      row.size.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const tableColors = {
    headerBg: '#dc2626',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#4a2020' : '#fef2f2',
    subHeaderText: isDarkMode ? '#fca5a5' : '#991b1b',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#fff5f5',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    accentText: '#dc2626',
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
          <Text style={styles.headerTitle}>Table 310.18</Text>
          <Text style={styles.headerSubtitle}>
            Ampacities of High-Temperature Conductors (150°C-250°C) in Raceway or Cable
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
          <View style={styles.infoPanelHeader}>
            <Flame size={20} color={tableColors.accentText} />
            <Text style={[styles.infoPanelTitle, { color: tableColors.accentText }]}>
              High-Temperature Conductors
            </Text>
          </View>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            This table covers conductors rated 150°C through 250°C (302°F through 482°F) 
            with not more than three current-carrying conductors in raceway or cable, 
            based on an ambient air temperature of 40°C (104°F).
          </Text>
          <View style={[styles.wireTypesBox, { backgroundColor: isDarkMode ? '#1f2937' : '#fef3c7' }]}>
            <Text style={[styles.wireTypesTitle, { color: isDarkMode ? '#fcd34d' : '#92400e' }]}>
              Conductor Types:
            </Text>
            <Text style={[styles.wireTypesText, { color: isDarkMode ? '#fcd34d' : '#92400e' }]}>
              • <Text style={{ fontWeight: '600' }}>150°C:</Text> Type Z, Type FEP, Type PFAH{'\n'}
              • <Text style={{ fontWeight: '600' }}>200°C:</Text> Type PFA, Type SA, Type FEP{'\n'}
              • <Text style={{ fontWeight: '600' }}>250°C:</Text> Type PFA, Type PFAH, Type FEP, Type FEPB
            </Text>
          </View>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            <Text style={{ fontWeight: '700' }}>Note: </Text>
            Values shown are for nickel or nickel-coated copper conductors. 
            These are specialty conductors used in high-temperature applications 
            such as furnaces, kilns, and industrial heating equipment.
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
            placeholder="Search wire size..."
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

      {/* Ambient Temperature Note */}
      <View style={[styles.ambientNote, { backgroundColor: `${tableColors.headerBg}15`, borderColor: tableColors.headerBg }]}>
        <Text style={[styles.ambientNoteText, { color: tableColors.accentText }]}>
          ⚠️ Based on 40°C (104°F) ambient - different from standard tables
        </Text>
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
            {/* Header Row 1 - Temperature Rating */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              <View style={[styles.cell, styles.groupHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, styles.groupHeaderText, { color: tableColors.subHeaderText }]}>
                  Temperature Rating of Conductor
                </Text>
              </View>
            </View>

            {/* Header Row 2 - Temperature Values */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.sizeHeaderText, { color: tableColors.subHeaderText }]}>
                  Size{'\n'}(AWG or{'\n'}kcmil)
                </Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>150°C{'\n'}(302°F)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>200°C{'\n'}(392°F)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>250°C{'\n'}(482°F)</Text>
              </View>
            </View>

            {/* Header Row 3 - Wire Types */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>
                  Type Z,{'\n'}FEP, PFAH
                </Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>
                  Type PFA,{'\n'}SA, FEP
                </Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>
                  Type PFA,{'\n'}PFAH, FEP,{'\n'}FEPB
                </Text>
              </View>
            </View>

            {/* Header Row 4 - Material */}
            <View style={[styles.tableRow, styles.materialRow, { backgroundColor: tableColors.headerBg }]}>
              <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                <Text style={[styles.materialText, { color: tableColors.headerText }]}></Text>
              </View>
              <View style={[styles.cell, styles.materialHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.materialText, { color: tableColors.headerText }]}>
                  NICKEL OR NICKEL-COATED COPPER
                </Text>
              </View>
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => (
              <View 
                key={row.size} 
                style={[
                  styles.tableRow, 
                  { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                ]}
              >
                <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.sizeCellText, { color: tableColors.cellText }]}>{row.size}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.temp150}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.temp200}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.temp250}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Applications */}
        <View style={[styles.applicationsCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.applicationsTitle, { color: colors.text }]}>
            Common Applications
          </Text>
          <Text style={[styles.applicationItem, { color: colors.subtext }]}>
            • Industrial furnaces and kilns
          </Text>
          <Text style={[styles.applicationItem, { color: colors.subtext }]}>
            • Glass manufacturing equipment
          </Text>
          <Text style={[styles.applicationItem, { color: colors.subtext }]}>
            • High-temperature ovens
          </Text>
          <Text style={[styles.applicationItem, { color: colors.subtext }]}>
            • Heat treating equipment
          </Text>
          <Text style={[styles.applicationItem, { color: colors.subtext }]}>
            • Lighting fixtures with high heat output
          </Text>
        </View>

        {/* Important Note */}
        <View style={[styles.importantNote, { backgroundColor: `${tableColors.headerBg}10`, borderColor: tableColors.headerBg }]}>
          <Text style={[styles.importantNoteTitle, { color: tableColors.accentText }]}>
            ⚠️ Important
          </Text>
          <Text style={[styles.importantNoteText, { color: colors.subtext }]}>
            When connecting high-temperature conductors to standard 75°C terminals, 
            use the ampacity from the 75°C column of Table 310.16. The conductor 
            temperature rating at the termination point is the limiting factor.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {ampacityData.length} wire sizes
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
  wireTypesBox: {
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
  },
  wireTypesTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  wireTypesText: {
    fontSize: 11,
    lineHeight: 17,
  },
  infoPanelNote: {
    fontSize: 11,
    lineHeight: 16,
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
  ambientNote: {
    marginHorizontal: 12,
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  ambientNoteText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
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
  materialRow: {
    minHeight: 36,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  headerCell: {
    paddingVertical: 8,
  },
  sizeCell: {
    width: 70,
  },
  dataCell: {
    width: 80,
  },
  groupHeader: {
    width: 240,
  },
  materialHeader: {
    width: 240,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  groupHeaderText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tempText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 15,
  },
  wireTypeText: {
    fontSize: 9,
    textAlign: 'center',
    lineHeight: 13,
  },
  sizeHeaderText: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 12,
  },
  materialText: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  sizeCellText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  applicationsCard: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  applicationsTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  applicationItem: {
    fontSize: 13,
    lineHeight: 22,
  },
  importantNote: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  importantNoteTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  importantNoteText: {
    fontSize: 12,
    lineHeight: 18,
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

export default Table310_18;