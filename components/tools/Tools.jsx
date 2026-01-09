import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet 
} from 'react-native';
import { Search, X } from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import ToolsTabs from './ToolsTabs';
import CalculatorMenu from './calculators/CalculatorMenu';
import CalculatorsContainer from './calculators/CalculatorsContainer';
import TablesMenu from './tables/TablesMenu';
import TableViewer from './tables/TableViewer';
import SchematicsMenu from './schematics/SchematicsMenu';
import SchematicViewer from './schematics/SchematicViewer';
import CodeMenu from './code/CodeMenu';
import UnifiedSearchResults from './UnifiedSearchResults';

const Tools = forwardRef(({ isDarkMode = false, onNavigate }, ref) => {
  const [activeTab, setActiveTab] = useState('Calculators');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCalculator, setSelectedCalculator] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedSchematic, setSelectedSchematic] = useState(null);
  
  // Get context values
  const { triggerToolsReset, handleScroll } = useApp();
  
  const colors = getColors(isDarkMode);

  // Expose reset function to parent via ref
  useImperativeHandle(ref, () => ({
    resetToMenu: () => {
      setSelectedCalculator(null);
      setSelectedTable(null);
      setSelectedSchematic(null);
      setSearchQuery('');
    }
  }));

  // Listen for reset trigger from tab press
  useEffect(() => {
    if (triggerToolsReset > 0) {
      setSelectedCalculator(null);
      setSelectedTable(null);
      setSelectedSchematic(null);
      setSearchQuery('');
    }
  }, [triggerToolsReset]);

  // Handle calculator selection
  const handleSelectCalculator = (calculatorId) => {
    setSearchQuery(''); // Clear search when navigating
    setSelectedCalculator(calculatorId);
  };

  // Handle back from calculator
  const handleBackFromCalculator = () => {
    setSelectedCalculator(null);
  };

  // Handle table selection
  const handleSelectTable = (table) => {
    setSearchQuery(''); // Clear search when navigating
    setSelectedTable(table);
  };

  // Handle back from table
  const handleBackFromTable = () => {
    setSelectedTable(null);
  };

  // Handle schematic selection
  const handleSelectSchematic = (schematic) => {
    setSearchQuery(''); // Clear search when navigating
    setSelectedSchematic(schematic);
  };

  // Handle back from schematic viewer
  const handleBackFromSchematic = () => {
    setSelectedSchematic(null);
  };

  // Handle article selection - for now just shows info, could expand later
  const handleSelectArticle = (article) => {
    setSearchQuery(''); // Clear search when navigating
    // For now, articles are informational only
    // Could add a detail view or external link in the future
    console.log('Selected article:', article.id);
  };

  // Check if we should show unified search results
  const showUnifiedSearch = searchQuery.trim().length > 0;

  // If a calculator is selected, show the CalculatorsContainer
  if (selectedCalculator) {
    return (
      <CalculatorsContainer 
        isDarkMode={isDarkMode}
        initialCalculator={selectedCalculator}
        onBack={handleBackFromCalculator}
      />
    );
  }

  // If a table is selected, show the TableViewer
  if (selectedTable) {
    return (
      <TableViewer
        table={selectedTable}
        onBack={handleBackFromTable}
        isDarkMode={isDarkMode}
      />
    );
  }

  // If a schematic is selected, show the SchematicViewer
  if (selectedSchematic) {
    return (
      <SchematicViewer
        schematic={selectedSchematic}
        onBack={handleBackFromSchematic}
        isDarkMode={isDarkMode}
      />
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.mainBg }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
    >
      {/* Tabs Component */}
      <ToolsTabs 
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSearchQuery(''); // Clear search when switching tabs
        }}
        colors={colors}
      />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { 
          backgroundColor: colors.inputBg,
          borderColor: colors.border 
        }]}>
          <Search size={18} color={colors.subtext} style={styles.searchIcon} />
          <TextInput
            placeholder="Search all tools..."
            placeholderTextColor={colors.subtext}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
            >
              <X size={18} color={colors.subtext} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content - either unified search results or tab content */}
      {showUnifiedSearch ? (
        <UnifiedSearchResults
          searchQuery={searchQuery}
          colors={colors}
          isDarkMode={isDarkMode}
          onSelectCalculator={handleSelectCalculator}
          onSelectTable={handleSelectTable}
          onSelectSchematic={handleSelectSchematic}
          onSelectArticle={handleSelectArticle}
          setActiveTab={setActiveTab}
        />
      ) : (
        <>
          {activeTab === 'Calculators' && (
            <CalculatorMenu 
              isDarkMode={isDarkMode}
              searchQuery="" // Don't pass search query - handled by unified search
              onSelectCalculator={handleSelectCalculator}
              colors={colors}
            />
          )}

          {activeTab === 'Tables' && (
            <TablesMenu 
              isDarkMode={isDarkMode}
              searchQuery="" // Don't pass search query - handled by unified search
              onSelectTable={handleSelectTable}
              colors={colors}
            />
          )}

          {activeTab === 'Schematics' && (
            <SchematicsMenu 
              isDarkMode={isDarkMode}
              searchQuery="" // Don't pass search query - handled by unified search
              onSelectSchematic={handleSelectSchematic}
              colors={colors}
            />
          )}

          {activeTab === 'Code' && (
            <CodeMenu 
              isDarkMode={isDarkMode}
              searchQuery="" // Don't pass search query - handled by unified search
              onSelectArticle={handleSelectArticle}
              colors={colors}
            />
          )}
        </>
      )}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  searchContainer: {
    marginBottom: 16,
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
    paddingVertical: 12,
    fontSize: 15,
  },
  clearButton: {
    padding: 4,
  },
});

export default Tools;