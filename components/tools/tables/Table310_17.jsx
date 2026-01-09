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

const Table310_17 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Full ampacity data matching NEC Table 310.17
  // Single insulated conductors in free air, based on 30°C ambient
  const ampacityData = [
    { size: '14', cu60: 25, cu75: 30, cu90: 35, al60: '—', al75: '—', al90: '—' },
    { size: '12', cu60: 30, cu75: 35, cu90: 40, al60: 25, al75: 30, al90: 35 },
    { size: '10', cu60: 40, cu75: 50, cu90: 55, al60: 35, al75: 40, al90: 45 },
    { size: '8', cu60: 60, cu75: 70, cu90: 80, al60: 45, al75: 55, al90: 65 },
    { size: '6', cu60: 80, cu75: 95, cu90: 105, al60: 60, al75: 75, al90: 80 },
    { size: '4', cu60: 105, cu75: 125, cu90: 140, al60: 80, al75: 100, al90: 110 },
    { size: '3', cu60: 120, cu75: 145, cu90: 165, al60: 95, al75: 115, al90: 130 },
    { size: '2', cu60: 140, cu75: 170, cu90: 190, al60: 110, al75: 135, al90: 150 },
    { size: '1', cu60: 165, cu75: 195, cu90: 220, al60: 130, al75: 155, al90: 175 },
    { size: '1/0', cu60: 195, cu75: 230, cu90: 260, al60: 150, al75: 180, al90: 205 },
    { size: '2/0', cu60: 225, cu75: 265, cu90: 300, al60: 175, al75: 210, al90: 235 },
    { size: '3/0', cu60: 260, cu75: 310, cu90: 350, al60: 200, al75: 240, al90: 275 },
    { size: '4/0', cu60: 300, cu75: 360, cu90: 405, al60: 235, al75: 280, al90: 315 },
    { size: '250', cu60: 340, cu75: 405, cu90: 455, al60: 265, al75: 315, al90: 355 },
    { size: '300', cu60: 375, cu75: 445, cu90: 505, al60: 290, al75: 350, al90: 395 },
    { size: '350', cu60: 420, cu75: 505, cu90: 570, al60: 330, al75: 395, al90: 445 },
    { size: '400', cu60: 455, cu75: 545, cu90: 615, al60: 355, al75: 425, al90: 480 },
    { size: '500', cu60: 515, cu75: 620, cu90: 700, al60: 405, al75: 485, al90: 545 },
    { size: '600', cu60: 575, cu75: 690, cu90: 780, al60: 455, al75: 540, al90: 615 },
    { size: '700', cu60: 630, cu75: 755, cu90: 855, al60: 500, al75: 595, al90: 670 },
    { size: '750', cu60: 655, cu75: 785, cu90: 885, al60: 515, al75: 620, al90: 700 },
    { size: '800', cu60: 680, cu75: 815, cu90: 920, al60: 535, al75: 645, al90: 725 },
    { size: '900', cu60: 730, cu75: 870, cu90: 985, al60: 580, al75: 700, al90: 785 },
    { size: '1000', cu60: 780, cu75: 935, cu90: 1055, al60: 625, al75: 750, al90: 845 },
    { size: '1250', cu60: 890, cu75: 1065, cu90: 1200, al60: 710, al75: 855, al90: 960 },
    { size: '1500', cu60: 980, cu75: 1175, cu90: 1325, al60: 795, al75: 950, al90: 1075 },
    { size: '1750', cu60: 1070, cu75: 1280, cu90: 1445, al60: 875, al75: 1050, al90: 1185 },
    { size: '2000', cu60: 1155, cu75: 1385, cu90: 1560, al60: 960, al75: 1150, al90: 1290 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return ampacityData;
    return ampacityData.filter(row => 
      row.size.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const tableColors = {
    headerBg: '#3b82f6',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#1e3a5f' : '#e8f0fe',
    subHeaderText: isDarkMode ? '#93c5fd' : '#1e40af',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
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
          <Text style={styles.headerTitle}>Table 310.17</Text>
          <Text style={styles.headerSubtitle}>
            Allowable Ampacities of Single Insulated Conductors in Free Air, Based on 30°C (86°F) Ambient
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
          <Text style={[styles.infoPanelTitle, { color: tableColors.headerBg }]}>
            When to Use This Table
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            Use Table 310.17 for single insulated conductors rated 0 through 2000 volts in free air, 
            based on ambient air temperature of 30°C (86°F). This applies when conductors are 
            installed with spacing maintained between them (not bundled or in raceway).
          </Text>
          <View style={[styles.comparisonBox, { backgroundColor: isDarkMode ? '#1f2937' : '#f0f9ff' }]}>
            <Text style={[styles.comparisonTitle, { color: colors.text }]}>
              310.17 vs 310.16
            </Text>
            <Text style={[styles.comparisonText, { color: colors.subtext }]}>
              • <Text style={{ fontWeight: '600' }}>310.16:</Text> Conductors in raceway/cable (3+ bundled){'\n'}
              • <Text style={{ fontWeight: '600' }}>310.17:</Text> Single conductors in free air (spaced){'\n'}
              • Free air values are <Text style={{ fontWeight: '600', color: '#10b981' }}>higher</Text> due to better heat dissipation
            </Text>
          </View>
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
                  Temperature Rating of Conductor (See Table 310.13)
                </Text>
              </View>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
            </View>

            {/* Header Row 2 - Temperature Values */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              {/* Copper temps */}
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>60°C{'\n'}(140°F)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>75°C{'\n'}(167°F)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>90°C{'\n'}(194°F)</Text>
              </View>
              {/* Aluminum temps */}
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>60°C{'\n'}(140°F)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>75°C{'\n'}(167°F)</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.tempText, { color: tableColors.subHeaderText }]}>90°C{'\n'}(194°F)</Text>
              </View>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
            </View>

            {/* Header Row 3 - Wire Types */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.sizeHeaderText, { color: tableColors.subHeaderText }]}>
                  Size{'\n'}(AWG or{'\n'}kcmil)
                </Text>
              </View>
              {/* Copper wire types */}
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>Types{'\n'}TW, UF</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>Types RHW,{'\n'}THHW, THW,{'\n'}THWN, XHHW,{'\n'}USE, ZW</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>Types TBS, SA,{'\n'}SIS, FEP, FEPB,{'\n'}MI, RHH, RHW-2,{'\n'}THHN, THHW,{'\n'}THW-2, THWN-2,{'\n'}USE-2, XHH,{'\n'}XHHW, XHHW-2,{'\n'}ZW-2</Text>
              </View>
              {/* Aluminum wire types */}
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>Types{'\n'}TW, UF</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>Types RHW,{'\n'}THHW, THW,{'\n'}THWN, XHHW,{'\n'}USE, ZW</Text>
              </View>
              <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.wireTypeText, { color: tableColors.subHeaderText }]}>Types TBS, SA,{'\n'}SIS, FEP, FEPB,{'\n'}MI, RHH, RHW-2,{'\n'}THHN, THHW,{'\n'}THW-2, THWN-2,{'\n'}USE-2, XHH,{'\n'}XHHW, XHHW-2,{'\n'}ZW-2</Text>
              </View>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.sizeHeaderText, { color: tableColors.subHeaderText }]}>
                  Size{'\n'}(AWG or{'\n'}kcmil)
                </Text>
              </View>
            </View>

            {/* Header Row 4 - Material Labels */}
            <View style={[styles.tableRow, styles.materialRow, { backgroundColor: tableColors.headerBg }]}>
              <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                <Text style={[styles.materialText, { color: tableColors.headerText }]}></Text>
              </View>
              <View style={[styles.cell, styles.copperHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.materialText, { color: tableColors.headerText }]}>COPPER</Text>
              </View>
              <View style={[styles.cell, styles.aluminumHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.materialText, { color: tableColors.headerText }]}>ALUMINUM OR COPPER-CLAD ALUMINUM</Text>
              </View>
              <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.headerBg }]}>
                <Text style={[styles.materialText, { color: tableColors.headerText }]}></Text>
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
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.cu60}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.cu75}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.cu90}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: row.al60 === '—' ? colors.subtext : tableColors.cellText }]}>{row.al60}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: row.al75 === '—' ? colors.subtext : tableColors.cellText }]}>{row.al75}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: row.al90 === '—' ? colors.subtext : tableColors.cellText }]}>{row.al90}</Text>
                </View>
                <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.sizeCellText, { color: tableColors.cellText }]}>{row.size}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {ampacityData.length} wire sizes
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
  infoPanel: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  infoPanelTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  infoPanelText: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  comparisonBox: {
    borderRadius: 6,
    padding: 10,
  },
  comparisonTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  comparisonText: {
    fontSize: 12,
    lineHeight: 18,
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
    width: 70,
  },
  groupHeader: {
    width: 420,
  },
  copperHeader: {
    width: 210,
  },
  aluminumHeader: {
    width: 210,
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
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  wireTypeText: {
    fontSize: 8,
    textAlign: 'center',
    lineHeight: 11,
  },
  sizeHeaderText: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 12,
  },
  materialText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  sizeCellText: {
    fontSize: 12,
    fontWeight: '500',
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

export default Table310_17;