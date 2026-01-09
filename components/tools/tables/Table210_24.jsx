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

const Table210_24 = ({ isDarkMode = false, onBack }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [activeTable, setActiveTable] = useState('copper'); // 'copper' or 'aluminum'

  const colors = getColors(isDarkMode);

  // Table 210.24(1) - Copper conductors
  const copperData = [
    { 
      rating: '10',
      conductorMin: '16 AWG',
      conductorMax: '14 AWG',
      ocpMax: '10A',
      outletMax: 'Not Permitted',
      lampholders: 'Any Type',
    },
    { 
      rating: '15',
      conductorMin: '14 AWG',
      conductorMax: '14 AWG',
      ocpMax: '15A',
      outletMax: '15A',
      lampholders: 'Any Type',
    },
    { 
      rating: '20',
      conductorMin: '12 AWG',
      conductorMax: '10 AWG',
      ocpMax: '20A',
      outletMax: '15 or 20A',
      lampholders: 'Any Type',
    },
    { 
      rating: '30',
      conductorMin: '10 AWG',
      conductorMax: '8 AWG',
      ocpMax: '30A',
      outletMax: '30A',
      lampholders: 'Heavy Duty',
    },
    { 
      rating: '40',
      conductorMin: '8 AWG',
      conductorMax: '6 AWG',
      ocpMax: '40A',
      outletMax: '40 or 50A',
      lampholders: 'Heavy Duty',
    },
    { 
      rating: '50',
      conductorMin: '6 AWG',
      conductorMax: '4 AWG',
      ocpMax: '50A',
      outletMax: '50A',
      lampholders: 'Heavy Duty',
    },
  ];

  // Table 210.24(2) - Aluminum or Copper-Clad Aluminum conductors
  const aluminumData = [
    { 
      rating: '10',
      conductorMin: '—',
      conductorMax: '—',
      ocpMax: '10A',
      outletMax: 'Not Permitted',
      lampholders: 'Any Type',
    },
    { 
      rating: '15',
      conductorMin: '12 AWG',
      conductorMax: '12 AWG',
      ocpMax: '15A',
      outletMax: '15A',
      lampholders: 'Any Type',
    },
    { 
      rating: '20',
      conductorMin: '10 AWG',
      conductorMax: '8 AWG',
      ocpMax: '20A',
      outletMax: '15 or 20A',
      lampholders: 'Any Type',
    },
    { 
      rating: '30',
      conductorMin: '8 AWG',
      conductorMax: '6 AWG',
      ocpMax: '30A',
      outletMax: '30A',
      lampholders: 'Heavy Duty',
    },
    { 
      rating: '40',
      conductorMin: '6 AWG',
      conductorMax: '4 AWG',
      ocpMax: '40A',
      outletMax: '40 or 50A',
      lampholders: 'Heavy Duty',
    },
    { 
      rating: '50',
      conductorMin: '4 AWG',
      conductorMax: '2 AWG',
      ocpMax: '50A',
      outletMax: '50A',
      lampholders: 'Heavy Duty',
    },
  ];

  const currentData = activeTable === 'copper' ? copperData : aluminumData;

  const tableColors = {
    headerBg: '#8b5cf6',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#3b2d5e' : '#ede9fe',
    subHeaderText: isDarkMode ? '#c4b5fd' : '#5b21b6',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#faf5ff',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    accentText: '#8b5cf6',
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
          <Text style={styles.headerTitle}>Table 210.24</Text>
          <Text style={styles.headerSubtitle}>
            Summary of Branch-Circuit Requirements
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
              About This Table
            </Text>
            <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
              These tables provide a summary of branch-circuit requirements for circuits 
              having two or more outlets or receptacles, other than the receptacle circuits 
              of 210.11(C)(1), (C)(2), and (C)(3).
            </Text>
            <Text style={[styles.infoPanelNote, { color: colors.subtext }]}>
              <Text style={{ fontWeight: '700' }}>Important: </Text>
              This is only a summary. For specific requirements, see Sections 210.19, 210.20, and 210.21.
            </Text>
            <View style={[styles.noteBox, { backgroundColor: isDarkMode ? '#1f2937' : '#fef3c7' }]}>
              <Text style={[styles.noteText, { color: isDarkMode ? '#fcd34d' : '#92400e' }]}>
                ⚠️ 10A branch circuits cannot supply receptacle outlets per 210.23(A)(1).
              </Text>
            </View>
          </View>
        )}

        {/* Material Toggle */}
        <View style={[styles.toggleContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => setActiveTable('copper')}
            style={[
              styles.toggleButton,
              activeTable === 'copper' && { backgroundColor: tableColors.headerBg }
            ]}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.toggleButtonText,
              { color: activeTable === 'copper' ? 'white' : colors.text }
            ]}>
              Table 210.24(1){'\n'}Copper
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTable('aluminum')}
            style={[
              styles.toggleButton,
              activeTable === 'aluminum' && { backgroundColor: tableColors.headerBg }
            ]}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.toggleButtonText,
              { color: activeTable === 'aluminum' ? 'white' : colors.text }
            ]}>
              Table 210.24(2){'\n'}Aluminum
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main Table */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          <View style={[styles.table, { borderColor: tableColors.cellBorder }]}>
            {/* Table Header */}
            <View style={[styles.tableRow, styles.headerRow, { backgroundColor: tableColors.subHeaderBg }]}>
              <View style={[styles.cell, styles.ratingCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Circuit{'\n'}Rating
                </Text>
              </View>
              <View style={[styles.cell, styles.conductorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Conductors{'\n'}Min. Size
                </Text>
              </View>
              <View style={[styles.cell, styles.conductorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Taps{'\n'}Max. Size
                </Text>
              </View>
              <View style={[styles.cell, styles.ocpCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Overcurrent{'\n'}Protection
                </Text>
              </View>
              <View style={[styles.cell, styles.outletCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Outlet Device{'\n'}Rating
                </Text>
              </View>
              <View style={[styles.cell, styles.lampCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                  Lampholder{'\n'}Type
                </Text>
              </View>
            </View>

            {/* Data Rows */}
            {currentData.map((row, index) => (
              <View 
                key={row.rating} 
                style={[
                  styles.tableRow, 
                  { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                ]}
              >
                <View style={[styles.cell, styles.ratingCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.ratingText, { color: tableColors.accentText }]}>
                    {row.rating}A
                  </Text>
                </View>
                <View style={[styles.cell, styles.conductorCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: row.conductorMin === '—' ? colors.subtext : tableColors.cellText }]}>
                    {row.conductorMin}
                  </Text>
                </View>
                <View style={[styles.cell, styles.conductorCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: row.conductorMax === '—' ? colors.subtext : tableColors.cellText }]}>
                    {row.conductorMax}
                  </Text>
                </View>
                <View style={[styles.cell, styles.ocpCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                    {row.ocpMax}
                  </Text>
                </View>
                <View style={[styles.cell, styles.outletCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[
                    styles.dataCellText, 
                    { color: row.outletMax === 'Not Permitted' ? '#ef4444' : tableColors.cellText }
                  ]}>
                    {row.outletMax}
                  </Text>
                </View>
                <View style={[styles.cell, styles.lampCell, { borderColor: tableColors.cellBorder }]}>
                  <Text style={[styles.dataCellText, { color: tableColors.cellText }]}>
                    {row.lampholders}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Common Applications */}
        <View style={[styles.applicationsCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.applicationsTitle, { color: colors.text }]}>
            Common Applications
          </Text>
          
          <View style={styles.applicationRow}>
            <View style={[styles.applicationBadge, { backgroundColor: '#dbeafe' }]}>
              <Text style={[styles.applicationBadgeText, { color: '#1e40af' }]}>15A</Text>
            </View>
            <Text style={[styles.applicationText, { color: colors.subtext }]}>
              General lighting, bedroom & living room receptacles
            </Text>
          </View>

          <View style={styles.applicationRow}>
            <View style={[styles.applicationBadge, { backgroundColor: '#dcfce7' }]}>
              <Text style={[styles.applicationBadgeText, { color: '#166534' }]}>20A</Text>
            </View>
            <Text style={[styles.applicationText, { color: colors.subtext }]}>
              Kitchen, bathroom, laundry, garage receptacles
            </Text>
          </View>

          <View style={styles.applicationRow}>
            <View style={[styles.applicationBadge, { backgroundColor: '#fef3c7' }]}>
              <Text style={[styles.applicationBadgeText, { color: '#92400e' }]}>30A</Text>
            </View>
            <Text style={[styles.applicationText, { color: colors.subtext }]}>
              Water heaters, small A/C units
            </Text>
          </View>

          <View style={styles.applicationRow}>
            <View style={[styles.applicationBadge, { backgroundColor: '#fed7aa' }]}>
              <Text style={[styles.applicationBadgeText, { color: '#9a3412' }]}>40A</Text>
            </View>
            <Text style={[styles.applicationText, { color: colors.subtext }]}>
              Electric ranges, large cooking equipment
            </Text>
          </View>

          <View style={styles.applicationRow}>
            <View style={[styles.applicationBadge, { backgroundColor: '#fecaca' }]}>
              <Text style={[styles.applicationBadgeText, { color: '#991b1b' }]}>50A</Text>
            </View>
            <Text style={[styles.applicationText, { color: colors.subtext }]}>
              Electric dryers, large ranges, EV chargers
            </Text>
          </View>
        </View>

        {/* Quick Reference */}
        <View style={[styles.quickRef, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.quickRefTitle, { color: colors.text }]}>
            Quick Reference - Copper
          </Text>
          <View style={styles.quickRefGrid}>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#14</Text>
              <Text style={[styles.quickRefAmps, { color: colors.subtext }]}>15A max</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#12</Text>
              <Text style={[styles.quickRefAmps, { color: colors.subtext }]}>20A max</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#10</Text>
              <Text style={[styles.quickRefAmps, { color: colors.subtext }]}>30A max</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#8</Text>
              <Text style={[styles.quickRefAmps, { color: colors.subtext }]}>40A max</Text>
            </View>
            <View style={styles.quickRefItem}>
              <Text style={[styles.quickRefWire, { color: tableColors.accentText }]}>#6</Text>
              <Text style={[styles.quickRefAmps, { color: colors.subtext }]}>50A max</Text>
            </View>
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
    marginBottom: 10,
  },
  noteBox: {
    borderRadius: 6,
    padding: 10,
  },
  noteText: {
    fontSize: 12,
    fontWeight: '500',
  },
  toggleContainer: {
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  toggleButtonText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  horizontalScrollContent: {
    paddingBottom: 8,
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
    minHeight: 52,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
  },
  ratingCell: {
    width: 60,
  },
  conductorCell: {
    width: 80,
  },
  ocpCell: {
    width: 80,
  },
  outletCell: {
    width: 90,
  },
  lampCell: {
    width: 85,
    borderRightWidth: 0,
  },
  headerCellText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 15,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  applicationsCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  applicationsTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  applicationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  applicationBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 50,
    alignItems: 'center',
  },
  applicationBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  applicationText: {
    fontSize: 13,
    flex: 1,
  },
  quickRef: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  quickRefTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  quickRefGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickRefItem: {
    width: '18%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  quickRefWire: {
    fontSize: 15,
    fontWeight: '700',
  },
  quickRefAmps: {
    fontSize: 11,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 8,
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

export default Table210_24;