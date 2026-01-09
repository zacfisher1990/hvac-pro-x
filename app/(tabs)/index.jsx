import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import Home from '../../components/home/Home';

/**
 * Home Screen
 * 
 * Place this file at: app/(tabs)/index.jsx
 */

export default function HomeScreen() {
  const router = useRouter();
  const { isDarkMode } = useApp();
  const colors = getColors(isDarkMode);

  const handleAddJobClick = (prefilledDate) => {
    // Navigate to Jobs tab with prefilled date
    router.push({
      pathname: '/jobs',
      params: { prefilledDate: prefilledDate },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <Home 
        isDarkMode={isDarkMode} 
        onAddJobClick={handleAddJobClick}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});