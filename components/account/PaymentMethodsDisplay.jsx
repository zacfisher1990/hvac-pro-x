import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet
} from 'react-native';
import { DollarSign, ExternalLink } from 'lucide-react-native';

/**
 * Payment Methods Display Component
 * Shows payment methods on invoices, estimates, and other documents
 */
const PaymentMethodsDisplay = ({
  paymentMethods,
  isDarkMode = false,
  variant = 'card', // 'card' or 'inline'
  showTitle = true
}) => {
  if (!paymentMethods || paymentMethods.length === 0) {
    return null;
  }

  const colors = {
    text: isDarkMode ? '#ffffff' : '#111827',
    subtext: isDarkMode ? '#9ca3af' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
    cardBg: isDarkMode ? '#1a1a1a' : '#f9fafb',
    greenBg: '#d1fae5',
    greenBorder: '#10b981',
    greenText: '#047857'
  };

  const handlePress = (url) => {
    if (url.startsWith('http')) {
      Linking.openURL(url);
    } else if (url.includes('@')) {
      Linking.openURL(`mailto:${url}`);
    } else {
      // Assume it's a phone number
      Linking.openURL(`tel:${url.replace(/[^0-9+]/g, '')}`);
    }
  };

  // Inline variant for compact display
  if (variant === 'inline') {
    return (
      <View style={styles.inlineContainer}>
        {showTitle && (
          <Text style={[styles.inlineLabel, { color: colors.subtext }]}>Payment:</Text>
        )}
        <View style={styles.inlineButtons}>
          {paymentMethods.map((method, index) => (
            <TouchableOpacity
              key={index}
              style={styles.inlineButton}
              onPress={() => handlePress(method.url)}
            >
              <Text style={styles.inlineButtonText}>{method.name}</Text>
              {method.url.startsWith('http') && (
                <ExternalLink size={12} color={colors.greenText} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  // Card variant (default) for full display
  return (
    <View style={styles.cardContainer}>
      {showTitle && (
        <View style={styles.cardHeader}>
          <DollarSign size={18} color={colors.greenText} />
          <Text style={styles.cardTitle}>Payment Methods</Text>
        </View>
      )}

      <Text style={styles.cardDescription}>
        Click on any payment method below to pay this invoice:
      </Text>

      <View style={styles.methodsList}>
        {paymentMethods.map((method, index) => (
          <TouchableOpacity
            key={index}
            style={styles.methodCard}
            onPress={() => handlePress(method.url)}
            activeOpacity={0.7}
          >
            <View style={styles.methodInfo}>
              <Text style={styles.methodName}>{method.name}</Text>
              <Text style={styles.methodUrl} numberOfLines={1}>{method.url}</Text>
            </View>
            {method.url.startsWith('http') && (
              <ExternalLink size={16} color={colors.greenText} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Inline variant styles
  inlineContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  inlineLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  inlineButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  inlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#d1fae5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  inlineButtonText: {
    color: '#047857',
    fontSize: 13,
    fontWeight: '600',
  },

  // Card variant styles
  cardContainer: {
    backgroundColor: '#d1fae5',
    borderWidth: 2,
    borderColor: '#10b981',
    borderRadius: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#047857',
  },
  cardDescription: {
    fontSize: 13,
    color: '#047857',
    lineHeight: 18,
    marginBottom: 12,
  },
  methodsList: {
    gap: 8,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  methodInfo: {
    flex: 1,
    marginRight: 8,
  },
  methodName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#047857',
    marginBottom: 2,
  },
  methodUrl: {
    fontSize: 12,
    color: '#065f46',
  },
});

export default PaymentMethodsDisplay;