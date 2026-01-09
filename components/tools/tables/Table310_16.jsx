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

const Table310_16 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Full ampacity data matching NEC Table 310.16
  const ampacityData = [
    { size: '2.0(1.6)*', cu60: 20, cu75: 20, cu90: 25, al60: '—', al75: '—', al90: '—' },
    { size: '3.5(2.0)*', cu60: 25, cu75: 25, cu90: 30, al60: 20, al75: 20, al90: 25 },
    { size: '5.5(2.6)*', cu60: 30, cu75: 35, cu90: 40, al60: 25, al75: 30, al90: 35 },
    { size: '8.0(3.2)', cu60: 40, cu75: 50, cu90: 55, al60: 30, al75: 40, al90: 45 },
    { size: '14', cu60: 15, cu75: 20, cu90: 25, al60: '—', al75: '—', al90: '—' },
    { size: '12', cu60: 20, cu75: 25, cu90: 30, al60: 15, al75: 20, al90: 25 },
    { size: '10', cu60: 30, cu75: 35, cu90: 40, al60: 25, al75: 30, al90: 35 },
    { size: '8', cu60: 40, cu75: 50, cu90: 55, al60: 35, al75: 40, al90: 45 },
    { size: '6', cu60: 55, cu75: 65, cu90: 75, al60: 40, al75: 50, al90: 55 },
    { size: '4', cu60: 70, cu75: 85, cu90: 95, al60: 55, al75: 65, al90: 75 },
    { size: '3', cu60: 85, cu75: 100, cu90: 115, al60: 65, al75: 75, al90: 85 },
    { size: '2', cu60: 95, cu75: 115, cu90: 130, al60: 75, al75: 90, al90: 100 },
    { size: '1', cu60: 110, cu75: 130, cu90: 145, al60: 85, al75: 100, al90: 115 },
    { size: '1/0', cu60: 125, cu75: 150, cu90: 170, al60: 100, al75: 120, al90: 135 },
    { size: '2/0', cu60: 145, cu75: 175, cu90: 195, al60: 115, al75: 135, al90: 150 },
    { size: '3/0', cu60: 165, cu75: 200, cu90: 225, al60: 130, al75: 155, al90: 175 },
    { size: '4/0', cu60: 195, cu75: 230, cu90: 260, al60: 150, al75: 180, al90: 205 },
    { size: '250', cu60: 215, cu75: 255, cu90: 290, al60: 170, al75: 205, al90: 230 },
    { size: '300', cu60: 240, cu75: 285, cu90: 320, al60: 195, al75: 230, al90: 260 },
    { size: '350', cu60: 260, cu75: 310, cu90: 350, al60: 210, al75: 250, al90: 280 },
    { size: '400', cu60: 280, cu75: 335, cu90: 380, al60: 225, al75: 270, al90: 305 },
    { size: '500', cu60: 320, cu75: 380, cu90: 430, al60: 260, al75: 310, al90: 350 },
    { size: '600', cu60: 350, cu75: 420, cu90: 475, al60: 285, al75: 340, al90: 385 },
    { size: '700', cu60: 385, cu75: 460, cu90: 520, al60: 315, al75: 375, al90: 425 },
    { size: '750', cu60: 400, cu75: 475, cu90: 535, al60: 320, al75: 385, al90: 435 },
    { size: '800', cu60: 410, cu75: 490, cu90: 555, al60: 330, al75: 395, al90: 450 },
    { size: '900', cu60: 435, cu75: 520, cu90: 585, al60: 355, al75: 425, al90: 480 },
    { size: '1000', cu60: 455, cu75: 545, cu90: 615, al60: 375, al75: 445, al90: 500 },
    { size: '1250', cu60: 495, cu75: 590, cu90: 665, al60: 405, al75: 485, al90: 545 },
    { size: '1500', cu60: 525, cu75: 625, cu90: 705, al60: 435, al75: 520, al90: 585 },
    { size: '1750', cu60: 545, cu75: 650, cu90: 735, al60: 455, al75: 545, al90: 615 },
    { size: '2000', cu60: 555, cu75: 665, cu90: 750, al60: 470, al75: 560, al90: 630 },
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
          <Text style={styles.headerTitle}>Table 310.16</Text>
          <Text style={styles.headerSubtitle}>
            Allowable Ampacities of Insulated Conductors Rated 0 Through 2000 Volts, 60°C Through 90°C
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
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            Not more than three current-carrying conductors in raceway, cable, or earth (directly buried), 
            based on ambient temperature of 30°C (86°F). See Table 310.15(B)(1) for ambient temperature 
            correction factors and Table 310.15(C)(1) for more than three current-carrying conductors.
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            * Conductor sizes shown with mm² are metric designations.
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
                  Size mm²{'\n'}(AWG or{'\n'}kcmil)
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
                  Size mm²{'\n'}(AWG or{'\n'}kcmil)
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
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.al60}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.al75}</Text>
                </View>
                <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.al90}</Text>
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
  infoPanelText: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 8,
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
    width: 420, // 6 data cells
  },
  copperHeader: {
    width: 210, // 3 data cells
  },
  aluminumHeader: {
    width: 210, // 3 data cells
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

export default Table310_16;