import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import Jobs from '../../components/jobs/Jobs';

/**
 * Jobs Screen
 * 
 * Place this file at: app/(tabs)/jobs.jsx
 * 
 * Uses the full Jobs component from components/jobs/Jobs.jsx
 */

export default function JobsScreen() {
  const router = useRouter();
  const { prefilledDate, openJobId, newEstimateId } = useLocalSearchParams();
  const { 
    isDarkMode, 
    isEmailVerified,
    resendVerificationEmail,
    setClockedInJob,
  } = useApp();
  const colors = getColors(isDarkMode);

  // Handler for navigating to estimates
  const handleNavigateToEstimates = (screen, params) => {
    router.push({
      pathname: '/estimates',
      params: params,
    });
  };

  // Handler for navigating to invoices
  const handleNavigateToInvoices = (invoiceId) => {
    router.push({
      pathname: '/invoices',
      params: { viewInvoiceId: invoiceId },
    });
  };

  // Handler for clocked-in job changes
  const handleClockedInJobChange = (clockedJob) => {
    setClockedInJob(clockedJob);
  };

  // Handler for resending verification email
  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      Alert.alert(
        'Email Sent',
        'A verification email has been sent to your email address. Please check your inbox.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Failed to resend verification:', error);
      
      let message = 'Failed to send verification email. Please try again.';
      if (error.code === 'auth/too-many-requests') {
        message = 'Too many requests. Please wait a few minutes before trying again.';
      }
      
      Alert.alert('Error', message, [{ text: 'OK' }]);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <Jobs 
        isDarkMode={isDarkMode}
        isEmailVerified={isEmailVerified}
        onNavigateToEstimates={handleNavigateToEstimates}
        onNavigateToInvoices={handleNavigateToInvoices}
        onClockedInJobChange={handleClockedInJobChange}
        onResendVerification={handleResendVerification}
        prefilledDate={prefilledDate || null}
        navigationData={openJobId ? { openJobId, newEstimateId } : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});