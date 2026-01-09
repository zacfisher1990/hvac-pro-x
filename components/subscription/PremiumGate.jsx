import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Lock, AlertCircle } from 'lucide-react-native';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import PaywallScreen from './PaywallScreen';
import { canCreateItem, getUsageSummary, formatRemainingText, FREE_LIMITS } from '../../services/UsageLimitService';

/**
 * Premium Gate Component
 * 
 * Supports usage-based limits:
 * - Free users: 3 jobs, 3 estimates, 3 invoices (total, not monthly)
 * - Pro subscribers: Unlimited access
 * 
 * Place this file at: components/subscription/PremiumGate.jsx
 * 
 * Usage:
 * <PremiumGate 
 *   feature="Create Job" 
 *   itemType="jobs"
 *   onAllowed={() => createJob()}
 * >
 *   <Button title="Create Job" />
 * </PremiumGate>
 */

const PremiumGate = ({ 
  children, 
  feature = 'This feature',
  itemType = null, // 'jobs', 'estimates', or 'invoices'
  buttonMode = false,
  onUpgrade,
  onAllowed, // Called when user is allowed to proceed
}) => {
  const { isPremium, isDarkMode, refreshSubscriptionStatus } = useApp();
  const colors = getColors(isDarkMode);
  const [showPaywall, setShowPaywall] = useState(false);
  const [checking, setChecking] = useState(false);
  const [limitStatus, setLimitStatus] = useState(null);

  const handlePurchaseComplete = async (purchased) => {
    setShowPaywall(false);
    if (purchased) {
      await refreshSubscriptionStatus();
      onUpgrade?.();
    }
  };

  // Check limits when user tries to perform action
  const handlePress = async () => {
    // If no itemType specified, use old premium-only behavior
    if (!itemType) {
      if (isPremium) {
        onAllowed?.();
      } else {
        setShowPaywall(true);
      }
      return;
    }

    // Check usage limits
    setChecking(true);
    const status = await canCreateItem(itemType, isPremium);
    setLimitStatus(status);
    setChecking(false);

    if (status.allowed) {
      // User can proceed
      onAllowed?.();
    } else {
      // Show paywall with context
      setShowPaywall(true);
    }
  };

  // If premium user, just render children with onAllowed handler
  if (isPremium && !itemType) {
    return <>{children}</>;
  }

  // Button mode: wrap children and intercept press
  if (buttonMode || onAllowed) {
    return (
      <>
        <TouchableOpacity 
          onPress={handlePress} 
          activeOpacity={0.7}
          disabled={checking}
        >
          {checking ? (
            <View style={styles.checkingOverlay}>
              <ActivityIndicator size="small" color="#2563eb" />
            </View>
          ) : null}
          {children}
        </TouchableOpacity>
        
        <Modal
          visible={showPaywall}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowPaywall(false)}
        >
          <PaywallScreen
            isDarkMode={isDarkMode}
            onClose={() => setShowPaywall(false)}
            onPurchaseComplete={handlePurchaseComplete}
            itemType={itemType}
          />
        </Modal>
      </>
    );
  }

  // Default: show locked state with upgrade prompt
  return (
    <>
      <View style={[styles.lockedContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={styles.lockIconContainer}>
          <Lock size={32} color="#fbbf24" />
        </View>
        <Text style={[styles.lockedTitle, { color: colors.text }]}>
          Pro Feature
        </Text>
        <Text style={[styles.lockedDescription, { color: colors.subtext }]}>
          {feature} requires a Pro subscription.
        </Text>
        <TouchableOpacity 
          style={styles.upgradeButton}
          onPress={() => setShowPaywall(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
        </TouchableOpacity>
        <Text style={[styles.trialText, { color: colors.subtext }]}>
          Free users get 3 jobs, 3 estimates & 3 invoices
        </Text>
      </View>

      <Modal
        visible={showPaywall}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPaywall(false)}
      >
        <PaywallScreen
          isDarkMode={isDarkMode}
          onClose={() => setShowPaywall(false)}
          onPurchaseComplete={handlePurchaseComplete}
          itemType={itemType}
        />
      </Modal>
    </>
  );
};

/**
 * Hook to check usage limits and show paywall
 * 
 * Usage:
 * const { checkLimit, PaywallModal, usageSummary } = useUsageLimit();
 * 
 * const handleCreateJob = async () => {
 *   const canCreate = await checkLimit('jobs');
 *   if (!canCreate) return; // Paywall shown automatically
 *   // Create job logic...
 * };
 */
export const useUsageLimit = () => {
  const { isPremium, isDarkMode, refreshSubscriptionStatus } = useApp();
  const [showPaywall, setShowPaywall] = useState(false);
  const [currentItemType, setCurrentItemType] = useState(null);
  const [limitStatus, setLimitStatus] = useState(null);
  const [usageSummary, setUsageSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load usage summary on mount
  useEffect(() => {
    loadUsageSummary();
  }, [isPremium]);

  const loadUsageSummary = async () => {
    setLoading(true);
    const summary = await getUsageSummary(isPremium);
    setUsageSummary(summary);
    setLoading(false);
  };

  const checkLimit = async (itemType) => {
    const status = await canCreateItem(itemType, isPremium);
    setLimitStatus(status);
    setCurrentItemType(itemType);

    if (status.allowed) {
      return true;
    }

    setShowPaywall(true);
    return false;
  };

  const handlePurchaseComplete = async (purchased) => {
    setShowPaywall(false);
    if (purchased) {
      await refreshSubscriptionStatus();
      await loadUsageSummary();
    }
  };

  const PaywallModal = () => (
    <Modal
      visible={showPaywall}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowPaywall(false)}
    >
      <PaywallScreen
        isDarkMode={isDarkMode}
        onClose={() => setShowPaywall(false)}
        onPurchaseComplete={handlePurchaseComplete}
        itemType={currentItemType}
      />
    </Modal>
  );

  return {
    isPremium,
    checkLimit,
    showPaywall: (itemType) => {
      setCurrentItemType(itemType);
      setShowPaywall(true);
    },
    PaywallModal,
    usageSummary,
    refreshUsage: loadUsageSummary,
    loading,
    getRemainingText: (itemType) => formatRemainingText(usageSummary, itemType),
  };
};

/**
 * Component to display remaining usage
 */
export const UsageIndicator = ({ itemType, style }) => {
  const { isPremium, isDarkMode } = useApp();
  const colors = getColors(isDarkMode);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    loadSummary();
  }, [isPremium]);

  const loadSummary = async () => {
    const data = await getUsageSummary(isPremium);
    setSummary(data);
  };

  if (!summary || summary.isPremium) {
    return null;
  }

  const item = summary[itemType];
  if (!item) return null;

  const isLow = item.remaining === 1;
  const isOut = item.remaining === 0;

  return (
    <View style={[styles.usageIndicator, style]}>
      {isOut ? (
        <AlertCircle size={14} color="#ef4444" />
      ) : isLow ? (
        <AlertCircle size={14} color="#f59e0b" />
      ) : null}
      <Text style={[
        styles.usageText, 
        { color: isOut ? '#ef4444' : isLow ? '#f59e0b' : colors.subtext }
      ]}>
        {formatRemainingText(summary, itemType)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    margin: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  lockIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  lockedTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  lockedDescription: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 24,
  },
  upgradeButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginBottom: 12,
  },
  upgradeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  trialText: {
    fontSize: 13,
  },
  checkingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  usageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  usageText: {
    fontSize: 12,
  },
});

export default PremiumGate;