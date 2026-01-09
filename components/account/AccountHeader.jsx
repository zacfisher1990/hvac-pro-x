import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { getColors } from '../../constants/theme';

/**
 * Profile Header Component
 * Displays user avatar, name, and email
 */
const AccountHeader = ({ user, userData, isDarkMode }) => {
  const colors = getColors(isDarkMode);

  const displayName = userData?.displayName || user.displayName || 'User';
  const photoURL = user.photoURL || userData?.photoURL;
  const initial = displayName ? displayName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
      {/* Avatar */}
      {photoURL ? (
        <Image
          source={{ uri: photoURL }}
          style={[styles.avatar, { borderColor: colors.border }]}
        />
      ) : (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
      )}

      {/* Name */}
      <Text style={[styles.name, { color: colors.text }]}>
        {displayName}
      </Text>

      {/* Email */}
      <Text style={[styles.email, { color: colors.subtext }]}>
        {user.email}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    borderWidth: 3,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#667eea',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: 'white',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 15,
  },
});

export default AccountHeader;