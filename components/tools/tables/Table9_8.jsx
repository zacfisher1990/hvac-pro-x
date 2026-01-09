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

const Table9_8 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState('all'); // 'all', 'copper', 'aluminum'

  const colors = getColors(isDarkMode);

  // NEC Chapter 9, Table 8 - Conductor Properties
  // Size, Area (circular mils), Stranding (qty/dia), Overall Diameter, DC Resistance at 75°C
  const conductorData = [
    // AWG sizes
    { size: '18', areaCM: 1620, 
      cuSolid: { strands: 1, diameter: 1.02, dcRes: 25.5 },
      cuStranded: { strands: 7, diameter: 0.39, overall: 1.16, dcRes: 26.5 },
      alStranded: null },
    { size: '16', areaCM: 2580,
      cuSolid: { strands: 1, diameter: 1.29, dcRes: 16.0 },
      cuStranded: { strands: 7, diameter: 0.49, overall: 1.46, dcRes: 16.7 },
      alStranded: null },
    { size: '14', areaCM: 4110,
      cuSolid: { strands: 1, diameter: 1.63, dcRes: 10.1 },
      cuStranded: { strands: 7, diameter: 0.62, overall: 1.85, dcRes: 10.4 },
      alStranded: null },
    { size: '12', areaCM: 6530,
      cuSolid: { strands: 1, diameter: 2.05, dcRes: 6.34 },
      cuStranded: { strands: 7, diameter: 0.78, overall: 2.32, dcRes: 6.57 },
      alStranded: { strands: 7, diameter: 0.78, overall: 2.32, dcRes: 10.5 } },
    { size: '10', areaCM: 10380,
      cuSolid: { strands: 1, diameter: 2.59, dcRes: 3.99 },
      cuStranded: { strands: 7, diameter: 0.98, overall: 2.95, dcRes: 4.14 },
      alStranded: { strands: 7, diameter: 0.98, overall: 2.95, dcRes: 6.59 } },
    { size: '8', areaCM: 16510,
      cuSolid: { strands: 1, diameter: 3.26, dcRes: 2.51 },
      cuStranded: { strands: 7, diameter: 1.23, overall: 3.71, dcRes: 2.56 },
      alStranded: { strands: 7, diameter: 1.23, overall: 3.71, dcRes: 4.14 } },
    { size: '6', areaCM: 26240,
      cuSolid: null,
      cuStranded: { strands: 7, diameter: 1.56, overall: 4.67, dcRes: 1.61 },
      alStranded: { strands: 7, diameter: 1.56, overall: 4.67, dcRes: 2.61 } },
    { size: '4', areaCM: 41740,
      cuSolid: null,
      cuStranded: { strands: 7, diameter: 1.96, overall: 5.89, dcRes: 1.01 },
      alStranded: { strands: 7, diameter: 1.96, overall: 5.89, dcRes: 1.64 } },
    { size: '3', areaCM: 52620,
      cuSolid: null,
      cuStranded: { strands: 7, diameter: 2.20, overall: 6.60, dcRes: 0.802 },
      alStranded: { strands: 7, diameter: 2.20, overall: 6.60, dcRes: 1.30 } },
    { size: '2', areaCM: 66360,
      cuSolid: null,
      cuStranded: { strands: 7, diameter: 2.47, overall: 7.42, dcRes: 0.634 },
      alStranded: { strands: 7, diameter: 2.47, overall: 7.42, dcRes: 1.03 } },
    { size: '1', areaCM: 83690,
      cuSolid: null,
      cuStranded: { strands: 19, diameter: 1.69, overall: 8.43, dcRes: 0.505 },
      alStranded: { strands: 19, diameter: 1.69, overall: 8.43, dcRes: 0.820 } },
    { size: '1/0', areaCM: 105600,
      cuSolid: null,
      cuStranded: { strands: 19, diameter: 1.89, overall: 9.45, dcRes: 0.399 },
      alStranded: { strands: 19, diameter: 1.89, overall: 9.45, dcRes: 0.649 } },
    { size: '2/0', areaCM: 133100,
      cuSolid: null,
      cuStranded: { strands: 19, diameter: 2.13, overall: 10.62, dcRes: 0.317 },
      alStranded: { strands: 19, diameter: 2.13, overall: 10.62, dcRes: 0.515 } },
    { size: '3/0', areaCM: 167800,
      cuSolid: null,
      cuStranded: { strands: 19, diameter: 2.39, overall: 11.94, dcRes: 0.252 },
      alStranded: { strands: 19, diameter: 2.39, overall: 11.94, dcRes: 0.408 } },
    { size: '4/0', areaCM: 211600,
      cuSolid: null,
      cuStranded: { strands: 19, diameter: 2.68, overall: 13.41, dcRes: 0.200 },
      alStranded: { strands: 19, diameter: 2.68, overall: 13.41, dcRes: 0.324 } },
    // kcmil sizes
    { size: '250', areaCM: 250000,
      cuSolid: null,
      cuStranded: { strands: 37, diameter: 2.09, overall: 14.61, dcRes: 0.171 },
      alStranded: { strands: 37, diameter: 2.09, overall: 14.61, dcRes: 0.279 } },
    { size: '300', areaCM: 300000,
      cuSolid: null,
      cuStranded: { strands: 37, diameter: 2.29, overall: 16.00, dcRes: 0.142 },
      alStranded: { strands: 37, diameter: 2.29, overall: 16.00, dcRes: 0.232 } },
    { size: '350', areaCM: 350000,
      cuSolid: null,
      cuStranded: { strands: 37, diameter: 2.47, overall: 17.30, dcRes: 0.122 },
      alStranded: { strands: 37, diameter: 2.47, overall: 17.30, dcRes: 0.199 } },
    { size: '400', areaCM: 400000,
      cuSolid: null,
      cuStranded: { strands: 37, diameter: 2.64, overall: 18.49, dcRes: 0.107 },
      alStranded: { strands: 37, diameter: 2.64, overall: 18.49, dcRes: 0.174 } },
    { size: '500', areaCM: 500000,
      cuSolid: null,
      cuStranded: { strands: 37, diameter: 2.95, overall: 20.65, dcRes: 0.0855 },
      alStranded: { strands: 37, diameter: 2.95, overall: 20.65, dcRes: 0.139 } },
    { size: '600', areaCM: 600000,
      cuSolid: null,
      cuStranded: { strands: 61, diameter: 2.52, overall: 22.68, dcRes: 0.0712 },
      alStranded: { strands: 61, diameter: 2.52, overall: 22.68, dcRes: 0.116 } },
    { size: '700', areaCM: 700000,
      cuSolid: null,
      cuStranded: { strands: 61, diameter: 2.72, overall: 24.49, dcRes: 0.0610 },
      alStranded: { strands: 61, diameter: 2.72, overall: 24.49, dcRes: 0.0992 } },
    { size: '750', areaCM: 750000,
      cuSolid: null,
      cuStranded: { strands: 61, diameter: 2.82, overall: 25.35, dcRes: 0.0570 },
      alStranded: { strands: 61, diameter: 2.82, overall: 25.35, dcRes: 0.0927 } },
    { size: '800', areaCM: 800000,
      cuSolid: null,
      cuStranded: { strands: 61, diameter: 2.91, overall: 26.16, dcRes: 0.0535 },
      alStranded: { strands: 61, diameter: 2.91, overall: 26.16, dcRes: 0.0870 } },
    { size: '900', areaCM: 900000,
      cuSolid: null,
      cuStranded: { strands: 61, diameter: 3.09, overall: 27.79, dcRes: 0.0475 },
      alStranded: { strands: 61, diameter: 3.09, overall: 27.79, dcRes: 0.0773 } },
    { size: '1000', areaCM: 1000000,
      cuSolid: null,
      cuStranded: { strands: 61, diameter: 3.25, overall: 29.26, dcRes: 0.0427 },
      alStranded: { strands: 61, diameter: 3.25, overall: 29.26, dcRes: 0.0695 } },
    { size: '1250', areaCM: 1250000,
      cuSolid: null,
      cuStranded: { strands: 91, diameter: 2.98, overall: 32.74, dcRes: 0.0342 },
      alStranded: { strands: 91, diameter: 2.98, overall: 32.74, dcRes: 0.0556 } },
    { size: '1500', areaCM: 1500000,
      cuSolid: null,
      cuStranded: { strands: 91, diameter: 3.26, overall: 35.86, dcRes: 0.0285 },
      alStranded: { strands: 91, diameter: 3.26, overall: 35.86, dcRes: 0.0463 } },
    { size: '1750', areaCM: 1750000,
      cuSolid: null,
      cuStranded: { strands: 127, diameter: 2.98, overall: 38.76, dcRes: 0.0244 },
      alStranded: { strands: 127, diameter: 2.98, overall: 38.76, dcRes: 0.0397 } },
    { size: '2000', areaCM: 2000000,
      cuSolid: null,
      cuStranded: { strands: 127, diameter: 3.19, overall: 41.45, dcRes: 0.0214 },
      alStranded: { strands: 127, diameter: 3.19, overall: 41.45, dcRes: 0.0348 } },
  ];

  const filteredData = useMemo(() => {
    let data = conductorData;
    
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      data = data.filter(row => 
        row.size.toLowerCase().includes(query) ||
        row.areaCM.toString().includes(query)
      );
    }

    // Filter by material if needed (for display purposes)
    return data;
  }, [searchTerm]);

  const tableColors = {
    headerBg: '#6366f1',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#312e81' : '#e0e7ff',
    subHeaderText: isDarkMode ? '#a5b4fc' : '#3730a3',
    copperBg: isDarkMode ? '#7c2d12' : '#ffedd5',
    copperText: isDarkMode ? '#fdba74' : '#c2410c',
    aluminumBg: isDarkMode ? '#374151' : '#f3f4f6',
    aluminumText: isDarkMode ? '#9ca3af' : '#4b5563',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
  };

  const FilterButton = ({ label, value }) => (
    <TouchableOpacity
      onPress={() => setSelectedMaterial(value)}
      style={[
        styles.filterButton,
        {
          backgroundColor: selectedMaterial === value ? tableColors.headerBg : colors.inputBg,
          borderColor: selectedMaterial === value ? tableColors.headerBg : colors.border,
        }
      ]}
      activeOpacity={0.7}
    >
      <Text style={[
        styles.filterButtonText,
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
          <Text style={styles.headerTitle}>Chapter 9, Table 8</Text>
          <Text style={styles.headerSubtitle}>
            Conductor Properties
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
            • DC resistance at 75°C (167°F) in ohms per kilometer{'\n'}
            • Dimensions in millimeters (mm){'\n'}
            • Area in circular mils (cmil){'\n'}
            • Class B stranding per ASTM B8 and B231{'\n'}
            • Solid conductors available 18-8 AWG copper only
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            For AC resistance, see Chapter 9, Table 9.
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

      {/* Material Filter */}
      <View style={styles.filterContainer}>
        <FilterButton label="All" value="all" />
        <FilterButton label="Copper" value="copper" />
        <FilterButton label="Aluminum" value="aluminum" />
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
            {/* Header Row 1 - Main Groups */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Size</Text>
              </View>
              <View style={[styles.cell, styles.areaCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Area{'\n'}(cmil)</Text>
              </View>
              
              {(selectedMaterial === 'all' || selectedMaterial === 'copper') && (
                <>
                  <View style={[styles.cell, styles.groupHeader, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.copperBg }]}>
                    <Text style={[styles.groupHeaderText, { color: tableColors.copperText }]}>
                      Copper - Uncoated
                    </Text>
                  </View>
                </>
              )}
              
              {(selectedMaterial === 'all' || selectedMaterial === 'aluminum') && (
                <View style={[styles.cell, styles.alGroupHeader, { borderColor: tableColors.cellBorder, backgroundColor: tableColors.aluminumBg }]}>
                  <Text style={[styles.groupHeaderText, { color: tableColors.aluminumText }]}>
                    Aluminum
                  </Text>
                </View>
              )}
            </View>

            {/* Header Row 2 - Sub Headers */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>AWG/{'\n'}kcmil</Text>
              </View>
              <View style={[styles.cell, styles.areaCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              
              {(selectedMaterial === 'all' || selectedMaterial === 'copper') && (
                <>
                  <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Strands</Text>
                  </View>
                  <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Diam.{'\n'}(mm)</Text>
                  </View>
                  <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Overall{'\n'}(mm)</Text>
                  </View>
                  <View style={[styles.cell, styles.resCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>DC Res.{'\n'}(Ω/km)</Text>
                  </View>
                </>
              )}
              
              {(selectedMaterial === 'all' || selectedMaterial === 'aluminum') && (
                <>
                  <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Strands</Text>
                  </View>
                  <View style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>Overall{'\n'}(mm)</Text>
                  </View>
                  <View style={[styles.cell, styles.resCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.subHeaderText, { color: tableColors.subHeaderText }]}>DC Res.{'\n'}(Ω/km)</Text>
                  </View>
                </>
              )}
            </View>

            {/* Data Rows */}
            {filteredData.map((row, index) => {
              const cu = row.cuStranded || row.cuSolid;
              const al = row.alStranded;
              
              return (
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
                  <View style={[styles.cell, styles.areaCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.areaCellText, { color: tableColors.cellText }]}>
                      {row.areaCM >= 1000 ? (row.areaCM / 1000).toFixed(0) + 'k' : row.areaCM}
                    </Text>
                  </View>
                  
                  {(selectedMaterial === 'all' || selectedMaterial === 'copper') && (
                    <>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                          {cu ? cu.strands : '—'}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                          {cu ? cu.diameter.toFixed(2) : '—'}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                          {cu ? (cu.overall || cu.diameter).toFixed(2) : '—'}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.resCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.resCellText, { color: tableColors.copperText }]}>
                          {cu ? cu.dcRes : '—'}
                        </Text>
                      </View>
                    </>
                  )}
                  
                  {(selectedMaterial === 'all' || selectedMaterial === 'aluminum') && (
                    <>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                          {al ? al.strands : '—'}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                          {al ? al.overall.toFixed(2) : '—'}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.resCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.resCellText, { color: tableColors.aluminumText }]}>
                          {al ? al.dcRes : '—'}
                        </Text>
                      </View>
                    </>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {conductorData.length} conductor sizes
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            DC resistance at 75°C • Scroll horizontally →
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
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
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  headerCell: {
    paddingVertical: 8,
  },
  sizeCell: {
    width: 55,
  },
  areaCell: {
    width: 55,
  },
  dataCell: {
    width: 55,
  },
  resCell: {
    width: 65,
  },
  groupHeader: {
    width: 230, // 4 cells for copper
  },
  alGroupHeader: {
    width: 175, // 3 cells for aluminum
  },
  headerCellText: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  groupHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  subHeaderText: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 12,
  },
  sizeCellText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  areaCellText: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  resCellText: {
    fontSize: 11,
    fontWeight: '600',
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

export default Table9_8;