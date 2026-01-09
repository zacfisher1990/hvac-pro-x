import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, Zap, ToggleLeft, Cable, Home, AlertTriangle, CircuitBoard } from 'lucide-react-native';

// Import SVG schematic components
import ThreePhaseMotorConnections from './ThreePhaseMotorConnections';
// Import more as you create them:
import ThreeWaySwitch from './ThreeWaySwitch';
import FourWaySwitch from './FourWaySwitch';
// import GFCIDownstream from './GFCIDownstream';

const SchematicsMenu = ({ 
  onSelectSchematic, 
  isDarkMode, 
  searchQuery = '',
  colors 
}) => {
  // Schematic categories with their items
  const schematicCategories = [
    {
      name: 'Motors',
      icon: Zap,
      schematics: [
        { 
          id: 'three-phase-motor', 
          name: '3-Phase Motor Connections', 
          description: '9-lead motor wiring for Wye and Delta, high and low voltage',
          SvgComponent: ThreePhaseMotorConnections, // SVG component
          keywords: 'motor three phase 3 phase wye star delta high voltage low voltage 9 lead',
          notes: 'Use high voltage configuration when supply matches motor high voltage rating. Use low voltage when supply matches motor low voltage rating. Never mix configurations.',
          necReference: 'NEC Article 430 - Motors, Motor Circuits, and Controllers'
        },
        // Add more motor schematics here
      ]
    },
    {
      name: 'Switching',
      icon: ToggleLeft,
      schematics: [
        // Uncomment as you create these:
        { 
          id: 'three-way-switch', 
          name: '3-Way Switch', 
          description: 'Control a light from two locations',
          SvgComponent: ThreeWaySwitch,
          keywords: 'three way switch 3 way lighting',
          notes: 'Travelers connect between the two 3-way switches. Common terminal goes to power (first switch) or load (second switch).',
          necReference: 'NEC 404.2 - Switch Connections'
        },
        { 
          id: 'four-way-switch', 
          name: '4-Way Switch', 
          description: 'Control a light from three or more locations',
          SvgComponent: FourWaySwitch,
          keywords: 'four way switch 4 way lighting',
          notes: '4-way switches go between two 3-way switches. Add more 4-ways for additional control points.',
          necReference: 'NEC 404.2 - Switch Connections'
        },
      ]
    },
    {
      name: 'Receptacles',
      icon: Cable,
      schematics: [
        // { 
        //   id: 'gfci-downstream', 
        //   name: 'GFCI with Downstream Protection', 
        //   description: 'GFCI protecting multiple downstream receptacles',
        //   SvgComponent: GFCIDownstream,
        //   keywords: 'gfci ground fault receptacle downstream load line',
        //   notes: 'LINE terminals connect to power source. LOAD terminals feed downstream receptacles that will be GFCI protected.',
        //   necReference: 'NEC 210.8 - GFCI Protection'
        // },
        // { 
        //   id: 'split-receptacle', 
        //   name: 'Split Receptacle', 
        //   description: 'Half-switched receptacle for lamp control',
        //   SvgComponent: SplitReceptacle,
        //   keywords: 'split receptacle half switched outlet',
        //   notes: 'Break the tab between hot terminals. Top half switched, bottom always hot. Requires 3-wire + ground.',
        //   necReference: 'NEC 210.7 - Receptacles'
        // },
      ]
    },
    {
      name: 'Services & Panels',
      icon: CircuitBoard,
      schematics: [
        // { 
        //   id: 'service-entrance', 
        //   name: 'Residential Service Entrance', 
        //   description: '200A residential service with meter and main panel',
        //   SvgComponent: ServiceEntrance,
        //   keywords: 'service entrance meter main panel 200 amp grounding',
        //   notes: 'Shows meter base, main disconnect, panel, grounding electrode system.',
        //   necReference: 'NEC Article 230 - Services'
        // },
        // { 
        //   id: 'subpanel', 
        //   name: 'Subpanel Wiring', 
        //   description: 'Feeding a subpanel from main panel',
        //   SvgComponent: Subpanel,
        //   keywords: 'subpanel sub panel feeder',
        //   notes: 'Neutral and ground must be separated in subpanel. 4-wire feeder required.',
        //   necReference: 'NEC 250.32 - Buildings or Structures Supplied by a Feeder'
        // },
      ]
    },
    {
      name: 'Low Voltage',
      icon: Home,
      schematics: [
        // { 
        //   id: 'doorbell', 
        //   name: 'Doorbell Circuit', 
        //   description: 'Transformer, button, and chime wiring',
        //   SvgComponent: Doorbell,
        //   keywords: 'doorbell transformer chime button low voltage',
        //   notes: 'Transformer reduces 120V to 16-24V. Use thermostat wire or bell wire.',
        //   necReference: 'NEC Article 725 - Class 1, 2, and 3 Remote-Control Circuits'
        // },
      ]
    },
  ];

  // Category colors
  const categoryColors = {
    'Motors': '#f59e0b',
    'Switching': '#3b82f6',
    'Receptacles': '#10b981',
    'Services & Panels': '#ef4444',
    'Low Voltage': '#8b5cf6'
  };

  // Filter schematics based on search
  const filteredCategories = searchQuery
    ? schematicCategories.map(category => ({
        ...category,
        schematics: category.schematics.filter(schematic =>
          schematic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          schematic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          schematic.keywords.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })).filter(category => category.schematics.length > 0)
    : schematicCategories.filter(category => category.schematics.length > 0);

  // Schematic Card Component with SVG thumbnail
  const SchematicCard = ({ schematic, categoryColor }) => {
    const SvgComponent = schematic.SvgComponent;
    
    return (
      <TouchableOpacity
        onPress={() => onSelectSchematic(schematic)}
        style={[styles.schematicCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.border
        }]}
        activeOpacity={0.7}
      >
        <View style={[styles.imageContainer, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f3f4f6' }]}>
          {SvgComponent ? (
            // Render a small thumbnail of the SVG
            <View style={styles.svgThumbnail}>
              <SvgComponent isDarkMode={isDarkMode} width={56} />
            </View>
          ) : (
            // Fallback icon
            <Zap size={28} color={categoryColor} style={{ opacity: 0.5 }} />
          )}
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.schematicName, { color: colors.text }]} numberOfLines={2}>
            {schematic.name}
          </Text>
          <Text style={[styles.schematicDescription, { color: colors.subtext }]} numberOfLines={2}>
            {schematic.description}
          </Text>
        </View>
        <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}20` }]}>
          <Text style={[styles.categoryBadgeText, { color: categoryColor }]}>
            View
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Check if we have any schematics at all
  const hasAnySchematics = schematicCategories.some(cat => cat.schematics.length > 0);

  if (!hasAnySchematics) {
    return (
      <View style={[styles.emptyState, { 
        backgroundColor: colors.cardBg,
        borderColor: colors.border 
      }]}>
        <AlertTriangle size={48} color={colors.subtext} />
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          Schematics coming soon!
        </Text>
        <Text style={[styles.emptySubtext, { color: colors.subtext }]}>
          Motor wiring, switching circuits, and more.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Schematic Categories */}
      {filteredCategories.map((category) => {
        const CategoryIcon = category.icon;
        return (
          <View key={category.name} style={styles.section}>
            <View style={styles.categoryHeader}>
              <View style={[styles.categoryIndicator, { backgroundColor: categoryColors[category.name] || '#6b7280' }]} />
              <CategoryIcon size={18} color={categoryColors[category.name] || '#6b7280'} />
              <Text style={[styles.categoryTitle, { color: colors.text }]}>
                {category.name}
              </Text>
            </View>
            <View style={styles.schematicsList}>
              {category.schematics.map(schematic => (
                <SchematicCard 
                  key={schematic.id} 
                  schematic={schematic} 
                  categoryColor={categoryColors[category.name] || '#6b7280'} 
                />
              ))}
            </View>
          </View>
        );
      })}

      {/* No Results */}
      {searchQuery && filteredCategories.length === 0 && (
        <View style={[styles.emptyState, { 
          backgroundColor: colors.cardBg,
          borderColor: colors.border 
        }]}>
          <Search size={48} color={colors.subtext} />
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            No schematics match your search.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingLeft: 4,
  },
  categoryIndicator: {
    width: 3,
    height: 20,
    borderRadius: 2,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  schematicsList: {
    gap: 12,
  },
  schematicCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  imageContainer: {
    width: 60,
    height: 60,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  svgThumbnail: {
    transform: [{ scale: 0.15 }], // Scale down the SVG for thumbnail
    width: 360,
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    gap: 4,
  },
  schematicName: {
    fontSize: 14,
    fontWeight: '600',
  },
  schematicDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 16,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
  },
});

export default SchematicsMenu;