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

const Table9_1 = ({ isDarkMode = false, onBack }) => {
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Chapter 9, Table 1 - Percent of Cross Section of Conduit and Tubing for Conductors
  const fillData = [
    { conductors: '1', percent: 53 },
    { conductors: '2', percent: 31 },
    { conductors: 'Over 2', percent: 40 },
  ];

  const tableColors = {
    headerBg: '#8b5cf6', // Purple for conduit tables
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#3b2d5e' : '#ede9fe',
    subHeaderText: isDarkMode ? '#c4b5fd' : '#5b21b6',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    accentColor: '#8b5cf6',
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
          <Text style={styles.headerTitle}>Chapter 9, Table 1</Text>
          <Text style={styles.headerSubtitle}>
            Percent of Cross Section of Conduit and Tubing for Conductors and Cables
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
            Application Notes:
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • Table 1 applies to conductors and cables that are all of the same size (cross-sectional area).
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • For combinations of different sizes, use Table 4 (conduit areas) and Table 5 (conductor areas).
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • Equipment grounding conductors are included when determining conduit fill.
          </Text>
          <Text style={[styles.infoPanelNote, { color: tableColors.headerBg }]}>
            Per NEC Chapter 9, Table 1 - 2023 Edition
          </Text>
        </View>
      )}

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.contentScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Main Table */}
        <View style={[styles.tableCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.tableTitleRow, { backgroundColor: tableColors.subHeaderBg }]}>
            <Text style={[styles.tableTitle, { color: tableColors.subHeaderText }]}>
              Maximum Percent Fill
            </Text>
          </View>
          
          {/* Table Header */}
          <View style={[styles.tableRow, styles.tableHeaderRow, { backgroundColor: tableColors.subHeaderBg }]}>
            <View style={[styles.cell, styles.conductorCell, { borderColor: tableColors.cellBorder }]}>
              <Text style={[styles.tableHeaderText, { color: tableColors.subHeaderText }]}>
                Number of Conductors
              </Text>
            </View>
            <View style={[styles.cell, styles.percentCell, { borderColor: tableColors.cellBorder }]}>
              <Text style={[styles.tableHeaderText, { color: tableColors.subHeaderText }]}>
                Percent Fill
              </Text>
            </View>
          </View>

          {/* Table Rows */}
          {fillData.map((row, index) => (
            <View 
              key={row.conductors}
              style={[
                styles.tableRow, 
                { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
              ]}
            >
              <View style={[styles.cell, styles.conductorCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.cellText, { color: tableColors.cellText }]}>
                  {row.conductors}
                </Text>
              </View>
              <View style={[styles.cell, styles.percentCell, { borderColor: tableColors.cellBorder }]}>
                <Text style={[styles.percentText, { color: tableColors.accentColor }]}>
                  {row.percent}%
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Visual Representation */}
        <View style={[styles.visualCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.visualTitle, { color: colors.text }]}>
            Visual Reference
          </Text>
          
          <View style={styles.visualGrid}>
            {/* 1 Conductor - 53% */}
            <View style={styles.visualItem}>
              <View style={[styles.conduitCircle, { borderColor: tableColors.accentColor }]}>
                <View style={[styles.fillCircle, { backgroundColor: tableColors.accentColor, width: '73%', height: '73%' }]} />
              </View>
              <Text style={[styles.visualLabel, { color: colors.text }]}>1 Wire</Text>
              <Text style={[styles.visualPercent, { color: tableColors.accentColor }]}>53%</Text>
            </View>

            {/* 2 Conductors - 31% */}
            <View style={styles.visualItem}>
              <View style={[styles.conduitCircle, { borderColor: tableColors.accentColor }]}>
                <View style={[styles.fillCircle, { backgroundColor: tableColors.accentColor, width: '56%', height: '56%' }]} />
              </View>
              <Text style={[styles.visualLabel, { color: colors.text }]}>2 Wires</Text>
              <Text style={[styles.visualPercent, { color: tableColors.accentColor }]}>31%</Text>
            </View>

            {/* 3+ Conductors - 40% */}
            <View style={styles.visualItem}>
              <View style={[styles.conduitCircle, { borderColor: tableColors.accentColor }]}>
                <View style={[styles.fillCircle, { backgroundColor: tableColors.accentColor, width: '63%', height: '63%' }]} />
              </View>
              <Text style={[styles.visualLabel, { color: colors.text }]}>3+ Wires</Text>
              <Text style={[styles.visualPercent, { color: tableColors.accentColor }]}>40%</Text>
            </View>
          </View>
        </View>

        {/* Quick Reference */}
        <View style={[styles.referenceCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.referenceTitle, { color: colors.text }]}>
            Why Different Percentages?
          </Text>
          
          <View style={styles.referenceSection}>
            <Text style={[styles.referenceSectionTitle, { color: tableColors.accentColor }]}>
              1 Conductor (53%)
            </Text>
            <Text style={[styles.referenceText, { color: colors.subtext }]}>
              Single conductors can be pulled through with less friction and jamming concerns. The higher fill allows for economical conduit sizing.
            </Text>
          </View>

          <View style={styles.referenceSection}>
            <Text style={[styles.referenceSectionTitle, { color: tableColors.accentColor }]}>
              2 Conductors (31%)
            </Text>
            <Text style={[styles.referenceText, { color: colors.subtext }]}>
              Two conductors tend to lie flat and can jam during pulling. Lower fill percentage reduces this risk.
            </Text>
          </View>

          <View style={styles.referenceSection}>
            <Text style={[styles.referenceSectionTitle, { color: tableColors.accentColor }]}>
              Over 2 Conductors (40%)
            </Text>
            <Text style={[styles.referenceText, { color: colors.subtext }]}>
              Multiple conductors cabled together pull more easily than two. The 40% allows reasonable fill while preventing damage during installation.
            </Text>
          </View>
        </View>

        {/* Formula Card */}
        <View style={[styles.formulaCard, { backgroundColor: tableColors.subHeaderBg, borderColor: colors.border }]}>
          <Text style={[styles.formulaTitle, { color: tableColors.subHeaderText }]}>
            Calculation Formula
          </Text>
          <Text style={[styles.formulaText, { color: tableColors.subHeaderText }]}>
            Conduit Fill % = (Total Conductor Area ÷ Conduit Area) × 100
          </Text>
          <Text style={[styles.formulaNote, { color: colors.subtext }]}>
            Use Table 4 for conduit areas and Table 5 for conductor areas
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Based on NEC 2023, Chapter 9, Table 1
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
    lineHeight: 18,
    marginBottom: 4,
  },
  infoPanelNote: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },
  contentScrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 12,
  },
  tableCard: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableTitleRow: {
    padding: 12,
  },
  tableTitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeaderRow: {
    borderBottomWidth: 2,
  },
  cell: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  conductorCell: {
    flex: 1,
  },
  percentCell: {
    flex: 1,
  },
  tableHeaderText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  cellText: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  percentText: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  visualCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  visualTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  visualGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  visualItem: {
    alignItems: 'center',
  },
  conduitCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  fillCircle: {
    borderRadius: 50,
    opacity: 0.6,
  },
  visualLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  visualPercent: {
    fontSize: 16,
    fontWeight: '700',
  },
  referenceCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  referenceTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  referenceSection: {
    marginBottom: 12,
  },
  referenceSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  referenceText: {
    fontSize: 13,
    lineHeight: 20,
  },
  formulaCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  formulaTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  formulaText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  formulaNote: {
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  footer: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  footerNote: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

export default Table9_1;