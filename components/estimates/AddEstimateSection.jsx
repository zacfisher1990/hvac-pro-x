import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus } from 'lucide-react-native';
import { router } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { useUsageLimit } from '../subscription/PremiumGate';

/**
 * AddEstimateSection - New Estimate Button
 * 
 * Not logged in: Navigates to Account screen
 * Logged in, within limit: Creates a new estimate
 * Logged in, at limit: Shows paywall
 * 
 * Place this file at: components/estimates/AddEstimateSection.jsx
 */

const AddEstimateSection = ({
  handleAddEstimateClick,
  isDarkMode,
  colors
}) => {
  const { isLoggedIn } = useApp();
  const { isPremium, checkLimit, PaywallModal, usageSummary } = useUsageLimit();

  // Check if user is at their limit (used all 3 free estimates)
  const isAtLimit = !isPremium && usageSummary?.estimates?.remaining === 0;

  const handlePress = async () => {
    // First check if logged in - if not, navigate to Account screen
    if (!isLoggedIn) {
      router.push('/(tabs)/account');
      return;
    }
    
    // Check usage limits (shows paywall if limit reached)
    const canCreate = await checkLimit('estimates');
    if (!canCreate) {
      return; // Paywall shown by checkLimit
    }
    
    // User can create - proceed
    handleAddEstimateClick();
  };

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        style={styles.container}
        activeOpacity={0.8}
      >
        <View style={styles.content}>
          <Plus size={18} color="#ffffff" />
          <Text style={styles.text}>New Estimate</Text>
          {isAtLimit && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>PRO</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
      
      {/* Paywall Modal - rendered by the hook */}
      <PaywallModal />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  text: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  premiumBadge: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  premiumBadgeText: {
    color: '#1e3a5f',
    fontSize: 10,
    fontWeight: '700',
  },
});

export default AddEstimateSection;