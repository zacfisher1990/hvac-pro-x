// components/invitations/Invitations.jsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { getColors } from '../../constants/theme';
import InvitationInbox from './InvitationInbox';

const Invitations = ({ isDarkMode, onInvitationAccepted, onRefresh }) => {
  const colors = getColors(isDarkMode);

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <InvitationInbox
        isDarkMode={isDarkMode}
        colors={colors}
        onInvitationAccepted={onInvitationAccepted}
        onRefresh={onRefresh}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default Invitations;