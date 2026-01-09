import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AlertCircle, CheckCircle } from 'lucide-react-native';

/**
 * Account Banners Component
 * Displays various alert banners (incomplete profile, messages)
 */
const AccountBanners = ({
  isProfileIncomplete,
  success,
  error,
  isDarkMode
}) => {
  return (
    <View>
      {/* Profile Incomplete Warning */}
      {isProfileIncomplete && (
        <View style={styles.infoBanner}>
          <AlertCircle size={20} color="#2563eb" style={styles.bannerIcon} />
          <View style={styles.bannerContent}>
            <Text style={styles.infoTitle}>Complete Your Profile</Text>
            <Text style={styles.infoText}>
              Add your contact information and company details to get the most out of HVAC Pro X.
            </Text>
          </View>
        </View>
      )}

      {/* Success Message */}
      {success ? (
        <View style={styles.successBanner}>
          <CheckCircle size={20} color="#059669" style={styles.bannerIcon} />
          <Text style={styles.successText}>{success}</Text>
        </View>
      ) : null}

      {/* Error Message */}
      {error ? (
        <View style={styles.errorBanner}>
          <AlertCircle size={20} color="#dc2626" style={styles.bannerIcon} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  bannerIcon: {
    marginTop: 2,
  },
  bannerContent: {
    flex: 1,
  },
  infoBanner: {
    backgroundColor: '#dbeafe',
    borderWidth: 1,
    borderColor: '#60a5fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoTitle: {
    color: '#1e40af',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    color: '#1e40af',
    fontSize: 13,
    lineHeight: 18,
  },
  successBanner: {
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#6ee7b7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  successText: {
    flex: 1,
    color: '#065f46',
    fontSize: 14,
  },
  errorBanner: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  errorText: {
    flex: 1,
    color: '#991b1b',
    fontSize: 14,
  },
});

export default AccountBanners;