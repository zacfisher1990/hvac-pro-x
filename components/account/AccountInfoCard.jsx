import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { User, Mail, Phone, Building2, FileText, Settings, DollarSign, ExternalLink } from 'lucide-react-native';
import { getColors } from '../../constants/theme';

/**
 * Profile Info Card Component
 * Displays all profile information fields with edit button
 */
const AccountInfoCard = ({ user, userData, isDarkMode, onEditProfile }) => {
  const colors = getColors(isDarkMode);

  const fields = [
    {
      Icon: User,
      label: 'Full Name',
      value: userData?.displayName,
      isEmpty: !userData?.displayName
    },
    {
      Icon: Mail,
      label: 'Email',
      value: user.email,
      isEmpty: false
    },
    {
      Icon: Phone,
      label: 'Phone Number',
      value: userData?.phone,
      isEmpty: !userData?.phone
    },
    {
      Icon: Building2,
      label: 'Company Name',
      value: userData?.company,
      isEmpty: !userData?.company
    }
  ];

  const hasPaymentMethods = userData?.paymentMethods && userData.paymentMethods.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
      {/* Section Header */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Profile Information
      </Text>

      {/* Profile Fields */}
      <View style={styles.fieldsContainer}>
        {fields.map((field, index) => (
          <View
            key={index}
            style={[
              styles.fieldRow,
              { backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb' },
              field.isEmpty && styles.fieldRowIncomplete
            ]}
          >
            <field.Icon size={18} color={colors.subtext} />
            <View style={styles.fieldContent}>
              <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                {field.label}
              </Text>
              <Text style={[
                styles.fieldValue,
                { color: field.value ? colors.text : colors.subtext },
                !field.value && styles.fieldValueEmpty
              ]}>
                {field.value || 'Not set'}
              </Text>
            </View>
          </View>
        ))}

        {/* Company Logo */}
        <View style={[styles.fieldRow, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb' }]}>
          <FileText size={18} color={colors.subtext} />
          <View style={styles.fieldContent}>
            <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
              Company Logo
            </Text>
            {userData?.companyLogo ? (
              <View style={styles.logoContainer}>
                <Image
                  source={{ uri: userData.companyLogo }}
                  style={[styles.logoImage, { borderColor: colors.border }]}
                  resizeMode="contain"
                />
                <Text style={[styles.fieldValue, { color: colors.text }]}>
                  Logo uploaded
                </Text>
              </View>
            ) : (
              <Text style={[styles.fieldValue, styles.fieldValueEmpty, { color: colors.subtext }]}>
                Not uploaded
              </Text>
            )}
          </View>
        </View>

        {/* Payment Methods */}
        {hasPaymentMethods && (
          <View style={[styles.paymentContainer, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb' }]}>
            <View style={styles.paymentHeader}>
              <DollarSign size={18} color="#10b981" />
              <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                Payment Methods
              </Text>
            </View>
            <View style={styles.paymentList}>
              {userData.paymentMethods.map((method, index) => (
                <View
                  key={index}
                  style={[styles.paymentItem, { backgroundColor: isDarkMode ? '#0a0a0a' : '#ffffff', borderColor: colors.border }]}
                >
                  <View style={styles.paymentInfo}>
                    <Text style={[styles.paymentName, { color: colors.text }]}>
                      {method.name}
                    </Text>
                    <Text style={[styles.paymentUrl, { color: colors.subtext }]} numberOfLines={1}>
                      {method.url}
                    </Text>
                  </View>
                  {method.url.startsWith('http') && (
                    <ExternalLink size={14} color={colors.subtext} />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Edit Profile Button */}
      <TouchableOpacity style={styles.editButton} onPress={onEditProfile}>
        <Settings size={20} color="white" />
        <Text style={styles.editButtonText}>Edit Profile</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  fieldsContainer: {
    marginBottom: 24,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  fieldRowIncomplete: {
    borderWidth: 1,
    borderColor: '#fbbf24',
  },
  fieldContent: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 15,
  },
  fieldValueEmpty: {
    fontStyle: 'italic',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  logoImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: 'white',
  },
  paymentContainer: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  paymentList: {
    gap: 8,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
  },
  paymentInfo: {
    flex: 1,
    marginRight: 8,
  },
  paymentName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  paymentUrl: {
    fontSize: 12,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AccountInfoCard;