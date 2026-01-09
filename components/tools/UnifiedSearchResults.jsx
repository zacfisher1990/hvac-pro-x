import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { 
  Calculator, 
  Table, 
  FileCode, 
  Code,
  Search,
  Zap,
  Cable,
  Box,
  Settings,
  Shield,
  Gauge,
  GitBranch,
  CircleDot,
  Ruler,
  Flame,
  Thermometer
} from 'lucide-react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// Import SVG components for schematics
import ThreePhaseMotorConnections from './schematics/ThreePhaseMotorConnections';
import ThreeWaySwitch from './schematics/ThreeWaySwitch';
import FourWaySwitch from './schematics/FourWaySwitch';

/**
 * UnifiedSearchResults
 * 
 * Shows search results across all tool categories (Calculators, Tables, Schematics, Code)
 * with category badges and handles navigation to the selected item.
 */

// ============================================
// CALCULATOR DATA (from CalculatorMenu.jsx)
// ============================================
const calculatorCategories = [
  {
    name: 'Installation',
    calculators: [
      { id: 'box-fill', name: 'Box Fill', materialIcon: 'cube-outline', keywords: 'box fill junction cubic inch volume 314' },
      { id: 'pull-box', name: 'Pull Box Sizing', materialIcon: 'cube-scan', keywords: 'pull box junction sizing straight angle u-pull 314.28 raceway conduit' },
      { id: 'conduit-fill', name: 'Conduit Fill', materialIcon: 'pipe', keywords: 'conduit fill emt pvc rigid raceway chapter 9' },
      // Conduit bending commented out until v1.1
      { id: 'underground-depth', name: 'Underground Depth', materialIcon: 'shovel', keywords: 'underground depth burial trench cable direct bury 300.5 nec pvc rmc duct install' },
      { id: 'overhead-clearance', name: 'Overhead Clearance', materialIcon: 'arrow-expand-vertical', keywords: 'overhead clearance aerial height span service drop mast 225 attachment point roof' },
      { id: 'working-space', name: 'Working Space', materialIcon: 'human-male-height', keywords: 'working space clearance 110.26 condition panel switchboard equipment depth width height electrical room' },
      { id: 'support-spacing', name: 'Support Spacing', materialIcon: 'ruler', keywords: 'support spacing straps clamps cable conduit hangers nm romex emt pvc mounting vertical horizontal 300.11 334.30' },
      { id: 'receptacles', name: 'Receptacle Spacing', materialIcon: 'power-socket-us', keywords: 'receptacle outlet gfci plug socket 210.52 counter kitchen bathroom wall spacing' },
      { id: 'lighting', name: 'Lighting', materialIcon: 'lightbulb-on-outline', keywords: 'lighting lumens foot candles fixtures spacing watts illumination' },
      { id: 'phase-color', name: 'Phase Color', materialIcon: 'palette', keywords: 'phase color wire conductor identification circuit panel breaker black red blue brown orange yellow 120 208 277 480' }
    ]
  },
  {
    name: 'Power Calculations',
    calculators: [
      { id: 'voltage-drop', name: 'Voltage Drop', materialIcon: 'trending-down', keywords: 'voltage drop vd wire circuit' },
      { id: 'ohms-law', name: "Ohm's Law", materialIcon: 'omega', keywords: 'ohms law voltage current resistance power series parallel circuit' },
      { id: 'reactance-impedance', name: 'Reactance', materialIcon: 'sine-wave', keywords: 'reactance impedance xl xc capacitive inductive resonance frequency ac circuit' },
      { id: 'power-factor', name: 'Power Factor', materialIcon: 'speedometer', keywords: 'power factor correction pf capacitor kvar cos phi efficiency demand charge penalty savings' },
      { id: 'power-triangle', name: 'Power Triangle', materialIcon: 'triangle-outline', keywords: 'power triangle kva kw kvar apparent real reactive power factor angle phase' },
      { id: 'three-phase-power', name: 'Three-Phase', materialIcon: 'triangle', keywords: 'three phase power 3 phase current voltage kw kva motor industrial commercial wye delta line' },
      { id: 'short-circuit', name: 'Short Circuit', materialIcon: 'flash-alert', keywords: 'short circuit fault current aic sccr available interrupting capacity transformer impedance arc flash' }
    ]
  },
  {
    name: 'Sizing & Rating',
    calculators: [
      { id: 'ampacity', name: 'Ampacity', materialIcon: 'flash', keywords: 'ampacity current rating 310 temperature' },
      { id: 'load-calculations', name: 'Load Calculations', materialIcon: 'chart-bar', keywords: 'load calculation service size residential commercial demand' },
      { id: 'service-entrance', name: 'Service Entrance', materialIcon: 'home-lightning-bolt', keywords: 'service entrance sizing panel main 230' },
      { id: 'grounding-bonding', name: 'Grounding & Bonding', materialIcon: 'earth', keywords: 'grounding bonding ground electrode equipment gec egc jumper 250' }
    ]
  },
  {
    name: 'Equipment',
    calculators: [
      { id: 'motor-calculations', name: 'Motors', materialIcon: 'engine', keywords: 'motor flc protection starter 430' },
      { id: 'transformer-sizing', name: 'Transformers', materialIcon: 'current-ac', keywords: 'transformer kva sizing current primary secondary 450' },
      { id: 'solar-pv', name: 'Solar PV', materialIcon: 'solar-panel', keywords: 'solar pv photovoltaic 690 panel array inverter string conductor ocpd renewable' },
      { id: 'ev-charging', name: 'EV Charging', materialIcon: 'car-electric', keywords: 'ev charging electric vehicle evse 625 charger station load continuous diversity feeder branch circuit nec' }
    ]
  },
  {
    name: 'Utilities',
    calculators: [
      { id: 'unit-conversion', name: 'Unit Conversion', materialIcon: 'swap-horizontal', keywords: 'unit conversion metric imperial feet meters inches millimeters temperature fahrenheit celsius weight pounds kilograms area volume torque pressure electrical watts horsepower' }
    ]
  }
];

// Flatten calculators
const allCalculators = calculatorCategories.flatMap(category => 
  category.calculators.map(calc => ({ 
    ...calc, 
    category: category.name,
    type: 'calculator',
    searchText: `${calc.name} ${calc.keywords}`.toLowerCase()
  }))
);

// ============================================
// TABLES DATA (from TablesMenu.jsx)
// ============================================
const necTables = {
  'Ampacity Tables': [
    { id: 'table-310-16', title: 'Table 310.16', subtitle: 'Conductor Ampacities (0-2000V)', description: 'Allowable ampacities for insulated conductors rated 0-2000V in raceway, cable, or earth.' },
    { id: 'table-310-17', title: 'Table 310.17', subtitle: 'Single Conductors in Free Air', description: 'Ampacities for single insulated conductors in free air, based on 30°C ambient.' },
    { id: 'table-310-18', title: 'Table 310.18', subtitle: 'High-Temp Conductors (150°C-250°C)', description: 'Ampacities for high-temperature conductors (Type Z, FEP, PFA, etc.) in raceway or cable.' },
    { id: 'table-310-15-b-1', title: 'Table 310.15(B)(1)', subtitle: 'Ambient Temperature Correction', description: 'Correction factors for ambient temperatures other than 30°C (86°F).' },
    { id: 'table-310-15-c-1', title: 'Table 310.15(C)(1)', subtitle: 'Conductor Adjustment Factors', description: 'Adjustment factors for more than three current-carrying conductors.' },
  ],
  'Branch Circuit Tables': [
    { id: 'table-210-24', title: 'Table 210.24', subtitle: 'Branch Circuit Requirements Summary', description: 'Summary of branch-circuit requirements including conductor sizes and overcurrent protection.' },
  ],
  'Conduit Bending': [
    { id: 'conduit-bending', title: 'Conduit Bending', subtitle: 'Multipliers, Deductions & Gain', description: 'Quick reference for offset multipliers, shrinkage, 90° stub-up deductions, and saddle bends.' },
  ],
  'Conduit Fill Tables': [
    { id: 'table-1', title: 'Chapter 9, Table 1', subtitle: 'Percent Conduit Fill', description: 'Maximum percent fill for conduit and tubing.' },
    { id: 'table-4', title: 'Chapter 9, Table 4', subtitle: 'Conduit Dimensions & Areas', description: 'Dimensions and usable areas for EMT, IMC, RMC, PVC, LFNC.' },
    { id: 'table-5', title: 'Chapter 9, Table 5', subtitle: 'Conductor Dimensions', description: 'Dimensions of insulated conductors for conduit fill calculations.' },
    { id: 'annex-c', title: 'Annex C Tables', subtitle: 'Maximum Conductors in Conduit', description: 'Pre-calculated maximum number of same-size conductors in various conduit types.' },
  ],
  'Box Fill Tables': [
    { id: 'table-314-16-a', title: 'Table 314.16(A)', subtitle: 'Metal Box Fill', description: 'Metal box volume and maximum conductors for standard metal boxes.' },
    { id: 'table-314-16-b', title: 'Table 314.16(B)', subtitle: 'Box Fill Volume Allowances', description: 'Volume allowances per conductor based on wire size (AWG).' },
  ],
  'Motor Tables': [
    { id: 'table-430-7-b', title: 'Table 430.7(B)', subtitle: 'Locked-Rotor Code Letters', description: 'kVA per horsepower with locked rotor for motor starting current.' },
    { id: 'table-430-247', title: 'Table 430.247', subtitle: 'DC Motor FLC', description: 'Full-load current for DC motors based on horsepower and voltage.' },
    { id: 'table-430-248', title: 'Table 430.248', subtitle: 'Single-Phase Motor FLC', description: 'Full-load current for single-phase AC motors.' },
    { id: 'table-430-250', title: 'Table 430.250', subtitle: 'Three-Phase Motor FLC', description: 'Full-load current for three-phase AC motors.' },
    { id: 'table-430-52', title: 'Table 430.52', subtitle: 'Motor Branch Circuit Protection', description: 'Maximum rating for motor branch-circuit short-circuit and ground-fault protection.' },
  ],
  'Grounding & Bonding': [
    { id: 'table-250-66', title: 'Table 250.66', subtitle: 'Grounding Electrode Conductor', description: 'Size of grounding electrode conductor for AC systems.' },
    { id: 'table-250-122', title: 'Table 250.122', subtitle: 'EGC Sizing', description: 'Minimum size equipment grounding conductors based on overcurrent device rating.' },
  ],
  'Overcurrent Protection': [
    { id: 'table-240-6-a', title: 'Table 240.6(A)', subtitle: 'Standard Ampere Ratings', description: 'Standard ampere ratings for fuses and inverse time circuit breakers.' },
  ],
  'Conductor Properties': [
    { id: 'table-8', title: 'Chapter 9, Table 8', subtitle: 'Conductor Properties', description: 'DC resistance, stranding, and dimensions of copper and aluminum conductors.' },
    { id: 'table-9', title: 'Chapter 9, Table 9', subtitle: 'AC Resistance & Reactance', description: 'Alternating-current resistance and reactance for 600V cables in conduit.' },
  ],
};

// Flatten tables
const allTables = Object.entries(necTables).flatMap(([category, tables]) =>
  tables.map(table => ({
    ...table,
    name: table.title,
    category,
    type: 'table',
    searchText: `${table.title} ${table.subtitle} ${table.description}`.toLowerCase()
  }))
);

// ============================================
// SCHEMATICS DATA (from SchematicsMenu.jsx)
// ============================================
const schematicCategories = [
  {
    name: 'Motors',
    schematics: [
      { 
        id: 'three-phase-motor', 
        name: '3-Phase Motor Connections', 
        description: '9-lead motor wiring for Wye and Delta, high and low voltage',
        SvgComponent: ThreePhaseMotorConnections,
        keywords: 'motor three phase 3 phase wye star delta high voltage low voltage 9 lead',
        notes: 'Use high voltage configuration when supply matches motor high voltage rating. Use low voltage when supply matches motor low voltage rating. Never mix configurations.',
        necReference: 'NEC Article 430 - Motors, Motor Circuits, and Controllers'
      },
    ]
  },
  {
    name: 'Switching',
    schematics: [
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
];

// Flatten schematics
const allSchematics = schematicCategories.flatMap(category =>
  category.schematics.map(schematic => ({
    ...schematic,
    category: category.name,
    type: 'schematic',
    searchText: `${schematic.name} ${schematic.description} ${schematic.keywords}`.toLowerCase()
  }))
);

// ============================================
// CODE ARTICLES DATA (from CodeMenu.jsx)
// Key articles only - for performance
// ============================================
const codeArticles = [
  // Chapter 1
  { id: '90', name: 'Article 90 - Introduction', description: 'Purpose, scope, and enforcement of the NEC', chapter: 'Chapter 1' },
  { id: '100', name: 'Article 100 - Definitions', description: 'Definitions of terms used throughout the NEC', chapter: 'Chapter 1' },
  { id: '110', name: 'Article 110 - Requirements for Electrical Installations', description: 'General requirements including working clearances', chapter: 'Chapter 1' },
  // Chapter 2
  { id: '210', name: 'Article 210 - Branch Circuits', description: 'Branch circuit ratings, outlet requirements, GFCI/AFCI', chapter: 'Chapter 2' },
  { id: '220', name: 'Article 220 - Load Calculations', description: 'Methods for calculating electrical loads', chapter: 'Chapter 2' },
  { id: '230', name: 'Article 230 - Services', description: 'Service entrance conductors, equipment, disconnects', chapter: 'Chapter 2' },
  { id: '240', name: 'Article 240 - Overcurrent Protection', description: 'Fuses, circuit breakers, overcurrent device ratings', chapter: 'Chapter 2' },
  { id: '250', name: 'Article 250 - Grounding and Bonding', description: 'Comprehensive grounding and bonding requirements', chapter: 'Chapter 2' },
  // Chapter 3
  { id: '300', name: 'Article 300 - General Wiring Methods', description: 'General wiring method requirements', chapter: 'Chapter 3' },
  { id: '310', name: 'Article 310 - Conductors', description: 'Conductor ampacity tables, insulation types', chapter: 'Chapter 3' },
  { id: '314', name: 'Article 314 - Boxes', description: 'Box fill calculations, sizing, installation', chapter: 'Chapter 3' },
  { id: '334', name: 'Article 334 - NM Cable (Romex)', description: 'Romex cable uses, installation limits', chapter: 'Chapter 3' },
  { id: '344', name: 'Article 344 - RMC', description: 'Rigid metal conduit installation', chapter: 'Chapter 3' },
  { id: '352', name: 'Article 352 - PVC Conduit', description: 'PVC conduit installation, expansion, support', chapter: 'Chapter 3' },
  { id: '358', name: 'Article 358 - EMT', description: 'EMT installation, bends, supports, connections', chapter: 'Chapter 3' },
  // Chapter 4
  { id: '404', name: 'Article 404 - Switches', description: 'Switch ratings, installation, grounding', chapter: 'Chapter 4' },
  { id: '406', name: 'Article 406 - Receptacles', description: 'Receptacle ratings, GFCI, tamper-resistant', chapter: 'Chapter 4' },
  { id: '408', name: 'Article 408 - Panelboards', description: 'Panel installation, clearances, directory', chapter: 'Chapter 4' },
  { id: '430', name: 'Article 430 - Motors', description: 'Motor installation, protection, conductors', chapter: 'Chapter 4' },
  { id: '440', name: 'Article 440 - HVAC Equipment', description: 'Air conditioning and refrigeration equipment', chapter: 'Chapter 4' },
  { id: '450', name: 'Article 450 - Transformers', description: 'Transformer installation, overcurrent protection', chapter: 'Chapter 4' },
  // Chapter 5
  { id: '500', name: 'Article 500 - Hazardous Locations', description: 'Classification of hazardous locations', chapter: 'Chapter 5' },
  { id: '517', name: 'Article 517 - Health Care Facilities', description: 'Hospital and medical facility requirements', chapter: 'Chapter 5' },
  { id: '590', name: 'Article 590 - Temporary Installations', description: 'Construction site temporary power', chapter: 'Chapter 5' },
  // Chapter 6
  { id: '625', name: 'Article 625 - EV Charging', description: 'EV charging station installation requirements', chapter: 'Chapter 6' },
  { id: '680', name: 'Article 680 - Swimming Pools', description: 'Pool, spa, and fountain electrical requirements', chapter: 'Chapter 6' },
  { id: '690', name: 'Article 690 - Solar PV Systems', description: 'Solar panel installation requirements', chapter: 'Chapter 6' },
  { id: '700', name: 'Article 700 - Emergency Systems', description: 'Emergency power and lighting requirements', chapter: 'Chapter 6' },
  { id: '706', name: 'Article 706 - Energy Storage', description: 'Battery storage system requirements', chapter: 'Chapter 6' },
];

// Convert to searchable format
const allCodeArticles = codeArticles.map(article => ({
  ...article,
  title: article.name,
  category: article.chapter,
  type: 'code',
  searchText: `${article.id} ${article.name} ${article.description}`.toLowerCase()
}));

// ============================================
// Category colors and icons
// ============================================
const typeConfig = {
  calculator: { 
    label: 'Calculator', 
    color: '#3b82f6', 
    Icon: Calculator,
    bgColor: '#dbeafe'
  },
  table: { 
    label: 'Table', 
    color: '#8b5cf6', 
    Icon: Table,
    bgColor: '#ede9fe'
  },
  schematic: { 
    label: 'Schematic', 
    color: '#f59e0b', 
    Icon: FileCode,
    bgColor: '#fef3c7'
  },
  code: { 
    label: 'Code', 
    color: '#10b981', 
    Icon: Code,
    bgColor: '#d1fae5'
  },
};

const UnifiedSearchResults = ({
  searchQuery,
  colors,
  isDarkMode,
  onSelectCalculator,
  onSelectTable,
  onSelectSchematic,
  onSelectArticle,
  setActiveTab,
}) => {
  const query = searchQuery.toLowerCase().trim();
  
  // Search across all categories
  const searchResults = [];
  
  // Search calculators
  allCalculators.forEach(calc => {
    if (calc.searchText.includes(query)) {
      searchResults.push(calc);
    }
  });
  
  // Search tables
  allTables.forEach(table => {
    if (table.searchText.includes(query)) {
      searchResults.push(table);
    }
  });
  
  // Search schematics
  allSchematics.forEach(schematic => {
    if (schematic.searchText.includes(query)) {
      searchResults.push(schematic);
    }
  });
  
  // Search code articles
  allCodeArticles.forEach(article => {
    if (article.searchText.includes(query)) {
      searchResults.push(article);
    }
  });

  // Handle item selection
  const handleSelect = (item) => {
    switch (item.type) {
      case 'calculator':
        setActiveTab('Calculators');
        onSelectCalculator(item.id);
        break;
      case 'table':
        setActiveTab('Tables');
        onSelectTable(item);
        break;
      case 'schematic':
        setActiveTab('Schematics');
        onSelectSchematic(item);
        break;
      case 'code':
        setActiveTab('Code');
        onSelectArticle(item);
        break;
    }
  };

  // No results
  if (searchResults.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <Search size={48} color={colors.subtext} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Results</Text>
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          No tools found matching "{searchQuery}"
        </Text>
      </View>
    );
  }

  // Group results by type for better organization
  const groupedResults = {
    calculator: searchResults.filter(r => r.type === 'calculator'),
    table: searchResults.filter(r => r.type === 'table'),
    schematic: searchResults.filter(r => r.type === 'schematic'),
    code: searchResults.filter(r => r.type === 'code'),
  };

  return (
    <View style={styles.container}>
      {/* Results count */}
      <Text style={[styles.resultsCount, { color: colors.subtext }]}>
        {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchQuery}"
      </Text>

      {/* Grouped results */}
      {Object.entries(groupedResults).map(([type, items]) => {
        if (items.length === 0) return null;
        
        const config = typeConfig[type];
        const TypeIcon = config.Icon;
        
        return (
          <View key={type} style={styles.resultGroup}>
            {/* Group header */}
            <View style={[styles.groupHeader, { backgroundColor: isDarkMode ? `${config.color}20` : config.bgColor }]}>
              <TypeIcon size={16} color={config.color} />
              <Text style={[styles.groupTitle, { color: config.color }]}>
                {config.label}s ({items.length})
              </Text>
            </View>
            
            {/* Items */}
            {items.map((item) => (
              <TouchableOpacity
                key={`${item.type}-${item.id}`}
                onPress={() => handleSelect(item)}
                style={[styles.resultCard, { 
                  backgroundColor: colors.cardBg, 
                  borderColor: colors.border 
                }]}
                activeOpacity={0.7}
              >
                {/* Icon */}
                <View style={[styles.resultIcon, { backgroundColor: `${config.color}15` }]}>
                  {item.materialIcon ? (
                    <MaterialCommunityIcons 
                      name={item.materialIcon} 
                      size={20} 
                      color={config.color} 
                    />
                  ) : (
                    <TypeIcon size={20} color={config.color} />
                  )}
                </View>
                
                {/* Content */}
                <View style={styles.resultContent}>
                  <Text style={[styles.resultTitle, { color: colors.text }]}>
                    {item.name || item.title}
                  </Text>
                  {item.subtitle && (
                    <Text style={[styles.resultSubtitle, { color: config.color }]} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  )}
                  {item.category && (
                    <Text style={[styles.resultCategory, { color: colors.subtext }]} numberOfLines={1}>
                      {item.category}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  resultsCount: {
    fontSize: 13,
    marginBottom: 12,
  },
  resultGroup: {
    marginBottom: 16,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  resultIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultContent: {
    flex: 1,
    gap: 2,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  resultSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  resultCategory: {
    fontSize: 12,
  },
  emptyContainer: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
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
  },
});

export default UnifiedSearchResults;