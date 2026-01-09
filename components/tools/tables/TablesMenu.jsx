import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { 
  Table, 
  Zap, 
  Cable, 
  Thermometer, 
  Box,
  Ruler,
  Shield,
  Settings,
  Gauge,
  CircleDot,
  GitBranch,
  Flame
} from 'lucide-react-native';

// NEC Tables organized by category
const necTables = {
  'Ampacity Tables': [
    { 
      id: 'table-310-16', 
      title: 'Table 310.16', 
      subtitle: 'Conductor Ampacities (0-2000V)',
      description: 'Allowable ampacities for insulated conductors rated 0-2000V in raceway, cable, or earth. The most commonly used ampacity table.',
      icon: Zap,
      color: '#3b82f6'
    },
    { 
      id: 'table-310-17', 
      title: 'Table 310.17', 
      subtitle: 'Single Conductors in Free Air',
      description: 'Ampacities for single insulated conductors in free air, based on 30°C ambient. Higher values than 310.16 due to better heat dissipation.',
      icon: Zap,
      color: '#3b82f6'
    },
    { 
      id: 'table-310-18', 
      title: 'Table 310.18', 
      subtitle: 'High-Temp Conductors (150°C-250°C)',
      description: 'Ampacities for high-temperature conductors (Type Z, FEP, PFA, etc.) in raceway or cable. Based on 40°C ambient.',
      icon: Flame,
      color: '#dc2626'
    },
    { 
      id: 'table-310-15-b-1', 
      title: 'Table 310.15(B)(1)', 
      subtitle: 'Ambient Temperature Correction',
      description: 'Correction factors for ambient temperatures other than 30°C (86°F). Multiply ampacity by these factors.',
      icon: Thermometer,
      color: '#ef4444'
    },
    { 
      id: 'table-310-15-c-1', 
      title: 'Table 310.15(C)(1)', 
      subtitle: 'Conductor Adjustment Factors',
      description: 'Adjustment factors for more than three current-carrying conductors in raceway or cable.',
      icon: Cable,
      color: '#f59e0b'
    },
  ],
  'Branch Circuit Tables': [
    { 
      id: 'table-210-24', 
      title: 'Table 210.24', 
      subtitle: 'Branch Circuit Requirements Summary',
      description: 'Summary of branch-circuit requirements including conductor sizes, overcurrent protection, and outlet device ratings.',
      icon: GitBranch,
      color: '#8b5cf6'
    },
  ],
  'Conduit Bending': [
    { 
      id: 'conduit-bending', 
      title: 'Conduit Bending', 
      subtitle: 'Multipliers, Deductions & Gain',
      description: 'Quick reference for offset multipliers, shrinkage, 90° stub-up deductions, gain calculations, and saddle bends.',
      icon: Ruler,
      color: '#3b82f6'
    },
  ],
  'Conduit Fill Tables': [
    { 
      id: 'table-1', 
      title: 'Chapter 9, Table 1', 
      subtitle: 'Percent Conduit Fill',
      description: 'Maximum percent fill for conduit and tubing (40% for 3+ wires, 31% for 2, 53% for 1).',
      icon: CircleDot,
      color: '#8b5cf6'
    },
    { 
      id: 'table-4', 
      title: 'Chapter 9, Table 4', 
      subtitle: 'Conduit Dimensions & Areas',
      description: 'Dimensions and usable areas for EMT, IMC, RMC, PVC, LFNC, and other raceways.',
      icon: Ruler,
      color: '#8b5cf6'
    },
    { 
      id: 'table-5', 
      title: 'Chapter 9, Table 5', 
      subtitle: 'Conductor Dimensions',
      description: 'Dimensions of insulated conductors and fixture wires for conduit fill calculations.',
      icon: Cable,
      color: '#8b5cf6'
    },
    { 
      id: 'annex-c', 
      title: 'Annex C Tables', 
      subtitle: 'Maximum Conductors in Conduit',
      description: 'Pre-calculated maximum number of same-size conductors in various conduit types.',
      icon: Table,
      color: '#8b5cf6'
    },
  ],
  'Box Fill Tables': [
    { 
      id: 'table-314-16-a', 
      title: 'Table 314.16(A)', 
      subtitle: 'Metal Box Fill',
      description: 'Metal box volume and maximum conductors for standard metal boxes.',
      icon: Box,
      color: '#10b981'
    },
    { 
      id: 'table-314-16-b', 
      title: 'Table 314.16(B)', 
      subtitle: 'Box Fill Volume Allowances',
      description: 'Volume allowances per conductor based on wire size (AWG).',
      icon: Box,
      color: '#10b981'
    },
  ],
  'Motor Tables': [
    { 
      id: 'table-430-7-b', 
      title: 'Table 430.7(B)', 
      subtitle: 'Locked-Rotor Code Letters',
      description: 'kVA per horsepower with locked rotor. Used to calculate motor starting current (LRA) from nameplate code letter.',
      icon: Zap,
      color: '#f59e0b'
    },
    { 
      id: 'table-430-247', 
      title: 'Table 430.247', 
      subtitle: 'DC Motor FLC',
      description: 'Full-load current for DC motors based on horsepower and voltage.',
      icon: Settings,
      color: '#f59e0b'
    },
    { 
      id: 'table-430-248', 
      title: 'Table 430.248', 
      subtitle: 'Single-Phase Motor FLC',
      description: 'Full-load current for single-phase AC motors.',
      icon: Settings,
      color: '#f59e0b'
    },
    { 
      id: 'table-430-250', 
      title: 'Table 430.250', 
      subtitle: 'Three-Phase Motor FLC',
      description: 'Full-load current for three-phase AC motors. Commonly used table.',
      icon: Settings,
      color: '#f59e0b'
    },
    { 
      id: 'table-430-52', 
      title: 'Table 430.52', 
      subtitle: 'Motor Branch Circuit Protection',
      description: 'Maximum rating for motor branch-circuit short-circuit and ground-fault protection.',
      icon: Shield,
      color: '#ef4444'
    },
  ],
  'Grounding & Bonding': [
    { 
      id: 'table-250-66', 
      title: 'Table 250.66', 
      subtitle: 'Grounding Electrode Conductor',
      description: 'Size of grounding electrode conductor for AC systems based on service entrance conductor size.',
      icon: Shield,
      color: '#14b8a6'
    },
    { 
      id: 'table-250-122', 
      title: 'Table 250.122', 
      subtitle: 'EGC Sizing',
      description: 'Minimum size equipment grounding conductors based on overcurrent device rating.',
      icon: Shield,
      color: '#14b8a6'
    },
  ],
  'Overcurrent Protection': [
    { 
      id: 'table-240-6-a', 
      title: 'Table 240.6(A)', 
      subtitle: 'Standard Ampere Ratings',
      description: 'Standard ampere ratings for fuses and inverse time circuit breakers.',
      icon: Gauge,
      color: '#ec4899'
    },
  ],
  'Conductor Properties': [
    { 
      id: 'table-8', 
      title: 'Chapter 9, Table 8', 
      subtitle: 'Conductor Properties',
      description: 'DC resistance, stranding, and dimensions of copper and aluminum conductors.',
      icon: Cable,
      color: '#6366f1'
    },
    { 
      id: 'table-9', 
      title: 'Chapter 9, Table 9', 
      subtitle: 'AC Resistance & Reactance',
      description: 'Alternating-current resistance and reactance for 600V cables in conduit.',
      icon: Cable,
      color: '#6366f1'
    },
  ],
};

// Category colors
const categoryColors = {
  'Ampacity Tables': '#3b82f6',
  'Branch Circuit Tables': '#8b5cf6',
  'Conduit Bending': '#3b82f6',
  'Conduit Fill Tables': '#8b5cf6',
  'Box Fill Tables': '#10b981',
  'Motor Tables': '#f59e0b',
  'Grounding & Bonding': '#14b8a6',
  'Overcurrent Protection': '#ec4899',
  'Conductor Properties': '#6366f1',
};

// Category icons
const categoryIcons = {
  'Ampacity Tables': Zap,
  'Branch Circuit Tables': GitBranch,
  'Conduit Bending': Ruler,
  'Conduit Fill Tables': CircleDot,
  'Box Fill Tables': Box,
  'Motor Tables': Settings,
  'Grounding & Bonding': Shield,
  'Overcurrent Protection': Gauge,
  'Conductor Properties': Cable,
};

const TablesMenu = ({ 
  isDarkMode = false, 
  searchQuery = '', 
  onSelectTable,
  colors 
}) => {
  // Filter tables based on search query
  const filterTables = () => {
    if (!searchQuery.trim()) {
      return necTables;
    }

    const query = searchQuery.toLowerCase();
    const filtered = {};

    Object.entries(necTables).forEach(([category, tables]) => {
      const matchingTables = tables.filter(table => 
        table.id.toLowerCase().includes(query) ||
        table.title.toLowerCase().includes(query) ||
        table.subtitle.toLowerCase().includes(query) ||
        table.description.toLowerCase().includes(query)
      );

      if (matchingTables.length > 0) {
        filtered[category] = matchingTables;
      }
    });

    return filtered;
  };

  const filteredTables = filterTables();
  const categories = Object.keys(filteredTables);

  if (categories.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <Table size={48} color={colors.subtext} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Tables Found</Text>
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          Try searching for a table number (e.g., "310.16") or topic (e.g., "ampacity", "motor")
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Results count when searching */}
      {searchQuery.trim() && (
        <Text style={[styles.resultsCount, { color: colors.subtext }]}>
          {Object.values(filteredTables).flat().length} table(s) found
        </Text>
      )}

      {categories.map((category) => {
        const CategoryIcon = categoryIcons[category] || Table;
        const categoryColor = categoryColors[category] || '#6b7280';
        const tables = filteredTables[category];

        return (
          <View key={category} style={styles.categorySection}>
            {/* Category Header */}
            <View style={[styles.categoryHeader, { backgroundColor: `${categoryColor}15` }]}>
              <CategoryIcon size={18} color={categoryColor} />
              <Text style={[styles.categoryTitle, { color: categoryColor }]}>
                {category}
              </Text>
            </View>

            {/* Tables */}
            {tables.map((table) => {
              const TableIcon = table.icon || Table;
              return (
                <TouchableOpacity
                  key={table.id}
                  onPress={() => onSelectTable?.(table)}
                  style={[
                    styles.tableCard,
                    { 
                      backgroundColor: colors.cardBg,
                      borderColor: colors.border,
                    }
                  ]}
                  activeOpacity={0.7}
                >
                  <View style={[styles.tableIconContainer, { backgroundColor: `${table.color}15` }]}>
                    <TableIcon size={20} color={table.color} />
                  </View>
                  <View style={styles.tableContent}>
                    <Text style={[styles.tableTitle, { color: colors.text }]}>
                      {table.title}
                    </Text>
                    <Text style={[styles.tableSubtitle, { color: table.color }]}>
                      {table.subtitle}
                    </Text>
                    <Text style={[styles.tableDescription, { color: colors.subtext }]} numberOfLines={2}>
                      {table.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      })}

      {/* Footer note */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.subtext }]}>
          Based on NEC 2023. Always verify with your local code edition.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  resultsCount: {
    fontSize: 13,
    marginBottom: 4,
  },
  categorySection: {
    marginBottom: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  tableCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  tableIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableContent: {
    flex: 1,
    gap: 2,
  },
  tableTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  tableSubtitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  tableDescription: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  emptyContainer: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default TablesMenu;