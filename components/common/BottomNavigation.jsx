import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Home, Wrench, Briefcase, FileText, Receipt } from 'lucide-react-native';
import { getColors } from '../../constants/theme';

const tabs = [
  { name: 'index', label: 'Home', path: '/' },
  { name: 'tools', label: 'Tools', path: '/tools' },
  { name: 'jobs', label: 'Jobs', path: '/jobs' },
  { name: 'estimates', label: 'Estimates', path: '/estimates' },
  { name: 'invoices', label: 'Invoices', path: '/invoices' },
];

// Icons defined outside to prevent recreation
const TabIcon = React.memo(({ name, active, activeColor, inactiveColor }) => {
  const color = active ? activeColor : inactiveColor;
  const strokeWidth = active ? 2.5 : 2;
  
  switch (name) {
    case 'index': return <Home size={22} color={color} strokeWidth={strokeWidth} />;
    case 'tools': return <Wrench size={22} color={color} strokeWidth={strokeWidth} />;
    case 'jobs': return <Briefcase size={22} color={color} strokeWidth={strokeWidth} />;
    case 'estimates': return <FileText size={22} color={color} strokeWidth={strokeWidth} />;
    case 'invoices': return <Receipt size={22} color={color} strokeWidth={strokeWidth} />;
    default: return null;
  }
});

const BottomNavigation = React.memo(({ isDarkMode, onToolsPress, currentTab }) => {
  const insets = useSafeAreaInsets();
  const colors = getColors(isDarkMode);

  const activeColor = colors.blue || '#3b82f6';
  const inactiveColor = isDarkMode ? '#9ca3af' : '#6b7280';
  const bgColor = isDarkMode ? '#1a1a1a' : '#ffffff';
  const borderColor = isDarkMode ? '#2a2a2a' : 'transparent';

  // Use navigate instead of push - better for tab navigation
  const handlePress = useCallback((tab) => {
    if (tab.name === 'tools' && currentTab === 'tools') {
      onToolsPress?.();
      return;
    }
    // Use navigate for tab-style navigation (doesn't stack)
    router.navigate(tab.path);
  }, [currentTab, onToolsPress]);

  return (
    <View 
      style={[
        styles.container, 
        { 
          backgroundColor: bgColor,
          borderTopColor: borderColor,
          borderTopWidth: isDarkMode ? 1 : 0,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          ...Platform.select({
            ios: {
              shadowColor: '#000000',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: isDarkMode ? 0.3 : 0.1,
              shadowRadius: 12,
            },
            android: {
              elevation: 16,
            },
          }),
        }
      ]}
    >
      {tabs.map((tab) => {
        const active = currentTab === (tab.name === 'index' ? 'index' : tab.name);
        
        return (
          <View key={tab.name} style={styles.tabWrapper}>
            <TouchableOpacity
              onPress={() => handlePress(tab)}
              style={styles.tab}
              activeOpacity={0.6}
            >
              <TabIcon 
                name={tab.name}
                active={active}
                activeColor={activeColor}
                inactiveColor={inactiveColor}
              />
              <Text 
                style={[
                  styles.label,
                  { 
                    color: active ? activeColor : inactiveColor,
                    fontWeight: active ? '600' : '500',
                  }
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingTop: 10,
    minHeight: 85,
  },
  tabWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  label: {
    fontSize: 10,
    marginTop: 5,
    textAlign: 'center',
  },
});

export default BottomNavigation;