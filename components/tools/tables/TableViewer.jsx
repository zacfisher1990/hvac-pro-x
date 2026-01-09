import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { ChevronLeft, Construction } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

// Import table components
import Table310_16 from './Table310_16';
import Table310_17 from './Table310_17';
import Table310_18 from './Table310_18';
import Table310_15_B_1 from './Table310_15_B_1';
import Table310_15_C_1 from './Table310_15_C_1';
import Table210_24 from './Table210_24';
import Table240_6_A from './Table240_6_A';
import Table250_66 from './Table250_66';
import Table250_122 from './Table250_122';
import Table314_16_A from './Table314_16_A';
import Table314_16_B from './Table314_16_B';
import Table9_8 from './Table9_8';
import Table9_9 from './Table9_9';
import Table9_1 from './Table9_1';
import Table9_4 from './Table9_4';
import Table9_5 from './Table9_5';
import TableAnnexC from './TableAnnexC';
import Table430_247 from './Table430_247';
import Table430_248 from './Table430_248';
import Table430_250 from './Table430_250';
import Table430_52 from './Table430_52';
import Table430_7_B from './Table430_7_B';
import TableConduitBending from './TableConduitBending';

// Map of available table components
const tableComponents = {
  'table-310-16': Table310_16,
  'table-310-17': Table310_17,
  'table-310-18': Table310_18,
  'table-310-15-b-1': Table310_15_B_1,
  'table-310-15-c-1': Table310_15_C_1,
  'table-210-24': Table210_24,
  'table-240-6-a': Table240_6_A,
  'table-250-66': Table250_66,
  'table-250-122': Table250_122,
  'table-314-16-a': Table314_16_A,
  'table-314-16-b': Table314_16_B,
  'table-8': Table9_8,
  'table-9': Table9_9,
  'table-1': Table9_1,
  'table-4': Table9_4,
  'table-5': Table9_5,
  'annex-c': TableAnnexC,
  'table-430-247': Table430_247,
  'table-430-248': Table430_248,
  'table-430-250': Table430_250,
  'table-430-52': Table430_52,
  'table-430-7-b': Table430_7_B,
  'conduit-bending': TableConduitBending,
  // Add more tables as they're built:
  // 'table-430-250': Table430_250,
  // etc.
};

const TableViewer = ({ 
  table, 
  onBack, 
  isDarkMode = false 
}) => {
  const colors = getColors(isDarkMode);

  // Check if we have a component for this table
  const TableComponent = tableComponents[table.id];

  // If we have a dedicated component, render it
  if (TableComponent) {
    return (
      <TableComponent 
        isDarkMode={isDarkMode} 
        onBack={onBack} 
      />
    );
  }

  // Otherwise, show a "coming soon" placeholder
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: table.color || '#3b82f6' }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{table.title}</Text>
          <Text style={styles.headerSubtitle}>{table.subtitle}</Text>
        </View>
      </View>

      {/* Coming Soon Content */}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={[styles.comingSoonCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.iconContainer, { backgroundColor: `${table.color}15` }]}>
            <Construction size={48} color={table.color} />
          </View>
          <Text style={[styles.comingSoonTitle, { color: colors.text }]}>
            Interactive Table Coming Soon
          </Text>
          <Text style={[styles.comingSoonText, { color: colors.subtext }]}>
            {table.description}
          </Text>
        </View>

        {/* Reference Info */}
        <View style={[styles.referenceCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.referenceTitle, { color: colors.text }]}>
            Quick Reference
          </Text>
          <Text style={[styles.referenceText, { color: colors.subtext }]}>
            For now, please refer to your NEC codebook for {table.title}. 
            The interactive version will be available in a future update.
          </Text>
          <View style={[styles.tipBox, { backgroundColor: `${table.color}10` }]}>
            <Text style={[styles.tipText, { color: table.color }]}>
              💡 Tip: Use this app's calculators for quick ampacity lookups, 
              voltage drop calculations, and conduit fill computations.
            </Text>
          </View>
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  comingSoonCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  comingSoonText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  referenceCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  referenceTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  referenceText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tipBox: {
    borderRadius: 8,
    padding: 12,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
  },
});

export default TableViewer;