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

const Table314_16_A = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // NEC Table 314.16(A) - Metal Boxes
  // Box Trade Size, Minimum Volume, Maximum Number of Conductors
  const boxFillData = [
    // Round/Octagonal Boxes
    { category: 'Round or Octagonal', size: '4 × 1¼ round/octagonal', volume: 12.5, awg18: 8, awg16: 7, awg14: 6, awg12: 5, awg10: 5, awg8: 4, awg6: 2 },
    { category: 'Round or Octagonal', size: '4 × 1½ round/octagonal', volume: 15.5, awg18: 10, awg16: 8, awg14: 7, awg12: 6, awg10: 6, awg8: 5, awg6: 3 },
    { category: 'Round or Octagonal', size: '4 × 2⅛ round/octagonal', volume: 21.5, awg18: 14, awg16: 12, awg14: 10, awg12: 9, awg10: 8, awg8: 7, awg6: 4 },
    
    // Square Boxes
    { category: 'Square', size: '4 × 1¼ square', volume: 18.0, awg18: 12, awg16: 10, awg14: 9, awg12: 8, awg10: 7, awg8: 6, awg6: 3 },
    { category: 'Square', size: '4 × 1½ square', volume: 21.0, awg18: 14, awg16: 12, awg14: 10, awg12: 9, awg10: 8, awg8: 7, awg6: 4 },
    { category: 'Square', size: '4 × 2⅛ square', volume: 30.3, awg18: 20, awg16: 17, awg14: 15, awg12: 13, awg10: 12, awg8: 10, awg6: 6 },
    { category: 'Square', size: '4¹¹⁄₁₆ × 1¼ square', volume: 25.5, awg18: 17, awg16: 14, awg14: 12, awg12: 11, awg10: 10, awg8: 8, awg6: 5 },
    { category: 'Square', size: '4¹¹⁄₁₆ × 1½ square', volume: 29.5, awg18: 19, awg16: 16, awg14: 14, awg12: 13, awg10: 11, awg8: 9, awg6: 5 },
    { category: 'Square', size: '4¹¹⁄₁₆ × 2⅛ square', volume: 42.0, awg18: 28, awg16: 24, awg14: 21, awg12: 18, awg10: 16, awg8: 14, awg6: 8 },
    
    // Device Boxes
    { category: 'Device', size: '3 × 2 × 1½ device', volume: 7.5, awg18: 5, awg16: 4, awg14: 3, awg12: 3, awg10: 3, awg8: 2, awg6: 1 },
    { category: 'Device', size: '3 × 2 × 2 device', volume: 10.0, awg18: 6, awg16: 5, awg14: 5, awg12: 4, awg10: 4, awg8: 3, awg6: 2 },
    { category: 'Device', size: '3 × 2 × 2¼ device', volume: 10.5, awg18: 7, awg16: 6, awg14: 5, awg12: 4, awg10: 4, awg8: 3, awg6: 2 },
    { category: 'Device', size: '3 × 2 × 2½ device', volume: 12.5, awg18: 8, awg16: 7, awg14: 6, awg12: 5, awg10: 5, awg8: 4, awg6: 2 },
    { category: 'Device', size: '3 × 2 × 2¾ device', volume: 14.0, awg18: 9, awg16: 8, awg14: 7, awg12: 6, awg10: 5, awg8: 4, awg6: 2 },
    { category: 'Device', size: '3 × 2 × 3½ device', volume: 18.0, awg18: 12, awg16: 10, awg14: 9, awg12: 8, awg10: 7, awg8: 6, awg6: 3 },
    
    // Masonry Boxes
    { category: 'Masonry/FS/FD', size: 'FS - minimum internal depth 1¾', volume: 13.5, awg18: 9, awg16: 7, awg14: 6, awg12: 6, awg10: 5, awg8: 4, awg6: 2 },
    { category: 'Masonry/FS/FD', size: 'FD - minimum internal depth 2³⁄₈', volume: 18.0, awg18: 12, awg16: 10, awg14: 9, awg12: 8, awg10: 7, awg8: 6, awg6: 3 },
    { category: 'Masonry/FS/FD', size: 'FS/FD - minimum internal depth 2½', volume: 24.0, awg18: 16, awg16: 13, awg14: 12, awg12: 10, awg10: 9, awg8: 8, awg6: 4 },
  ];

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return boxFillData;
    const query = searchTerm.toLowerCase();
    return boxFillData.filter(row => 
      row.size.toLowerCase().includes(query) ||
      row.category.toLowerCase().includes(query) ||
      row.volume.toString().includes(query)
    );
  }, [searchTerm]);

  // Group data by category
  const groupedData = useMemo(() => {
    const groups = {};
    filteredData.forEach(row => {
      if (!groups[row.category]) {
        groups[row.category] = [];
      }
      groups[row.category].push(row);
    });
    return groups;
  }, [filteredData]);

  const tableColors = {
    headerBg: '#10b981',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#064e3b' : '#d1fae5',
    subHeaderText: isDarkMode ? '#6ee7b7' : '#065f46',
    categoryBg: isDarkMode ? '#022c22' : '#ecfdf5',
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
          <Text style={styles.headerTitle}>Table 314.16(A)</Text>
          <Text style={styles.headerSubtitle}>
            Metal Boxes - Minimum Volume and Maximum Number of Conductors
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
          <Text style={[styles.infoPanelTitle, { color: colors.text }]}>Box Fill Calculation Notes:</Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • Conductor count based on conductors only{'\n'}
            • Must add for clamps, devices, and equipment grounds{'\n'}
            • Each device/yoke = 2× largest conductor{'\n'}
            • All internal clamps = 1× largest conductor{'\n'}
            • All EGCs = 1× largest EGC in box{'\n'}
            • Each conductor originating outside = 1× that size
          </Text>
          <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
            Volume in cubic inches (in³). See 314.16(B) for volume allowances.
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
            placeholder="Search box size or type..."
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
            {/* Header Row 1 - Main Headers */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Box Trade Size
                </Text>
              </View>
              <View style={[styles.cell, styles.volumeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Min.{'\n'}Volume{'\n'}(in³)
                </Text>
              </View>
              <View style={[styles.cell, styles.conductorGroupHeader, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, styles.groupHeaderText, { color: tableColors.subHeaderText }]}>
                  Maximum Number of Conductors
                </Text>
              </View>
            </View>

            {/* Header Row 2 - AWG Sizes */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.sizeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              <View style={[styles.cell, styles.volumeCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}></Text>
              </View>
              {['18', '16', '14', '12', '10', '8', '6'].map((awg) => (
                <View key={awg} style={[styles.cell, styles.dataCell, styles.headerCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.awgText, { color: tableColors.subHeaderText }]}>{awg}{'\n'}AWG</Text>
                </View>
              ))}
            </View>

            {/* Data Rows - Grouped by Category */}
            {Object.entries(groupedData).map(([category, rows]) => (
              <React.Fragment key={category}>
                {/* Category Header */}
                <View style={[styles.tableRow, { backgroundColor: tableColors.categoryBg }]}>
                  <View style={[styles.cell, styles.categoryCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.categoryText, { color: tableColors.subHeaderText }]}>{category}</Text>
                  </View>
                </View>

                {/* Category Rows */}
                {rows.map((row, index) => (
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
                    <View style={[styles.cell, styles.volumeCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.volumeCellText, { color: tableColors.cellText }]}>{row.volume}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg18}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg16}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg14}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg12}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg10}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg8}</Text>
                    </View>
                    <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>{row.awg6}</Text>
                    </View>
                  </View>
                ))}
              </React.Fragment>
            ))}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredData.length} of {boxFillData.length} box sizes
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
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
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
    width: 160,
  },
  volumeCell: {
    width: 55,
  },
  dataCell: {
    width: 42,
  },
  conductorGroupHeader: {
    width: 294, // 7 data cells × 42
  },
  categoryCell: {
    width: 509, // Full width
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'flex-start',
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
  awgText: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sizeCellText: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'left',
    paddingHorizontal: 4,
  },
  volumeCellText: {
    fontSize: 12,
    fontWeight: '600',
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

export default Table314_16_A;