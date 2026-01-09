import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, X } from 'lucide-react-native';

const JobsHeader = ({
  searchQuery,
  setSearchQuery,
  activeStatusTab,
  filteredJobsCount,
  statusConfig,
  colors
}) => {
  const getTabTitle = () => {
    switch (activeStatusTab) {
      case 'all':
        return 'All Jobs';
      case 'scheduled':
        return 'Scheduled Jobs';
      case 'in-progress':
        return 'In Progress Jobs';
      case 'completed':
        return 'Completed Jobs';
      default:
        return 'All Jobs';
    }
  };

  return (
    <View>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[
          styles.searchInputWrapper,
          { 
            borderColor: colors.border,
            backgroundColor: colors.inputBg 
          }
        ]}>
          <Search 
            size={18} 
            color={colors.subtext}
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search jobs..."
            placeholderTextColor={colors.subtext}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[
              styles.searchInput,
              { color: colors.text }
            ]}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              activeOpacity={0.7}
            >
              <X size={18} color={colors.subtext} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Section Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {getTabTitle()}
        </Text>
        <View style={[
          styles.countBadge,
          { 
            backgroundColor: colors.cardBg,
            borderColor: colors.border 
          }
        ]}>
          <Text style={[styles.countText, { color: colors.subtext }]}>
            {filteredJobsCount} {filteredJobsCount === 1 ? 'job' : 'jobs'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    marginBottom: 16,
  },
  searchInputWrapper: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
  countText: {
    fontSize: 14,
  },
});

export default JobsHeader;