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
import { ChevronLeft, Search, X, Info, ChevronDown, ChevronUp } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table9_5 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [expandedSection, setExpandedSection] = useState('THHN/THWN-2');

  const colors = getColors(isDarkMode);

  // Chapter 9, Table 5 - Dimensions of Insulated Conductors and Fixture Wires
  // Areas are in square inches
  const conductorData = {
    'THHN/THWN-2': {
      name: 'THHN, THWN, THWN-2',
      description: 'Most common building wire type',
      sizes: [
        { size: '14', area: 0.0097 },
        { size: '12', area: 0.0133 },
        { size: '10', area: 0.0211 },
        { size: '8', area: 0.0366 },
        { size: '6', area: 0.0507 },
        { size: '4', area: 0.0824 },
        { size: '3', area: 0.0973 },
        { size: '2', area: 0.1158 },
        { size: '1', area: 0.1562 },
        { size: '1/0', area: 0.1855 },
        { size: '2/0', area: 0.2223 },
        { size: '3/0', area: 0.2679 },
        { size: '4/0', area: 0.3237 },
        { size: '250', area: 0.3970 },
        { size: '300', area: 0.4608 },
        { size: '350', area: 0.5242 },
        { size: '400', area: 0.5863 },
        { size: '500', area: 0.7073 },
        { size: '600', area: 0.8676 },
        { size: '700', area: 0.9887 },
        { size: '750', area: 1.0496 },
        { size: '800', area: 1.1085 },
        { size: '900', area: 1.2311 },
        { size: '1000', area: 1.3478 },
      ],
    },
    'THW/THW-2': {
      name: 'THW, THW-2, RHW-2 (without outer covering)',
      description: 'Moisture and heat resistant thermoplastic',
      sizes: [
        { size: '14', area: 0.0139 },
        { size: '12', area: 0.0181 },
        { size: '10', area: 0.0243 },
        { size: '8', area: 0.0437 },
        { size: '6', area: 0.0726 },
        { size: '4', area: 0.1087 },
        { size: '3', area: 0.1263 },
        { size: '2', area: 0.1473 },
        { size: '1', area: 0.1901 },
        { size: '1/0', area: 0.2223 },
        { size: '2/0', area: 0.2624 },
        { size: '3/0', area: 0.3117 },
        { size: '4/0', area: 0.3718 },
        { size: '250', area: 0.4596 },
        { size: '300', area: 0.5281 },
        { size: '350', area: 0.5958 },
        { size: '400', area: 0.6619 },
        { size: '500', area: 0.7901 },
        { size: '600', area: 0.9729 },
        { size: '700', area: 1.1010 },
        { size: '750', area: 1.1652 },
        { size: '800', area: 1.2272 },
        { size: '900', area: 1.3561 },
        { size: '1000', area: 1.4784 },
      ],
    },
    'XHHW/XHHW-2': {
      name: 'XHHW, XHHW-2',
      description: 'Cross-linked polyethylene insulation',
      sizes: [
        { size: '14', area: 0.0139 },
        { size: '12', area: 0.0181 },
        { size: '10', area: 0.0243 },
        { size: '8', area: 0.0437 },
        { size: '6', area: 0.0590 },
        { size: '4', area: 0.0814 },
        { size: '3', area: 0.0962 },
        { size: '2', area: 0.1146 },
        { size: '1', area: 0.1534 },
        { size: '1/0', area: 0.1825 },
        { size: '2/0', area: 0.2190 },
        { size: '3/0', area: 0.2642 },
        { size: '4/0', area: 0.3197 },
        { size: '250', area: 0.3904 },
        { size: '300', area: 0.4536 },
        { size: '350', area: 0.5166 },
        { size: '400', area: 0.5782 },
        { size: '500', area: 0.6984 },
        { size: '600', area: 0.8709 },
        { size: '700', area: 0.9923 },
        { size: '750', area: 1.0532 },
        { size: '800', area: 1.1122 },
        { size: '900', area: 1.2351 },
        { size: '1000', area: 1.3519 },
      ],
    },
    'RHH/RHW': {
      name: 'RHH, RHW, RHW-2 (with outer covering)',
      description: 'Rubber insulated, heat resistant',
      sizes: [
        { size: '14', area: 0.0209 },
        { size: '12', area: 0.0260 },
        { size: '10', area: 0.0333 },
        { size: '8', area: 0.0556 },
        { size: '6', area: 0.0726 },
        { size: '4', area: 0.1087 },
        { size: '3', area: 0.1263 },
        { size: '2', area: 0.1473 },
        { size: '1', area: 0.1901 },
        { size: '1/0', area: 0.2223 },
        { size: '2/0', area: 0.2624 },
        { size: '3/0', area: 0.3117 },
        { size: '4/0', area: 0.3718 },
        { size: '250', area: 0.4596 },
        { size: '300', area: 0.5281 },
        { size: '350', area: 0.5958 },
        { size: '400', area: 0.6619 },
        { size: '500', area: 0.7901 },
        { size: '600', area: 0.9729 },
        { size: '700', area: 1.1010 },
        { size: '750', area: 1.1652 },
        { size: '800', area: 1.2272 },
        { size: '900', area: 1.3561 },
        { size: '1000', area: 1.4784 },
      ],
    },
    'TW': {
      name: 'TW, UF',
      description: 'Moisture resistant thermoplastic',
      sizes: [
        { size: '14', area: 0.0139 },
        { size: '12', area: 0.0181 },
        { size: '10', area: 0.0243 },
        { size: '8', area: 0.0437 },
      ],
    },
    'THHW': {
      name: 'THHW',
      description: 'Moisture and heat resistant thermoplastic',
      sizes: [
        { size: '14', area: 0.0139 },
        { size: '12', area: 0.0181 },
        { size: '10', area: 0.0243 },
        { size: '8', area: 0.0437 },
        { size: '6', area: 0.0726 },
        { size: '4', area: 0.1087 },
        { size: '3', area: 0.1263 },
        { size: '2', area: 0.1473 },
        { size: '1', area: 0.1901 },
        { size: '1/0', area: 0.2223 },
        { size: '2/0', area: 0.2624 },
        { size: '3/0', area: 0.3117 },
        { size: '4/0', area: 0.3718 },
        { size: '250', area: 0.4596 },
        { size: '300', area: 0.5281 },
        { size: '350', area: 0.5958 },
        { size: '400', area: 0.6619 },
        { size: '500', area: 0.7901 },
        { size: '600', area: 0.9729 },
        { size: '700', area: 1.1010 },
        { size: '750', area: 1.1652 },
        { size: '800', area: 1.2272 },
        { size: '900', area: 1.3561 },
        { size: '1000', area: 1.4784 },
      ],
    },
    'USE-2/XHH': {
      name: 'USE-2, XHH',
      description: 'Underground service entrance, 90°C',
      sizes: [
        { size: '14', area: 0.0139 },
        { size: '12', area: 0.0181 },
        { size: '10', area: 0.0243 },
        { size: '8', area: 0.0437 },
        { size: '6', area: 0.0590 },
        { size: '4', area: 0.0814 },
        { size: '3', area: 0.0962 },
        { size: '2', area: 0.1146 },
        { size: '1', area: 0.1534 },
        { size: '1/0', area: 0.1825 },
        { size: '2/0', area: 0.2190 },
        { size: '3/0', area: 0.2642 },
        { size: '4/0', area: 0.3197 },
        { size: '250', area: 0.3904 },
        { size: '300', area: 0.4536 },
        { size: '350', area: 0.5166 },
        { size: '400', area: 0.5782 },
        { size: '500', area: 0.6984 },
        { size: '600', area: 0.8709 },
        { size: '700', area: 0.9923 },
        { size: '750', area: 1.0532 },
        { size: '800', area: 1.1122 },
        { size: '900', area: 1.2351 },
        { size: '1000', area: 1.3519 },
      ],
    },
    'Bare Conductors': {
      name: 'Bare Conductors',
      description: 'No insulation - grounding applications',
      sizes: [
        { size: '14', area: 0.0042 },
        { size: '12', area: 0.0066 },
        { size: '10', area: 0.0106 },
        { size: '8', area: 0.0169 },
        { size: '6', area: 0.0270 },
        { size: '4', area: 0.0424 },
        { size: '3', area: 0.0531 },
        { size: '2', area: 0.0670 },
        { size: '1', area: 0.0845 },
        { size: '1/0', area: 0.1064 },
        { size: '2/0', area: 0.1341 },
        { size: '3/0', area: 0.1690 },
        { size: '4/0', area: 0.2130 },
        { size: '250', area: 0.2600 },
        { size: '300', area: 0.3120 },
        { size: '350', area: 0.3640 },
        { size: '400', area: 0.4160 },
        { size: '500', area: 0.5200 },
        { size: '600', area: 0.6260 },
        { size: '700', area: 0.7300 },
        { size: '750', area: 0.7820 },
      ],
    },
  };

  const wireTypes = Object.keys(conductorData);

  const tableColors = {
    headerBg: '#8b5cf6',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#3b2d5e' : '#ede9fe',
    subHeaderText: isDarkMode ? '#c4b5fd' : '#5b21b6',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    highlightBg: isDarkMode ? '#1e3a5f' : '#dbeafe',
    highlightText: isDarkMode ? '#93c5fd' : '#1e40af',
  };

  // Common sizes for highlighting
  const commonSizes = ['14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0'];

  const filteredWireTypes = useMemo(() => {
    if (!searchTerm.trim()) return wireTypes;
    const query = searchTerm.toLowerCase();
    return wireTypes.filter(type => {
      const data = conductorData[type];
      return (
        type.toLowerCase().includes(query) ||
        data.name.toLowerCase().includes(query) ||
        data.sizes.some(s => s.size.toLowerCase().includes(query))
      );
    });
  }, [searchTerm]);

  const toggleSection = (type) => {
    setExpandedSection(expandedSection === type ? null : type);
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
          <Text style={styles.headerTitle}>Chapter 9, Table 5</Text>
          <Text style={styles.headerSubtitle}>
            Dimensions of Insulated Conductors and Fixture Wires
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
          <Text style={[styles.infoPanelTitle, { color: colors.text }]}>
            How to Use This Table:
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            1. Find your conductor insulation type
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            2. Look up the cross-sectional area for your wire size
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            3. Add up total areas for all conductors in the raceway
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            4. Compare to Table 4 allowable fill areas
          </Text>
          <Text style={[styles.infoPanelNote, { color: tableColors.headerBg }]}>
            Per NEC Chapter 9, Table 5 - 2023 Edition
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
            placeholder="Search wire type or size..."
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

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.contentScrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Reference */}
        <View style={[styles.quickRefCard, { backgroundColor: tableColors.subHeaderBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: tableColors.subHeaderText }]}>
            Most Common: THHN/THWN-2
          </Text>
          <Text style={[styles.quickRefText, { color: colors.subtext }]}>
            #12 = 0.0133 in² • #10 = 0.0211 in² • #8 = 0.0366 in²
          </Text>
        </View>

        {filteredWireTypes.map((type) => {
          const data = conductorData[type];
          const isExpanded = expandedSection === type;

          return (
            <View key={type} style={[styles.wireSection, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              {/* Wire Type Header */}
              <TouchableOpacity
                onPress={() => toggleSection(type)}
                style={[styles.wireHeader, { backgroundColor: isExpanded ? tableColors.subHeaderBg : colors.cardBg }]}
                activeOpacity={0.7}
              >
                <View style={styles.wireHeaderLeft}>
                  <Text style={[styles.wireType, { color: isExpanded ? tableColors.subHeaderText : colors.text }]}>
                    {type}
                  </Text>
                  <Text style={[styles.wireName, { color: colors.subtext }]} numberOfLines={1}>
                    {data.description}
                  </Text>
                </View>
                <View style={styles.wireHeaderRight}>
                  <Text style={[styles.sizeCount, { color: colors.subtext }]}>
                    {data.sizes.length} sizes
                  </Text>
                  {isExpanded ? (
                    <ChevronUp size={20} color={tableColors.subHeaderText} />
                  ) : (
                    <ChevronDown size={20} color={colors.subtext} />
                  )}
                </View>
              </TouchableOpacity>

              {/* Expanded Table */}
              {isExpanded && (
                <View style={styles.tableContainer}>
                  {/* Table Header */}
                  <View style={[styles.tableRow, styles.tableHeaderRow, { backgroundColor: tableColors.subHeaderBg }]}>
                    <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                        Size{'\n'}(AWG/kcmil)
                      </Text>
                    </View>
                    <View style={[styles.cell, styles.areaCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                        Approx. Area{'\n'}(in²)
                      </Text>
                    </View>
                  </View>

                  {/* Table Rows */}
                  {data.sizes.map((row, index) => {
                    const isCommon = commonSizes.includes(row.size);
                    return (
                      <View 
                        key={row.size}
                        style={[
                          styles.tableRow,
                          { 
                            backgroundColor: isCommon 
                              ? tableColors.highlightBg 
                              : (index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg)
                          }
                        ]}
                      >
                        <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[
                            styles.sizeCellText, 
                            { 
                              color: isCommon ? tableColors.highlightText : tableColors.cellText,
                              fontWeight: isCommon ? '700' : '500'
                            }
                          ]}>
                            {row.size}
                          </Text>
                        </View>
                        <View style={[styles.cell, styles.areaCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[
                            styles.areaCellText, 
                            { 
                              color: isCommon ? tableColors.highlightText : tableColors.cellText,
                              fontWeight: isCommon ? '700' : '500'
                            }
                          ]}>
                            {row.area.toFixed(4)}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {/* Calculation Example */}
        <View style={[styles.exampleCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.exampleTitle, { color: colors.text }]}>
            Example Calculation
          </Text>
          <Text style={[styles.exampleText, { color: colors.subtext }]}>
            Calculate fill for 4 #12 THHN and 1 #12 bare ground in 1/2" EMT:
          </Text>
          <View style={[styles.exampleCalc, { backgroundColor: tableColors.subHeaderBg }]}>
            <Text style={[styles.calcText, { color: tableColors.subHeaderText }]}>
              4 × #12 THHN = 4 × 0.0133 = 0.0532 in²{'\n'}
              1 × #12 Bare = 1 × 0.0066 = 0.0066 in²{'\n'}
              ─────────────────────────{'\n'}
              Total = 0.0598 in²
            </Text>
          </View>
          <Text style={[styles.exampleText, { color: colors.subtext }]}>
            1/2" EMT allows 0.122 in² for 3+ wires (Table 4){'\n'}
            0.0598 {'<'} 0.122 ✓ Passes!
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            {filteredWireTypes.length} wire type(s) shown
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Based on NEC 2023, Chapter 9, Table 5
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
    marginBottom: 8,
  },
  infoPanelText: {
    fontSize: 12,
    lineHeight: 20,
    marginBottom: 2,
  },
  infoPanelNote: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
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
  contentScrollView: {
    flex: 1,
    paddingHorizontal: 12,
  },
  quickRefCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  quickRefTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  quickRefText: {
    fontSize: 12,
  },
  wireSection: {
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
  },
  wireHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  wireHeaderLeft: {
    flex: 1,
  },
  wireHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wireType: {
    fontSize: 15,
    fontWeight: '700',
  },
  wireName: {
    fontSize: 12,
    marginTop: 2,
  },
  sizeCount: {
    fontSize: 11,
  },
  tableContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeaderRow: {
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
  sizeCell: {
    flex: 1,
  },
  areaCell: {
    flex: 1,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },
  sizeCellText: {
    fontSize: 14,
    textAlign: 'center',
  },
  areaCellText: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  exampleCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  exampleTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  exampleCalc: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  calcText: {
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  footer: {
    paddingVertical: 12,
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

export default Table9_5;