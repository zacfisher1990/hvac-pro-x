import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/firebase';
import { useApp } from '../../contexts/AppContext';
import { getColors } from '../../constants/theme';
import Invoices from '../../components/invoices/Invoices';

/**
 * Invoices Screen
 * 
 * Place this file at: app/(tabs)/invoices.jsx
 * 
 * Uses the full Invoices component which includes:
 * - Status tabs (All, Draft, Pending, Paid)
 * - Search functionality
 * - Add new invoice button
 * - Invoices list with cards
 * - Edit/delete modals
 * - Line item autocomplete
 * - Send invoice with payment methods
 */

export default function InvoicesScreen() {
  const { viewInvoiceId } = useLocalSearchParams();
  const { 
    isDarkMode, 
    isEmailVerified,
    resendVerificationEmail,
  } = useApp();
  const colors = getColors(isDarkMode);

  // User profile data for invoices
  const [userInfo, setUserInfo] = useState({});
  const [userData, setUserData] = useState({});

  // Fetch user profile data (business name, payment methods, etc.)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            
            // userInfo: business details for invoice header/PDF
            setUserInfo({
              email: user.email,
              businessName: data.businessName || data.companyName || data.company || '',
              companyLogo: data.companyLogo || '',
              phone: data.phone || '',
              address: data.address || '',
              licenseNumber: data.licenseNumber || '',
            });
            
            // userData: includes payment methods for invoice messages
            setUserData({
              paymentMethods: data.paymentMethods || [],
              ...data
            });
          } else {
            // User doc doesn't exist yet, use defaults
            setUserInfo({
              email: user.email,
              businessName: '',
            });
            setUserData({
              paymentMethods: [],
            });
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          // Set defaults on error
          setUserInfo({ email: user.email });
          setUserData({ paymentMethods: [] });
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
      
      let message = 'Failed to send verification email. Please try again.';
      if (error.code === 'auth/too-many-requests') {
        message = 'Too many requests. Please wait a few minutes before trying again.';
      }
      
      Alert.alert('Error', message, [{ text: 'OK' }]);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <Invoices 
        isDarkMode={isDarkMode}
        isEmailVerified={isEmailVerified}
        onResendVerification={handleResendVerification}
        estimates={[]}
        jobs={[]}
        navigationData={viewInvoiceId ? { viewInvoiceId } : null}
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