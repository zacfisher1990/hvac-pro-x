import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView 
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { ChevronLeft, Info } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

/**
 * Conduit Bending Reference Table
 * 
 * Provides quick reference for:
 * - Offset multipliers
 * - Shrinkage per inch of offset
 * - Stub-up (take-up) deductions for 90° bends
 * - Gain for 90° bends
 */

// Offset multipliers and shrinkage data
const offsetData = [
  { angle: '10°', multiplier: '6.0', shrinkage: '1/16"', shrinkageDecimal: '0.0625' },
  { angle: '22.5°', multiplier: '2.6', shrinkage: '3/16"', shrinkageDecimal: '0.1875' },
  { angle: '30°', multiplier: '2.0', shrinkage: '1/4"', shrinkageDecimal: '0.25' },
  { angle: '45°', multiplier: '1.4', shrinkage: '3/8"', shrinkageDecimal: '0.375' },
  { angle: '60°', multiplier: '1.2', shrinkage: '1/2"', shrinkageDecimal: '0.5' },
];

// 90° bend deductions (stub-up / take-up) by conduit size
// These are typical values - actual values vary by bender manufacturer
const stubDeductions = [
  { size: '1/2"', emt: '5"', rigid: '6"' },
  { size: '3/4"', emt: '6"', rigid: '8"' },
  { size: '1"', emt: '8"', rigid: '11"' },
  { size: '1-1/4"', emt: '11"', rigid: '—' },
  { size: '1-1/2"', emt: '—', rigid: '—' },
  { size: '2"', emt: '—', rigid: '—' },
];



// Common saddle bend angles
const saddleData = [
  { type: '3-Point Saddle', centerAngle: '45°', outerAngles: '22.5°', note: 'Outer bends at 2.5× obstruction height from center' },
  { type: '4-Point Saddle', angles: '22.5°', note: 'All four bends at 22.5°, creates box shape' },
];

const TableConduitBending = ({ isDarkMode = false, onBack }) => {
  const colors = getColors(isDarkMode);
  const [showInfo, setShowInfo] = useState(false);

  const tableHeaderBg = isDarkMode ? '#1e3a5f' : '#dbeafe';
  const tableHeaderText = isDarkMode ? '#93c5fd' : '#1e40af';
  const tableRowAlt = isDarkMode ? '#111' : '#f8fafc';
  const accentColor = '#3b82f6';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: accentColor }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Conduit Bending</Text>
          <Text style={styles.headerSubtitle}>Quick Reference Guide</Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowInfo(!showInfo)}
          style={styles.infoButton}
          activeOpacity={0.7}
        >
          <Info size={22} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Box */}
        {showInfo && (
          <View style={[styles.infoBox, { backgroundColor: isDarkMode ? '#1a2744' : '#eff6ff', borderColor: accentColor }]}>
            <Text style={[styles.infoText, { color: isDarkMode ? '#93c5fd' : '#1e40af' }]}>
              💡 These values are for standard hand benders. Always verify with your specific bender's markings. Mechanical and hydraulic benders may have different take-up values.
            </Text>
          </View>
        )}

        {/* Section 1: Offset Multipliers & Shrinkage */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Offset Multipliers & Shrinkage
          </Text>
          <Text style={[styles.sectionNote, { color: colors.subtext }]}>
            Travel = Offset Height × Multiplier
          </Text>

          {/* Table Header */}
          <View style={[styles.tableRow, styles.tableHeader, { backgroundColor: tableHeaderBg }]}>
            <Text style={[styles.tableHeaderCell, styles.cellAngle, { color: tableHeaderText }]}>Angle</Text>
            <Text style={[styles.tableHeaderCell, styles.cellMultiplier, { color: tableHeaderText }]}>Multiplier</Text>
            <Text style={[styles.tableHeaderCell, styles.cellShrinkage, { color: tableHeaderText }]}>Shrink/in</Text>
          </View>

          {/* Table Rows */}
          {offsetData.map((row, index) => (
            <View 
              key={row.angle} 
              style={[
                styles.tableRow, 
                { backgroundColor: index % 2 === 0 ? colors.cardBg : tableRowAlt }
              ]}
            >
              <Text style={[styles.tableCell, styles.cellAngle, styles.boldCell, { color: colors.text }]}>
                {row.angle}
              </Text>
              <Text style={[styles.tableCell, styles.cellMultiplier, { color: colors.text }]}>
                {row.multiplier}
              </Text>
              <Text style={[styles.tableCell, styles.cellShrinkage, { color: colors.text }]}>
                {row.shrinkage}
              </Text>
            </View>
          ))}

          {/* Formula reminder */}
          <View style={[styles.formulaBox, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f1f5f9' }]}>
            <Text style={[styles.formulaText, { color: colors.subtext }]}>
              <Text style={styles.formulaBold}>Shrinkage</Text> = Offset Height × Shrink Value
            </Text>
          </View>
        </View>

        {/* Section 2: 90° Bend Deductions */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Deductions for 90° Bends
          </Text>
          <Text style={[styles.sectionNote, { color: colors.subtext }]}>
            Bend Mark = Desired Stub Height − Deduction
          </Text>

          {/* Example */}
          <View style={[styles.exampleBox, { backgroundColor: isDarkMode ? '#1a2744' : '#eff6ff' }]}>
            <Text style={[styles.exampleText, { color: isDarkMode ? '#93c5fd' : '#1e40af' }]}>
              Example: For a 50" stub with 3/4" EMT, mark at 44" (50 − 6 = 44)
            </Text>
          </View>

          {/* Table Header */}
          <View style={[styles.tableRow, styles.tableHeader, { backgroundColor: tableHeaderBg }]}>
            <Text style={[styles.tableHeaderCell, styles.cellSize, { color: tableHeaderText }]}>Size</Text>
            <Text style={[styles.tableHeaderCell, styles.cellEmt, { color: tableHeaderText }]}>EMT</Text>
            <Text style={[styles.tableHeaderCell, styles.cellRigid, { color: tableHeaderText }]}>Rigid/IMC</Text>
          </View>

          {/* Table Rows */}
          {stubDeductions.map((row, index) => (
            <View 
              key={row.size} 
              style={[
                styles.tableRow, 
                { backgroundColor: index % 2 === 0 ? colors.cardBg : tableRowAlt }
              ]}
            >
              <Text style={[styles.tableCell, styles.cellSize, styles.boldCell, { color: colors.text }]}>
                {row.size}
              </Text>
              <Text style={[styles.tableCell, styles.cellEmt, { color: colors.text }]}>
                {row.emt}
              </Text>
              <Text style={[styles.tableCell, styles.cellRigid, { color: colors.text }]}>
                {row.rigid}
              </Text>
            </View>
          ))}

          <Text style={[styles.tableFootnote, { color: colors.subtext }]}>
            — = Typically requires mechanical/hydraulic bender
          </Text>
        </View>

        {/* Section 3: Saddle Bends */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Saddle Bends
          </Text>

          {saddleData.map((saddle, index) => (
            <View 
              key={saddle.type}
              style={[
                styles.saddleCard, 
                { 
                  backgroundColor: isDarkMode ? '#1a1a1a' : '#f8fafc',
                  borderColor: colors.border 
                }
              ]}
            >
              <Text style={[styles.saddleType, { color: accentColor }]}>
                {saddle.type}
              </Text>
              {saddle.centerAngle && (
                <Text style={[styles.saddleDetail, { color: colors.text }]}>
                  Center: {saddle.centerAngle} • Outer: {saddle.outerAngles}
                </Text>
              )}
              {saddle.angles && (
                <Text style={[styles.saddleDetail, { color: colors.text }]}>
                  All bends: {saddle.angles}
                </Text>
              )}
              <Text style={[styles.saddleNote, { color: colors.subtext }]}>
                {saddle.note}
              </Text>
            </View>
          ))}
        </View>

        {/* Quick Tips */}
        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Quick Tips
          </Text>
          
          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <Text style={[styles.tipBullet, { color: accentColor }]}>•</Text>
              <Text style={[styles.tipText2, { color: colors.text }]}>
                Always add shrinkage to your first bend mark for offsets
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={[styles.tipBullet, { color: accentColor }]}>•</Text>
              <Text style={[styles.tipText2, { color: colors.text }]}>
                For back-to-back 90s: Distance − (2 × Stub Deduction)
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={[styles.tipBullet, { color: accentColor }]}>•</Text>
              <Text style={[styles.tipText2, { color: colors.text }]}>
                Check your bender's markings—they vary by manufacturer
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={[styles.tipBullet, { color: accentColor }]}>•</Text>
              <Text style={[styles.tipText2, { color: colors.text }]}>
                45° is most common for offsets (multiplier 1.4, easy math)
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Values are typical for hand benders. Always verify with your equipment.
          </Text>
        </View>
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
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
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
    fontSize: 12,
    marginTop: 2,
  },
  infoButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  infoBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 19,
  },
  section: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionNote: {
    fontSize: 13,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tableHeader: {
    borderRadius: 6,
    marginBottom: 2,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tableCell: {
    fontSize: 14,
  },
  boldCell: {
    fontWeight: '600',
  },
  // Column widths for offset table
  cellAngle: {
    width: '30%',
  },
  cellMultiplier: {
    width: '35%',
    textAlign: 'center',
  },
  cellShrinkage: {
    width: '35%',
    textAlign: 'right',
  },
  // Column widths for stub deduction table
  cellSize: {
    width: '34%',
  },
  cellEmt: {
    width: '33%',
    textAlign: 'center',
  },
  cellRigid: {
    width: '33%',
    textAlign: 'right',
  },
  formulaBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 6,
  },
  formulaText: {
    fontSize: 13,
    textAlign: 'center',
  },
  formulaBold: {
    fontWeight: '700',
  },
  tableFootnote: {
    fontSize: 11,
    marginTop: 8,
    fontStyle: 'italic',
  },
  exampleBox: {
    padding: 10,
    borderRadius: 6,
    marginBottom: 12,
  },
  exampleText: {
    fontSize: 13,
    fontWeight: '500',
  },
  saddleCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  saddleType: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  saddleDetail: {
    fontSize: 14,
    marginBottom: 4,
  },
  saddleNote: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    flexDirection: 'row',
    gap: 8,
  },
  tipBullet: {
    fontSize: 16,
    fontWeight: '700',
  },
  tipText2: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default TableConduitBending;