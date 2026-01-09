import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform,
  Linking,
} from 'react-native';
import { TouchableOpacity, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  X, 
  Check, 
  Zap, 
  Briefcase, 
  FileText, 
  Receipt, 
  BarChart3,
  Clock,
  Users,
  RefreshCw,
  Infinity,
  Crown,
  Sparkles,
} from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { 
  getOfferings, 
  purchasePackage, 
  restorePurchases,
} from '../../services/RevenueCatService';

/**
 * Paywall / Upgrade Screen
 * 
 * Simple subscription model:
 * 1. Monthly subscription ($12.99/month) - unlimited access
 * 2. Annual subscription ($99.99/year) - unlimited access, ~36% savings
 * 
 * Free users get:
 * - All NEC calculators and tools (no account required)
 * - Up to 3 jobs, 3 estimates, 3 invoices (account required)
 * 
 * Place this file at: components/subscription/PaywallScreen.jsx
 */

const PaywallScreen = ({ 
  isDarkMode, 
  onClose, 
  onPurchaseComplete,
  itemType = null, // 'jobs', 'estimates', or 'invoices'
}) => {
  const colors = getColors(isDarkMode);
  const insets = useSafeAreaInsets();
  
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [offerings, setOfferings] = useState(null);
  const [selectedOption, setSelectedOption] = useState('annual'); // 'monthly' or 'annual'
  const [error, setError] = useState(null);

  // Package references
  const [monthlyPackage, setMonthlyPackage] = useState(null);
  const [annualPackage, setAnnualPackage] = useState(null);

  // Item type labels
  const itemLabels = {
    jobs: 'Job',
    estimates: 'Estimate',
    invoices: 'Invoice',
  };

  useEffect(() => {
    loadOfferings();
  }, []);

  const loadOfferings = async () => {
    setLoading(true);
    setError(null);
    
    const result = await getOfferings();
    
    console.log('📦 RevenueCat getOfferings result:', result);
    
    if (result.success) {
      setOfferings(result.offering);
      
      const packages = result.packages || [];
      
      console.log('📦 Available packages:', packages.length);
      packages.forEach(p => {
        console.log(`  - identifier: "${p.identifier}", type: ${p.packageType}`, p);
      });
      
      // Find monthly and annual packages
      const monthly = packages.find(p => 
        p.identifier === '$rc_monthly' || 
        p.packageType === 'MONTHLY'
      );
      const annual = packages.find(p => 
        p.identifier === '$rc_annual' || 
        p.packageType === 'ANNUAL'
      );
      
      console.log('🔍 Found packages:', { 
        monthly: monthly?.identifier || 'NOT FOUND', 
        annual: annual?.identifier || 'NOT FOUND' 
      });
      
      setMonthlyPackage(monthly);
      setAnnualPackage(annual);
      
      // Default to annual (better value)
      if (annual) {
        setSelectedOption('annual');
      } else if (monthly) {
        setSelectedOption('monthly');
      }
    } else {
      setError(result.error || 'Unable to load subscription options');
    }
    
    setLoading(false);
  };

  const getSelectedPackage = () => {
    switch (selectedOption) {
      case 'monthly': return monthlyPackage;
      case 'annual': return annualPackage;
      default: return annualPackage || monthlyPackage;
    }
  };

  const handlePurchase = async () => {
    const pkg = getSelectedPackage();
    
    if (!pkg) {
      Alert.alert('Error', 'Please select a subscription option');
      return;
    }

    setPurchasing(true);
    
    const result = await purchasePackage(pkg);
    
    setPurchasing(false);

    if (result.success) {
      Alert.alert(
        'Welcome to Pro! 🎉',
        'Your subscription is now active. Enjoy unlimited access to all features!',
        [{ text: 'Continue', onPress: () => onPurchaseComplete?.(true) }]
      );
    } else if (result.cancelled) {
      // User cancelled, do nothing
    } else {
      Alert.alert('Purchase Failed', result.error || 'Unable to complete purchase. Please try again.');
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    
    const result = await restorePurchases();
    
    setRestoring(false);

    if (result.success && result.isPremium) {
      Alert.alert(
        'Purchases Restored! 🎉',
        'Your subscription has been restored.',
        [{ text: 'Continue', onPress: () => onPurchaseComplete?.(true) }]
      );
    } else if (result.success && !result.isPremium) {
      Alert.alert('No Purchases Found', 'We couldn\'t find any previous purchases for this account.');
    } else {
      Alert.alert('Restore Failed', result.error || 'Unable to restore purchases. Please try again.');
    }
  };

  const formatPrice = (pkg) => {
    if (!pkg?.product?.priceString) return '';
    return pkg.product.priceString;
  };

  // Calculate monthly equivalent for annual plan
  const getMonthlyEquivalent = () => {
    if (!annualPackage?.product?.price) return '';
    const monthlyPrice = annualPackage.product.price / 12;
    // Format based on currency
    const currencyCode = annualPackage.product.currencyCode || 'USD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(monthlyPrice);
  };

  // Calculate savings percentage
  const getSavingsPercent = () => {
    if (!monthlyPackage?.product?.price || !annualPackage?.product?.price) return '36';
    const monthlyTotal = monthlyPackage.product.price * 12;
    const annualPrice = annualPackage.product.price;
    const savings = ((monthlyTotal - annualPrice) / monthlyTotal) * 100;
    return Math.round(savings).toString();
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.mainBg, paddingTop: insets.top }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Loading options...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity 
          onPress={onClose} 
          style={styles.closeButton}
          activeOpacity={0.7}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <X size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {itemType ? 'Upgrade to Continue' : 'Upgrade to Pro'}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Context Message - when limit reached */}
        {itemType && (
          <View style={[styles.contextCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.contextTitle, { color: colors.text }]}>
              Free Limit Reached
            </Text>
            <Text style={[styles.contextText, { color: colors.subtext }]}>
              You've used your 3 free {itemLabels[itemType]?.toLowerCase()}s. 
              Subscribe to Pro for unlimited access.
            </Text>
          </View>
        )}

        {/* Pro Benefits */}
        <View style={[styles.proCard, { backgroundColor: '#1e3a5f', borderColor: '#2563eb' }]}>
          <View style={styles.proHeader}>
            <Crown size={24} color="#fbbf24" />
            <Text style={[styles.proTitle, { color: '#ffffff' }]}>
              HVAC Pro X Pro
            </Text>
          </View>
          <View style={styles.featureRow}>
            <Check size={16} color="#10b981" />
            <Text style={[styles.featureText, { color: '#ffffff' }]}>
              Unlimited Jobs
            </Text>
          </View>
          <View style={styles.featureRow}>
            <Check size={16} color="#10b981" />
            <Text style={[styles.featureText, { color: '#ffffff' }]}>
              Unlimited Estimates
            </Text>
          </View>
          <View style={styles.featureRow}>
            <Check size={16} color="#10b981" />
            <Text style={[styles.featureText, { color: '#ffffff' }]}>
              Unlimited Invoices
            </Text>
          </View>
          <View style={styles.featureRow}>
            <Check size={16} color="#10b981" />
            <Text style={[styles.featureText, { color: '#ffffff' }]}>
              Team Collaboration
            </Text>
          </View>
          <View style={styles.featureRow}>
            <Check size={16} color="#10b981" />
            <Text style={[styles.featureText, { color: '#ffffff' }]}>
              Business Analytics
            </Text>
          </View>
          <View style={styles.featureRow}>
            <Check size={16} color="#10b981" />
            <Text style={[styles.featureText, { color: '#ffffff' }]}>
              Time Tracking
            </Text>
          </View>
        </View>

        {/* Subscription Options */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Choose Your Plan
        </Text>

        {/* Annual Option */}
        {annualPackage && (
          <TouchableOpacity
            style={[
              styles.optionCard,
              { 
                backgroundColor: colors.cardBg,
                borderWidth: 2,
                borderColor: selectedOption === 'annual' ? '#2563eb' : colors.border,
              }
            ]}
            onPress={() => setSelectedOption('annual')}
            activeOpacity={0.7}
          >
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsText}>SAVE {getSavingsPercent()}%</Text>
            </View>
            <View style={styles.optionHeader}>
              <View style={[
                styles.radioOuter, 
                { borderColor: selectedOption === 'annual' ? '#2563eb' : colors.border }
              ]}>
                {selectedOption === 'annual' && <View style={styles.radioInner} />}
              </View>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>
                  Annual
                </Text>
                <Text style={[styles.optionSubtitle, { color: colors.subtext }]}>
                  {getMonthlyEquivalent()}/month, billed yearly
                </Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={[styles.optionPrice, { color: colors.text }]}>
                  {formatPrice(annualPackage)}
                </Text>
                <Text style={[styles.pricePeriod, { color: colors.subtext }]}>
                  /year
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Monthly Option */}
        {monthlyPackage && (
          <TouchableOpacity
            style={[
              styles.optionCard,
              { 
                backgroundColor: colors.cardBg,
                borderWidth: 2,
                borderColor: selectedOption === 'monthly' ? '#2563eb' : colors.border,
              }
            ]}
            onPress={() => setSelectedOption('monthly')}
            activeOpacity={0.7}
          >
            <View style={styles.optionHeader}>
              <View style={[
                styles.radioOuter, 
                { borderColor: selectedOption === 'monthly' ? '#2563eb' : colors.border }
              ]}>
                {selectedOption === 'monthly' && <View style={styles.radioInner} />}
              </View>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>
                  Monthly
                </Text>
                <Text style={[styles.optionSubtitle, { color: colors.subtext }]}>
                  Flexible, cancel anytime
                </Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={[styles.optionPrice, { color: colors.text }]}>
                  {formatPrice(monthlyPackage)}
                </Text>
                <Text style={[styles.pricePeriod, { color: colors.subtext }]}>
                  /month
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Error State */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              onPress={loadOfferings} 
              style={styles.retryButton}
              activeOpacity={0.7}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Purchase Button */}
        <TouchableOpacity
          style={[styles.purchaseButton, purchasing && styles.buttonDisabled]}
          onPress={handlePurchase}
          disabled={purchasing || !getSelectedPackage()}
          activeOpacity={0.8}
        >
          {purchasing ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.purchaseButtonText}>
              Subscribe Now
            </Text>
          )}
        </TouchableOpacity>

        {/* Free tier reminder */}
        <View style={[styles.freeReminder, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Zap size={16} color="#10b981" />
          <Text style={[styles.freeReminderText, { color: colors.subtext }]}>
            NEC calculators & tools are always free — no subscription required
          </Text>
        </View>

        {/* Restore Purchases */}
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={handleRestore}
          disabled={restoring}
          activeOpacity={0.7}
        >
          {restoring ? (
            <ActivityIndicator color={colors.subtext} size="small" />
          ) : (
            <>
              <RefreshCw size={16} color={colors.subtext} />
              <Text style={[styles.restoreText, { color: colors.subtext }]}>
                Restore Purchases
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Terms */}
        <Text style={[styles.termsText, { color: colors.subtext }]}>
          {selectedOption === 'annual' 
            ? `Subscription automatically renews at ${formatPrice(annualPackage)}/year until canceled. `
            : `Subscription automatically renews at ${formatPrice(monthlyPackage)}/month until canceled. `}
          Cancel at least 24 hours before renewal in {Platform.OS === 'ios' ? 'Settings > Apple ID > Subscriptions' : 'Google Play Store > Subscriptions'}. 
          By subscribing, you agree to our{' '}
          <Text 
            style={styles.linkText} 
            onPress={() => Linking.openURL('https://proxtrades.com/terms.html')}
          >
            Terms of Service
          </Text>
          {' '}and{' '}
          <Text 
            style={styles.linkText} 
            onPress={() => Linking.openURL('https://proxtrades.com/privacy.html')}
          >
            Privacy Policy
          </Text>.
        </Text>
      </ScrollView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  closeButton: {
    padding: 10,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  contextCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  contextTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  contextText: {
    fontSize: 14,
    lineHeight: 20,
  },
  proCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 2,
  },
  proHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  proTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  featureText: {
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  optionCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563eb',
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  optionPrice: {
    fontSize: 18,
    fontWeight: '700',
  },
  pricePeriod: {
    fontSize: 12,
  },
  savingsBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: '#10b981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  savingsText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorText: {
    color: '#dc2626',
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  purchaseButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  purchaseButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  freeReminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  freeReminderText: {
    flex: 1,
    fontSize: 13,
  },
  restoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  restoreText: {
    fontSize: 14,
  },
  termsText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 8,
  },
  linkText: {
    textDecorationLine: 'underline',
    color: '#2563eb',
  },
});

export default PaywallScreen;