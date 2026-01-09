import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { LogOut, Trash2 } from 'lucide-react-native';
import { getColors } from '../../constants/theme';

/**
 * Profile Actions Component
 * Displays sign out and delete account buttons
 */
const AccountActions = ({ isDarkMode, onLogout, onDeleteAccount }) => {
  const colors = getColors(isDarkMode);

  const handleSignOutPress = () => {
    console.log('🚪 Sign Out button pressed');
    console.log('🚪 onLogout is:', typeof onLogout);
    if (onLogout) {
      onLogout();
    } else {
      console.error('🚪 onLogout is not defined!');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
      {/* Sign Out Button */}
      <TouchableOpacity 
        style={styles.actionButton} 
        onPress={handleSignOutPress}
        activeOpacity={0.7}
      >
        <LogOut size={20} color={colors.subtext} />
        <Text style={[styles.actionText, { color: colors.text }]}>Sign Out</Text>
      </TouchableOpacity>

      {/* Delete Account Button */}
      <TouchableOpacity 
        style={styles.actionButton} 
        onPress={() => {
          console.log('🗑️ Delete Account button pressed');
          if (onDeleteAccount) {
            onDeleteAccount();
          }
        }}
        activeOpacity={0.7}
      >
        <Trash2 size={20} color="#dc2626" />
        <Text style={styles.deleteText}>Delete Account</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 8,
    marginBottom: 16,
    borderWidth: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '500',
  },
  deleteText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#dc2626',
  },
});

export default AccountActions;