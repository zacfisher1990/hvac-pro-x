import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import Tools from '../../components/tools/Tools';

/**
 * Tools Screen
 * 
 * Place this file at: app/(tabs)/tools.jsx
 * 
 * Uses the Tools component which includes:
 * - Tabs (Calculators, Tables, Schematics, Code)
 * - Search bar
 * - Calculator menu grid
 * - Internal navigation to individual calculators
 */

export default function ToolsScreen() {
  const { isDarkMode } = useApp();
  const colors = getColors(isDarkMode);

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <Tools isDarkMode={isDarkMode} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});