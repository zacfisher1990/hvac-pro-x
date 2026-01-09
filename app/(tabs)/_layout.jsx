import { Tabs, usePathname } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Wrench, Briefcase, FileText, Receipt, User } from 'lucide-react-native';
import React, { useMemo, useCallback } from 'react';
import Header, { HEADER_HEIGHT } from '../../components/common/Header';
import BottomNavigation from '../../components/common/BottomNavigation';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';

/**
 * Tab Layout with Fixed Header and Custom Bottom Navigation
 * 
 * Place this file at: app/(tabs)/_layout.jsx
 */

// Static - defined outside component to prevent recreation
const SCREEN_HEADERS = {
  index: { title: 'Home', icon: Home },
  tools: { title: 'Tools', icon: Wrench },
  jobs: { title: 'Jobs', icon: Briefcase },
  estimates: { title: 'Estimates', icon: FileText },
  invoices: { title: 'Invoices', icon: Receipt },
  account: { title: 'Account', icon: User },
  invitations: { title: 'Invitations', icon: User },
  timecard: { title: 'Time Card', icon: User },
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  
  const { 
    isDarkMode, 
    setIsDarkMode, 
    showMenu, 
    setShowMenu, 
    handleNavigate,
    clockedInJob,
    triggerToolsReset,
    setTriggerToolsReset,
    currentCalculator,
    setCurrentCalculator,
  } = useApp();
  
  // Memoize currentTab to prevent recalculation
  const currentTab = useMemo(() => {
    if (pathname === '/' || pathname === '/index') return 'index';
    const tab = pathname.replace('/', '').split('/')[0];
    return tab || 'index';
  }, [pathname]);
  
  const colors = getColors(isDarkMode);
  const totalHeaderHeight = HEADER_HEIGHT + insets.top;

  // Memoize the back handler
  const handleBack = useCallback(() => {
    setCurrentCalculator(null);
    setTriggerToolsReset(prev => prev + 1);
  }, [setCurrentCalculator, setTriggerToolsReset]);

  // Memoize header info to prevent unnecessary re-renders
  const headerInfo = useMemo(() => {
    if (currentTab === 'tools' && currentCalculator) {
      return {
        title: currentCalculator.title,
        icon: Wrench,
        showBackButton: true,
        onBack: handleBack,
      };
    }
    return SCREEN_HEADERS[currentTab] || SCREEN_HEADERS.index;
  }, [currentTab, currentCalculator, handleBack]);

  // Handle tools tab press (reset to menu if already on tools)
  const handleToolsPress = useCallback(() => {
    setCurrentCalculator(null);
    setTriggerToolsReset(prev => prev + 1);
  }, [setCurrentCalculator, setTriggerToolsReset]);

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header - rendered first, positioned absolute */}
      <View style={styles.headerWrapper} pointerEvents="box-none">
        <Header
          headerInfo={headerInfo}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          showMenu={showMenu}
          setShowMenu={setShowMenu}
          onNavigate={handleNavigate}
          clockedInJob={clockedInJob}
        />
      </View>

      {/* Tab Navigator - hidden tab bar, we use our own */}
      <View style={[styles.tabContent, { paddingTop: totalHeaderHeight }]}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: 'none' },
            lazy: false,
            freezeOnBlur: true,
          }}
        >
          <Tabs.Screen name="index" />
          <Tabs.Screen name="tools" />
          <Tabs.Screen name="jobs" />
          <Tabs.Screen name="estimates" />
          <Tabs.Screen name="invoices" />
          {/* Hidden screens - accessible via header menu but not in tab bar */}
          <Tabs.Screen name="account" options={{ href: null }} />
          <Tabs.Screen name="invitations" options={{ href: null }} />
          <Tabs.Screen name="timecard" options={{ href: null }} />
        </Tabs>
      </View>

      {/* Custom Bottom Navigation */}
      <BottomNavigation 
        isDarkMode={isDarkMode}
        onToolsPress={handleToolsPress}
        currentTab={currentTab}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  headerWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    // Removed bottom: 0 - let it size to content
    zIndex: 1000,
  },
});