// app/(tabs)/account.jsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import Account from '../../components/account';

/**
 * Account Screen (Inside Tabs - keeps nav bar visible)
 * 
 * Place this file at: app/(tabs)/account.jsx
 */

export default function AccountScreen() {
  const { isDarkMode } = useApp();
  const colors = getColors(isDarkMode);

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <Account isDarkMode={isDarkMode} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});