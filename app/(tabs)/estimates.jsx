import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/firebase';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import Estimates from '../../components/estimates/Estimates';

/**
 * Estimates Screen
 * 
 * Place this file at: app/(tabs)/estimates.jsx
 * 
 * Uses the full Estimates component which includes:
 * - Status tabs (All, Draft, Pending, Accepted)
 * - Search functionality
 * - Add new estimate button
 * - Estimates list with cards
 * - Edit/delete modals
 * - Material autocomplete
 */

export default function EstimatesScreen() {
  const { viewEstimateId, jobId } = useLocalSearchParams();
  const { 
    isDarkMode, 
    isEmailVerified,
    resendVerificationEmail,
  } = useApp();
  const colors = getColors(isDarkMode);

  // User profile data for estimates
  const [userInfo, setUserInfo] = useState({});
  const [userData, setUserData] = useState({});

  // Fetch user profile data (business name, etc.)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            
            // userInfo: business details for estimate header/PDF
            setUserInfo({
              email: user.email,
              businessName: data.businessName || data.companyName || data.company || '',
              companyLogo: data.companyLogo || '',
              phone: data.phone || '',
              address: data.address || '',
              licenseNumber: data.licenseNumber || '',
            });
            
            // userData: full user data
            setUserData({
              ...data
            });
          } else {
            // User doc doesn't exist yet, use defaults
            setUserInfo({
              email: user.email,
              businessName: '',
            });
            setUserData({});
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          // Set defaults on error
          setUserInfo({ email: user.email });
          setUserData({});
        }
      } else {
        // Not logged in
        setUserInfo({});
        setUserData({});
      }
    });

    return () => unsubscribe();
  }, []);

  // Handler for resending verification email
  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      Alert.alert(
        'Email Sent',
        'A verification email has been sent to your email address. Please check your inbox.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Failed to resend verification:', error);
      
      // Handle specific Firebase errors
      let message = 'Failed to send verification email. Please try again.';
      if (error.code === 'auth/too-many-requests') {
        message = 'Too many requests. Please wait a few minutes before trying again.';
      }
      
      Alert.alert('Error', message, [{ text: 'OK' }]);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <Estimates 
        isDarkMode={isDarkMode}
        isEmailVerified={isEmailVerified}
        onResendVerification={handleResendVerification}
        jobs={[]}
        navigationData={viewEstimateId ? { viewEstimateId, jobId } : null}
        userInfo={userInfo}
        userData={userData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});