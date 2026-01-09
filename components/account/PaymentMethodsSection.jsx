import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet
} from 'react-native';
import { Plus, Trash2, ExternalLink, DollarSign } from 'lucide-react-native';

/**
 * Payment Methods Section Component
 * Allows users to add/remove payment method links (Venmo, PayPal, Square, etc.)
 */
const PaymentMethodsSection = ({ paymentMethods, onChange, isDarkMode, colors }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMethod, setNewMethod] = useState({ name: '', url: '' });

  // Common payment method templates
  const commonMethods = [
    { name: 'Venmo', template: 'https://venmo.com/u/username', placeholder: 'Replace "username" with your Venmo username' },
    { name: 'PayPal', template: 'https://paypal.me/username', placeholder: 'Replace "username" with your PayPal username' },
    { name: 'Square', template: 'https://square.link/u/xxxxx', placeholder: 'Replace "xxxxx" with your Square link code' },
    { name: 'Zelle', template: '', placeholder: 'Enter your email or phone number' },
    { name: 'Cash App', template: 'https://cash.app/$username', placeholder: 'Replace "username" with your Cash App username' }
  ];

  const handleAdd = () => {
    if (!newMethod.name || !newMethod.url) return;

    const updatedMethods = [...(paymentMethods || []), newMethod];
    onChange(updatedMethods);
    setNewMethod({ name: '', url: '' });
    setShowAddForm(false);
  };

  const handleRemove = (index) => {
    const updatedMethods = paymentMethods.filter((_, i) => i !== index);
    onChange(updatedMethods);
  };

  const handleQuickAdd = (method) => {
    setNewMethod({ name: method.name, url: method.template });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.text }]}>Payment Methods</Text>
        {!showAddForm && (
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddForm(true)}>
            <Plus size={14} color="white" />
            <Text style={styles.addButtonText}>Add Method</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.description, { color: colors.subtext }]}>
        Add payment links so clients can easily pay invoices. These will appear on your invoices and estimates.
      </Text>

      {/* Existing Payment Methods */}
      {paymentMethods && paymentMethods.length > 0 && (
        <View style={styles.methodsList}>
          {paymentMethods.map((method, index) => (
            <View
              key={index}
              style={[styles.methodRow, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb', borderColor: colors.border }]}
            >
              <View style={styles.methodInfo}>
                <View style={styles.methodHeader}>
                  <DollarSign size={16} color="#10b981" />
                  <Text style={[styles.methodName, { color: colors.text }]}>{method.name}</Text>
                </View>
                <Text style={[styles.methodUrl, { color: colors.subtext }]} numberOfLines={1}>
                  {method.url}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleRemove(index)} style={styles.removeButton}>
                <Trash2 size={18} color="#dc2626" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Add New Payment Method Form */}
      {showAddForm && (
        <View style={[styles.addForm, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb', borderColor: colors.border }]}>
          <Text style={[styles.formTitle, { color: colors.text }]}>Add Payment Method</Text>

          {/* Quick Add Buttons */}
          <View style={styles.quickButtons}>
            {commonMethods.map((method) => (
              <TouchableOpacity
                key={method.name}
                style={[
                  styles.quickButton,
                  {
                    backgroundColor: newMethod.name === method.name ? '#2563eb' : colors.border
                  }
                ]}
                onPress={() => handleQuickAdd(method)}
              >
                <Text style={[
                  styles.quickButtonText,
                  { color: newMethod.name === method.name ? 'white' : colors.text }
                ]}>
                  {method.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Name Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Payment Method Name</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.inputBg, color: colors.text }]}
              value={newMethod.name}
              onChangeText={(text) => setNewMethod({ ...newMethod, name: text })}
              placeholder="e.g., Venmo, PayPal, Square"
              placeholderTextColor={colors.subtext}
            />
          </View>

          {/* URL/Link Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Payment Link or Info</Text>
            <View style={[styles.inputWithIcon, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
              <ExternalLink size={16} color={colors.subtext} />
              <TextInput
                style={[styles.inputInner, { color: colors.text }]}
                value={newMethod.url}
                onChangeText={(text) => setNewMethod({ ...newMethod, url: text })}
                placeholder={
                  commonMethods.find(m => m.name === newMethod.name)?.placeholder ||
                  'https://... or email/phone'
                }
                placeholderTextColor={colors.subtext}
                autoCapitalize="none"
              />
            </View>
            <Text style={[styles.inputHint, { color: colors.subtext }]}>
              {newMethod.name && commonMethods.find(m => m.name === newMethod.name)?.template
                ? 'Tip: Replace the placeholder parts with your actual username'
                : 'Enter the full payment link or contact info (email/phone for Zelle)'}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.formCancelButton, { backgroundColor: colors.border }]}
              onPress={() => {
                setShowAddForm(false);
                setNewMethod({ name: '', url: '' });
              }}
            >
              <Text style={[styles.formCancelText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.formAddButton,
                { backgroundColor: !newMethod.name || !newMethod.url ? colors.border : '#10b981' }
              ]}
              onPress={handleAdd}
              disabled={!newMethod.name || !newMethod.url}
            >
              <Text style={[
                styles.formAddText,
                { color: !newMethod.name || !newMethod.url ? colors.subtext : 'white' }
              ]}>
                Add
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Empty State */}
      {(!paymentMethods || paymentMethods.length === 0) && !showAddForm && (
        <View style={[styles.emptyState, { borderColor: colors.border }]}>
          <DollarSign size={32} color={colors.subtext} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No payment methods added</Text>
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            Add your payment links to make it easy for clients to pay
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  methodsList: {
    gap: 8,
    marginBottom: 16,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  methodInfo: {
    flex: 1,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  methodName: {
    fontSize: 15,
    fontWeight: '600',
  },
  methodUrl: {
    fontSize: 13,
  },
  removeButton: {
    padding: 8,
  },
  addForm: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  quickButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  quickButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  quickButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    gap: 8,
  },
  inputInner: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  inputHint: {
    fontSize: 12,
    marginTop: 6,
  },
  formButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  formCancelButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  formCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  formAddButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  formAddText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    padding: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
});

export default PaymentMethodsSection;