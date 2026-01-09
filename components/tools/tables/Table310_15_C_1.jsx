import React, { useState } from 'react';
import { 
  View, 
  Text,
  ScrollView, 
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { ChevronLeft, Info } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table310_15_C_1 = ({ isDarkMode = false, onBack }) => {
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Adjustment factors data from NEC Table 310.15(C)(1)
  const adjustmentData = [
    { conductors: '4-6', factor: 80 },
    { conductors: '7-9', factor: 70 },
    { conductors: '10-20', factor: 50 },
    { conductors: '21-30', factor: 45 },
    { conductors: '31-40', factor: 40 },
    { conductors: '41 and above', factor: 35 },
  ];

  const tableColors = {
    headerBg: '#f59e0b',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#4a3728' : '#fef3c7',
    subHeaderText: isDarkMode ? '#fcd34d' : '#92400e',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#fffbeb',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    accentText: '#f59e0b',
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
          <Text style={styles.headerTitle}>Table 310.15(C)(1)</Text>
          <Text style={styles.headerSubtitle}>
            Adjustment Factors for More Than Three Current-Carrying Conductors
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
              Where the number of current-carrying conductors in a raceway or cable exceeds three, 
              or where single conductors or multiconductor cables are installed without maintaining 
              spacing for a continuous length longer than 600 mm (24 in.) and are not installed in 
              raceways, the allowable ampacity of each conductor shall be reduced as shown in this table.
            </Text>
            <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
              <Text style={{ fontWeight: '700' }}>Note: </Text>
              This table does not apply to conductors in nipples having a length not exceeding 600 mm (24 in.).
            </Text>
          </View>
        )}

        {/* Main Table */}
        <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
          {/* Table Header */}
          <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
            <View style={[styles.cell, styles.conductorsCell, { borderColor: tableColors.cellBorder }]}>
              <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                Number of Current-Carrying{'\n'}Conductors
              </Text>
            </View>
            <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
              <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                Percent of Values in{'\n'}Table 310.16 and 310.18
              </Text>
            </View>
          </View>

          {/* Data Rows */}
          {adjustmentData.map((row, index) => (
            <View 
              key={row.conductors} 
              style={[
                styles.tableRow, 
                { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
              ]}
            >
              <View style={[styles.cell, styles.conductorsCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.conductorsText, { color: tableColors.cellText }]}>
                  {row.conductors}
                </Text>
              </View>
              <View style={[styles.cell, styles.factorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.factorText, { color: tableColors.accentText }]}>
                  {row.factor}%
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Example Calculation */}
        <View style={[styles.exampleCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.exampleTitle, { color: colors.text }]}>
            Example Calculation
          </Text>
          <Text style={[styles.exampleText, { color: colors.subtext }]}>
            <Text style={{ fontWeight: '700' }}>Given: </Text>
            12 AWG THHN copper conductors (90°C rating){'\n'}
            8 current-carrying conductors in conduit
          </Text>
          <View style={[styles.exampleCalc, { backgroundColor: isDarkMode ? '#1f2937' : '#f3f4f6' }]}>
            <Text style={[styles.calcText, { color: colors.text }]}>
              Base ampacity from Table 310.16: <Text style={{ fontWeight: '700', color: tableColors.accentText }}>30A</Text>
            </Text>
            <Text style={[styles.calcText, { color: colors.text }]}>
              Adjustment factor (7-9 conductors): <Text style={{ fontWeight: '700', color: tableColors.accentText }}>70%</Text>
            </Text>
            <Text style={[styles.calcText, { color: colors.text }]}>
              Adjusted ampacity: 30A × 0.70 = <Text style={{ fontWeight: '700', color: tableColors.accentText }}>21A</Text>
            </Text>
          </View>
          <Text style={[styles.exampleNote, { color: colors.subtext }]}>
            Note: When applying both temperature correction and conductor adjustment factors, 
            you may be able to use the 90°C ampacity column as your starting point per 310.15(A)(2).
          </Text>
        </View>

        {/* Quick Reference Tips */}
        <View style={[styles.tipsCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.tipsTitle, { color: colors.text }]}>
            Quick Reference
          </Text>
          
          <View style={styles.tipRow}>
            <View style={[styles.tipBadge, { backgroundColor: '#dcfce7' }]}>
              <Text style={[styles.tipBadgeText, { color: '#166534' }]}>1-3</Text>
            </View>
            <Text style={[styles.tipText, { color: colors.subtext }]}>
              No adjustment required (100%)
            </Text>
          </View>

          <View style={styles.tipRow}>
            <View style={[styles.tipBadge, { backgroundColor: '#fef9c3' }]}>
              <Text style={[styles.tipBadgeText, { color: '#854d0e' }]}>4-6</Text>
            </View>
            <Text style={[styles.tipText, { color: colors.subtext }]}>
              Multiply by 0.80
            </Text>
          </View>

          <View style={styles.tipRow}>
            <View style={[styles.tipBadge, { backgroundColor: '#fed7aa' }]}>
              <Text style={[styles.tipBadgeText, { color: '#9a3412' }]}>7-9</Text>
            </View>
            <Text style={[styles.tipText, { color: colors.subtext }]}>
              Multiply by 0.70
            </Text>
          </View>

          <View style={styles.tipRow}>
            <View style={[styles.tipBadge, { backgroundColor: '#fecaca' }]}>
              <Text style={[styles.tipBadgeText, { color: '#991b1b' }]}>10+</Text>
            </View>
            <Text style={[styles.tipText, { color: colors.subtext }]}>
              Multiply by 0.50 or less
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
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
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableRow: {
    flexDirection: 'row',
  },
  headerRow: {
    minHeight: 56,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  conductorsCell: {
    flex: 1.2,
  },
  factorCell: {
    flex: 1,
    borderRightWidth: 0,
  },
  headerCellText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  conductorsText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  factorText: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  exampleCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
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
    marginBottom: 10,
  },
  calcText: {
    fontSize: 13,
    lineHeight: 22,
  },
  exampleNote: {
    fontSize: 12,
    lineHeight: 17,
    fontStyle: 'italic',
  },
  tipsCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 50,
    alignItems: 'center',
  },
  tipBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tipText: {
    fontSize: 13,
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default Table310_15_C_1;