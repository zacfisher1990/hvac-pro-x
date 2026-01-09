import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CheckCircle } from 'lucide-react-native';
import { getColors } from '../../constants/theme';

/**
 * Password Requirements Display Component
 * Shows validation status for password requirements
 */
const PasswordRequirements = ({ passwordRequirements, isDarkMode }) => {
  const colors = getColors(isDarkMode);

  const requirements = [
    { key: 'minLength', label: 'At least 8 characters' },
    { key: 'hasUpperCase', label: 'One uppercase letter' },
    { key: 'hasLowerCase', label: 'One lowercase letter' },
    { key: 'hasNumber', label: 'One number' }
  ];

  return (
    <View style={[
      styles.container,
      { 
        backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb',
        borderColor: colors.border 
      }
    ]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Password must have:
      </Text>
      {requirements.map(({ key, label }) => (
        <View key={key} style={styles.requirementRow}>
          <CheckCircle
            size={14}
            color={passwordRequirements[key] ? '#10b981' : colors.subtext}
          />
          <Text
            style={[
              styles.requirementText,
              { color: passwordRequirements[key] ? colors.text : colors.subtext }
            ]}
          >
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  requirementText: {
    fontSize: 13,
  },
});

export default PasswordRequirements;