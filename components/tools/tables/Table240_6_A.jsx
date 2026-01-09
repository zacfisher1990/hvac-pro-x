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

const Table240_6_A = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Standard Ampere Ratings per NEC Table 240.6(A)
  // Organized in rows for display (groups of values)
  const standardRatings = [
    15, 20, 25, 30, 35, 40, 45,
    50, 60, 70, 80, 90, 100, 110,
    125, 150, 175, 200, 225,
    250, 300, 350, 400, 450,
    500, 600, 700, 800,
    1000, 1200, 1600,
    2000, 2500,
    3000, 4000, 5000, 6000
  ];

  // Additional fuse ratings (601A and above, per 240.6(A) notes)
  const additionalFuseRatings = [
    601, 700, 800, 1000, 1200,
    1600, 2000, 2500, 3000,
    4000, 5000, 6000
  ];

  const filteredRatings = useMemo(() => {
    if (!searchTerm.trim()) return standardRatings;
    const searchNum = parseInt(searchTerm, 10);
    if (isNaN(searchNum)) return standardRatings;
    return standardRatings.filter(rating => 
      rating.toString().includes(searchTerm)
    );
  }, [searchTerm]);

  // Group ratings into rows of 7 for display
  const groupedRatings = useMemo(() => {
    const groups = [];
    for (let i = 0; i < filteredRatings.length; i += 7) {
      groups.push(filteredRatings.slice(i, i + 7));
    }
    return groups;
  }, [filteredRatings]);

  const tableColors = {
    headerBg: '#ec4899', // Pink for overcurrent protection
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#4a1942' : '#fce7f3',
    subHeaderText: isDarkMode ? '#f9a8d4' : '#9d174d',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    highlightBg: isDarkMode ? '#3730a3' : '#e0e7ff',
  };

  // Common ratings that are frequently used
  const commonRatings = [15, 20, 30, 40, 50, 60, 100, 150, 200, 225, 400, 600, 800, 1200, 2000];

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
          <Text style={styles.headerTitle}>Table 240.6(A)</Text>
          <Text style={styles.headerSubtitle}>
            Standard Ampere Ratings for Fuses and Inverse Time Circuit Breakers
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
            • These are the standard ampere ratings recognized by the NEC for fuses and inverse time circuit breakers.
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • Additional standard ampere ratings for fuses are 1, 3, 6, 10, and 601 amperes.
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • The use of fuses and inverse time circuit breakers with nonstandard ampere ratings is permitted.
          </Text>
          <Text style={[styles.infoPanelNote, { color: tableColors.headerBg }]}>
            Per NEC 240.6(A) - 2023 Edition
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
            placeholder="Search ampere rating..."
            placeholderTextColor={colors.subtext}
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={[styles.searchInput, { color: colors.text }]}
            keyboardType="numeric"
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
        {/* Main Ratings Table */}
        <View style={[styles.tableCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.tableTitleRow, { backgroundColor: tableColors.subHeaderBg }]}>
            <Text style={[styles.tableTitle, { color: tableColors.subHeaderText }]}>
              Standard Ampere Ratings
            </Text>
          </View>
          
          <View style={styles.ratingsGrid}>
            {filteredRatings.map((rating, index) => {
              const isCommon = commonRatings.includes(rating);
              return (
                <View 
                  key={rating}
                  style={[
                    styles.ratingCell,
                    { 
                      backgroundColor: isCommon 
                        ? (isDarkMode ? '#1e3a5f' : '#dbeafe')
                        : (index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg),
                      borderColor: tableColors.cellBorder,
                    }
                  ]}
                >
                  <Text style={[
                    styles.ratingText, 
                    { 
                      color: isCommon ? (isDarkMode ? '#93c5fd' : '#1e40af') : tableColors.cellText,
                      fontWeight: isCommon ? '700' : '500',
                    }
                  ]}>
                    {rating}A
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Quick Reference Card */}
        <View style={[styles.referenceCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.referenceTitle, { color: colors.text }]}>
            Quick Reference
          </Text>
          
          <View style={styles.referenceSection}>
            <Text style={[styles.referenceSectionTitle, { color: tableColors.headerBg }]}>
              Residential Branch Circuits
            </Text>
            <Text style={[styles.referenceText, { color: colors.subtext }]}>
              15A - General lighting/receptacles{'\n'}
              20A - Kitchen, bath, laundry, garage{'\n'}
              30A - Dryers, water heaters (240V){'\n'}
              40A/50A - Ranges, ovens (240V)
            </Text>
          </View>

          <View style={styles.referenceSection}>
            <Text style={[styles.referenceSectionTitle, { color: tableColors.headerBg }]}>
              Common Service Sizes
            </Text>
            <Text style={[styles.referenceText, { color: colors.subtext }]}>
              100A - Small residential{'\n'}
              150A - Medium residential{'\n'}
              200A - Standard residential{'\n'}
              400A - Large residential/small commercial
            </Text>
          </View>

          <View style={styles.referenceSection}>
            <Text style={[styles.referenceSectionTitle, { color: tableColors.headerBg }]}>
              Additional Fuse-Only Ratings
            </Text>
            <Text style={[styles.referenceText, { color: colors.subtext }]}>
              1A, 3A, 6A, 10A, 601A
            </Text>
          </View>
        </View>

        {/* Legend */}
        <View style={[styles.legendCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.legendTitle, { color: colors.text }]}>Legend</Text>
          <View style={styles.legendRow}>
            <View style={[styles.legendSwatch, { backgroundColor: isDarkMode ? '#1e3a5f' : '#dbeafe' }]} />
            <Text style={[styles.legendText, { color: colors.subtext }]}>
              Commonly used ratings (highlighted)
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Showing {filteredRatings.length} of {standardRatings.length} ratings
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Based on NEC 2023, Table 240.6(A)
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
  },
  tableCard: {
    marginHorizontal: 12,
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
  ratingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  ratingCell: {
    width: '20%',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: -0.5,
  },
  ratingText: {
    fontSize: 14,
    textAlign: 'center',
  },
  referenceCard: {
    marginHorizontal: 12,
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
  legendCard: {
    marginHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendSwatch: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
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

export default Table240_6_A;