import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, ActivityIndicator, Linking } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import Purchases from 'react-native-purchases';
import { getColors } from '../../constants/theme';
import { checkSubscriptionStatus } from '../../services/RevenueCatService';
import { getUsageSummary, FREE_LIMITS } from '../../services/UsageLimitService';

// Must match your RevenueCat dashboard
const ENTITLEMENT_ID = 'HVAC Pro X Pro';

/**
 * Subscription Section Component
 * Displays subscription status, usage stats, and management options on Account page
 */
const SubscriptionSection = ({ isDarkMode, onSubscribe }) => {
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);
  const [usageSummary, setUsageSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const colors = getColors(isDarkMode);

  useEffect(() => {
    loadSubscriptionStatus();
    
    // Set up listener for purchase updates
    let purchaseListener;
    try {
      purchaseListener = Purchases.addCustomerInfoUpdateListener((info) => {
        console.log('📱 Customer info updated, refreshing subscription status');
        loadSubscriptionStatus();
      });
    } catch (error) {
      console.log('RevenueCat listener not available:', error.message);
    }

    return () => {
      purchaseListener?.remove();
    };
  }, []);

  const loadSubscriptionStatus = async () => {
    try {
      const result = await checkSubscriptionStatus();
      
      let status = 'free';
      let isTrialPeriod = false;
      let isLifetime = false;

      if (result.isPremium && result.customerInfo) {
        const entitlement = result.customerInfo.entitlements.active[ENTITLEMENT_ID];
        if (entitlement) {
          isTrialPeriod = entitlement.periodType === 'TRIAL';
          // Check if it's a lifetime purchase (no expiration or very far future)
          isLifetime = !entitlement.expirationDate || 
            new Date(entitlement.expirationDate).getFullYear() > 2099;
          status = isLifetime ? 'lifetime' : isTrialPeriod ? 'trial' : 'premium';
        }
      }

      setSubscriptionInfo({
        status,
        isPremium: result.isPremium,
        expirationDate: result.expirationDate,
        willRenew: result.willRenew,
        isTrialPeriod,
        isLifetime,
      });

      // Load usage summary for free users
      const usage = await getUsageSummary(result.isPremium);
      setUsageSummary(usage);
    } catch (error) {
      console.error('Error checking subscription:', error);
      setSubscriptionInfo({ status: 'free', isPremium: false });
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      if (Platform.OS === 'ios') {
        await Purchases.showManageSubscriptions();
      } else {
        // Android: Open Google Play subscriptions
        Linking.openURL('https://play.google.com/store/account/subscriptions');
      }
    } catch (error) {
      console.error('Error opening subscription management:', error);
      const fallbackUrl = Platform.OS === 'ios' 
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions';
      Linking.openURL(fallbackUrl);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusConfig = () => {
    if (!subscriptionInfo) return null;

    switch (subscriptionInfo.status) {
      case 'lifetime':
        return {
          label: 'Lifetime Pro',
          color: '#7c3aed', // Purple
          bgColor: '#ede9fe',
          icon: 'infinite',
          description: 'Unlimited access forever',
        };
      case 'trial':
        return {
          label: 'Free Trial',
          color: '#f59e0b', // Amber
          bgColor: '#fef3c7',
          icon: 'time-outline',
          description: `Trial ends ${formatDate(subscriptionInfo.expirationDate)}`,
        };
      case 'premium':
        return {
          label: 'Pro',
          color: '#10b981', // Green
          bgColor: '#d1fae5',
          icon: 'checkmark-circle',
          description: subscriptionInfo.willRenew 
            ? `Renews ${formatDate(subscriptionInfo.expirationDate)}`
            : `Expires ${formatDate(subscriptionInfo.expirationDate)}`,
        };
      default:
        return {
          label: 'Free Plan',
          color: '#6b7280', // Gray
          bgColor: isDarkMode ? '#374151' : '#f3f4f6',
          icon: 'person-outline',
          description: `${FREE_LIMITS.jobs} free jobs, estimates & invoices`,
        };
    }
  };

  const UsageBar = ({ used, limit, label }) => {
    const percentage = Math.min((used / limit) * 100, 100);
    const isAtLimit = used >= limit;
    const isLow = used >= limit - 1;
    
    return (
      <View style={styles.usageBarContainer}>
        <View style={styles.usageBarHeader}>
          <Text style={[styles.usageBarLabel, { color: colors.textSecondary }]}>
            {label}
          </Text>
          <Text style={[
            styles.usageBarCount, 
            { color: isAtLimit ? '#ef4444' : isLow ? '#f59e0b' : colors.text }
          ]}>
            {used}/{limit}
          </Text>
        </View>
        <View style={[styles.usageBarTrack, { backgroundColor: isDarkMode ? '#374151' : '#e5e7eb' }]}>
          <View 
            style={[
              styles.usageBarFill, 
              { 
                width: `${percentage}%`,
                backgroundColor: isAtLimit ? '#ef4444' : isLow ? '#f59e0b' : '#10b981',
              }
            ]} 
          />
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ActivityIndicator size="small" color="#2563eb" />
      </View>
    );
  }

  const statusConfig = getStatusConfig();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="diamond-outline" size={20} color="#2563eb" />
        <Text style={[styles.headerText, { color: colors.text }]}>Subscription</Text>
      </View>

      {/* Status Badge */}
      <View style={styles.statusContainer}>
        <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
          <Ionicons name={statusConfig.icon} size={18} color={statusConfig.color} />
          <Text style={[styles.statusLabel, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
        <Text style={[styles.statusDescription, { color: colors.textSecondary }]}>
          {statusConfig.description}
        </Text>
      </View>

      {/* Usage Stats (for free users) */}
      {!subscriptionInfo?.isPremium && usageSummary && (
        <View style={[styles.usageContainer, { borderColor: colors.border }]}>
          <Text style={[styles.usageTitle, { color: colors.text }]}>
            Free Plan Usage
          </Text>
          <UsageBar 
            used={usageSummary.jobs?.used || 0} 
            limit={FREE_LIMITS.jobs} 
            label="Jobs" 
          />
          <UsageBar 
            used={usageSummary.estimates?.used || 0} 
            limit={FREE_LIMITS.estimates} 
            label="Estimates" 
          />
          <UsageBar 
            used={usageSummary.invoices?.used || 0} 
            limit={FREE_LIMITS.invoices} 
            label="Invoices" 
          />
        </View>
      )}

      {/* Action Buttons */}
      {subscriptionInfo?.isPremium ? (
        // Only show manage button for monthly subscribers, not lifetime
        !subscriptionInfo.isLifetime && (
          <TouchableOpacity
            style={[styles.manageButton, { borderColor: colors.border }]}
            onPress={handleManageSubscription}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={18} color={colors.text} />
            <Text style={[styles.manageButtonText, { color: colors.text }]}>
              Manage Subscription
            </Text>
            <Ionicons name="open-outline" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )
      ) : (
        <TouchableOpacity
          style={styles.subscribeButton}
          onPress={async () => {
            if (onSubscribe) {
              await onSubscribe();
              loadSubscriptionStatus();
            }
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="star" size={18} color="#fff" />
          <Text style={styles.subscribeButtonText}>Upgrade to Pro</Text>
        </TouchableOpacity>
      )}

      {/* Premium Features List (for free users) */}
      {!subscriptionInfo?.isPremium && (
        <View style={[styles.featuresContainer, { borderTopColor: colors.border }]}>
          <Text style={[styles.featuresTitle, { color: colors.textSecondary }]}>
            Pro includes:
          </Text>
          {[
            'Unlimited jobs, estimates & invoices',
            'Team collaboration',
            'Business analytics',
            'Time tracking',
          ].map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <Ionicons name="checkmark" size={14} color="#10b981" />
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                {feature}
              </Text>
            </View>
          ))}
          
          {/* Pricing hint */}
          <Text style={[styles.pricingHint, { color: colors.textSecondary }]}>
            $9.99/month or $99.99/year
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  headerText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 6,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusDescription: {
    fontSize: 13,
    marginTop: 4,
  },
  usageContainer: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  usageTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  usageBarContainer: {
    marginBottom: 10,
  },
  usageBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  usageBarLabel: {
    fontSize: 13,
  },
  usageBarCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  usageBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  usageBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 10,
  },
  subscribeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  manageButtonText: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
    textAlign: 'center',
  },
  featuresContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  featuresTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  featureText: {
    fontSize: 13,
  },
  pricingHint: {
    fontSize: 12,
    marginTop: 12,
    fontStyle: 'italic',
  },
});

export default SubscriptionSection;