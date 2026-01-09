import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Calculator, Table, FileCode, Code } from 'lucide-react-native';

const ToolsTabs = ({ 
  activeTab, 
  setActiveTab, 
  colors 
}) => {
  // Tool categories configuration
  const tabs = [
    { id: 'Calculators', label: 'Calculators', icon: Calculator, color: '#3b82f6' },
    { id: 'Tables', label: 'Tables', icon: Table, color: '#6b7280' },
    { id: 'Schematics', label: 'Diagrams', icon: FileCode, color: '#f59e0b' },
    { id: 'Code', label: 'Code', icon: Code, color: '#10b981' },
  ];

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {tabs.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isLast = index === tabs.length - 1;
        
        return (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={[
              styles.tab,
              {
                backgroundColor: isActive 
                  ? `${tab.color}20` 
                  : (colors.text === '#e0e0e0' ? '#374151' : '#f3f4f6'),
                borderRightWidth: isLast ? 0 : 1,
                borderRightColor: colors.border,
              }
            ]}
            activeOpacity={0.7}
          >
            <Icon 
              size={14} 
              color={isActive ? tab.color : colors.text} 
            />
            <Text style={[
              styles.tabText,
              { color: isActive ? tab.color : colors.text }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,  
    paddingHorizontal: 4,
    gap: 4,
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
  },
});

export default ToolsTabs;