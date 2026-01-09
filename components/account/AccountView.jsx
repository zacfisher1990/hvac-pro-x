import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, Modal } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/firebase';
import { getColors } from '../../constants/theme';
import AccountHeader from './AccountHeader';
import AccountBanners from './AccountBanners';
import AccountInfoCard from './AccountInfoCard';
import AccountActions from './AccountActions';
import EditProfile from './EditProfile';
import DeleteAccountModal from './DeleteAccountModal';
import SubscriptionSection from './SubscriptionSection';
import PaywallScreen from '../subscription/PaywallScreen';
import { useApp } from '../../contexts/AppContext';

/**
 * Account View Component
 * Displays user account when logged in
 */
const AccountView = ({
  isDarkMode,
  user,
  userData,
  onUserDataUpdate
}) => {
  const { refreshSubscriptionStatus } = useApp();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [subscriptionKey, setSubscriptionKey] = useState(0); // For refreshing SubscriptionSection
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const colors = getColors(isDarkMode);

  // Check if profile is incomplete
  const isProfileIncomplete = !userData?.displayName || !userData?.phone || !userData?.company;

  const handleLogout = () => {
    console.log('🚪 handleLogout called');
    
    // Use confirm for web, Alert for native
    if (typeof window !== 'undefined' && window.confirm) {
      // Web browser
      const confirmed = window.confirm('Are you sure you want to sign out?');
      if (confirmed) {
        console.log('🚪 Signing out (web)...');
        signOut(auth)
          .then(() => console.log('🚪 Sign out successful'))
          .catch((err) => {
            console.error('🚪 Sign out error:', err);
            setError(err.message);
          });
      }
    } else {
      // Native (iOS/Android)
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          { 
            text: 'Cancel', 
            style: 'cancel',
            onPress: () => console.log('🚪 Sign out cancelled')
          },
          {
            text: 'Sign Out',
            style: 'destructive',
            onPress: async () => {
              console.log('🚪 Signing out (native)...');
              try {
                await signOut(auth);
                console.log('🚪 Sign out successful');
              } catch (err) {
                console.error('🚪 Sign out error:', err);
                setError(err.message);
              }
            }
          }
        ]
      );
    }
  };

  const handleSubscribe = () => {
    setShowPaywall(true);
  };

  const handlePurchaseComplete = async (purchased) => {
    setShowPaywall(false);
    if (purchased) {
      await refreshSubscriptionStatus();
      // Force SubscriptionSection to re-fetch
      setSubscriptionKey(prev => prev + 1);
      setSuccess('Welcome to Pro! 🎉');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.mainBg }]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Banners (Profile Incomplete, Success/Error) */}
        <AccountBanners
          isProfileIncomplete={isProfileIncomplete}
          success={success}
          error={error}
          isDarkMode={isDarkMode}
        />

        {/* Account Header with Avatar */}
        <AccountHeader
          user={user}
          userData={userData}
          isDarkMode={isDarkMode}
        />

        {/* Subscription Status & Management */}
        <SubscriptionSection
          key={subscriptionKey}
          isDarkMode={isDarkMode}
          onSubscribe={handleSubscribe}
        />

        {/* Account Information Card */}
        <AccountInfoCard
          user={user}
          userData={userData}
          isDarkMode={isDarkMode}
          onEditProfile={() => setShowEditProfile(true)}
        />

        {/* Actions (Sign Out, Delete Account) */}
        <AccountActions
          isDarkMode={isDarkMode}
          onLogout={handleLogout}
          onDeleteAccount={() => setShowDeleteAccount(true)}
        />
      </ScrollView>

      {/* Paywall Modal */}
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
        />
      </Modal>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <EditProfile
          isOpen={showEditProfile}
          onClose={() => setShowEditProfile(false)}
          isDarkMode={isDarkMode}
          userData={userData}
          onUpdate={async (updatedData) => {
            if (user) {
              await user.reload();
            }
            onUserDataUpdate(updatedData);
            setSuccess('Profile updated successfully!');
            setTimeout(() => setSuccess(''), 3000);
          }}
        />
      )}

      {/* Delete Account Modal */}
      {showDeleteAccount && (
        <DeleteAccountModal
          isOpen={showDeleteAccount}
          onClose={() => setShowDeleteAccount(false)}
          isDarkMode={isDarkMode}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100, // Extra padding for bottom nav
  },
});

export default AccountView;