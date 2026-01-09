import React, { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Animated, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  onAuthStateChanged, 
  sendEmailVerification as firebaseSendEmailVerification 
} from 'firebase/auth';
import { auth } from '../firebase/firebase';
import {
  initializeRevenueCat,
  checkSubscriptionStatus,
  identifyUser,
  logoutUser,
  addSubscriptionListener,
} from '../services/RevenueCatService';

/**
 * App Context
 * 
 * Provides shared state across the app:
 * - Authentication state
 * - Subscription/Premium status (RevenueCat)
 * - Dark mode toggle
 * - Header menu state
 * - Navigation helpers
 * - Clocked-in job state
 * - Tools reset trigger
 * - Current calculator title (for header)
 * - Scroll-aware header state
 * 
 * Place this file at: contexts/AppContext.jsx
 */

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const router = useRouter();
  
  // Auth state
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  // Subscription state
  const [isPremium, setIsPremium] = useState(false);
  const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(true);
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);
  
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Header menu state
  const [showMenu, setShowMenu] = useState(false);
  
  // Clocked-in job (for header indicator)
  const [clockedInJob, setClockedInJob] = useState(null);

  // Tools reset trigger - increment to reset Tools to calculator menu
  const [triggerToolsReset, setTriggerToolsReset] = useState(0);

  // Current calculator info (for header override)
  const [currentCalculator, setCurrentCalculator] = useState(null);

  // Scroll-aware header state
  const [headerVisible, setHeaderVisible] = useState(true);
  const headerAnimatedValue = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const scrollThreshold = 10;

  // Initialize RevenueCat when app loads
  useEffect(() => {
    const initRC = async () => {
      await initializeRevenueCat();
      
      // Add listener for subscription changes
      addSubscriptionListener(({ isPremium: premium, customerInfo }) => {
        setIsPremium(premium);
        setSubscriptionInfo(customerInfo);
      });
    };
    
    initRC();
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthLoading(false);
      
      // Handle RevenueCat user identification
      if (firebaseUser) {
        // Identify user with RevenueCat using Firebase UID
        await identifyUser(firebaseUser.uid);
        
        // Check subscription status
        const status = await checkSubscriptionStatus();
        setIsPremium(status.isPremium);
        setSubscriptionInfo(status.customerInfo);
      } else {
        // User logged out, reset to anonymous RevenueCat user
        await logoutUser();
        setIsPremium(false);
        setSubscriptionInfo(null);
      }
      
      setIsSubscriptionLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Derived auth state
  const isLoggedIn = !!user;
  const isEmailVerified = user?.emailVerified ?? false;

  // Refresh subscription status (call after purchase)
  const refreshSubscriptionStatus = useCallback(async () => {
    setIsSubscriptionLoading(true);
    const status = await checkSubscriptionStatus();
    setIsPremium(status.isPremium);
    setSubscriptionInfo(status.customerInfo);
    setIsSubscriptionLoading(false);
    return status.isPremium;
  }, []);

  // Animate header visibility
  const animateHeader = useCallback((toValue) => {
    Animated.spring(headerAnimatedValue, {
      toValue,
      useNativeDriver: true,
      tension: 100,
      friction: 15,
    }).start();
  }, [headerAnimatedValue]);

  // Handle scroll events from any screen
  const handleScroll = useCallback((event) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const diff = currentScrollY - lastScrollY.current;

    if (Math.abs(diff) < scrollThreshold) {
      return;
    }

    if (currentScrollY <= 0) {
      if (!headerVisible) {
        setHeaderVisible(true);
        animateHeader(0);
      }
      lastScrollY.current = currentScrollY;
      return;
    }

    if (diff > 0 && headerVisible) {
      setHeaderVisible(false);
      animateHeader(1);
    } else if (diff < 0 && !headerVisible) {
      setHeaderVisible(true);
      animateHeader(0);
    }

    lastScrollY.current = currentScrollY;
  }, [headerVisible, animateHeader]);

  // Reset header to visible (call when changing tabs)
  const showHeader = useCallback(() => {
    setHeaderVisible(true);
    animateHeader(0);
    lastScrollY.current = 0;
  }, [animateHeader]);

  // Resend verification email
  const resendVerificationEmail = useCallback(async () => {
    if (!user) {
      throw new Error('No user logged in');
    }
    
    if (user.emailVerified) {
      throw new Error('Email is already verified');
    }

    try {
      await firebaseSendEmailVerification(user);
      return true;
    } catch (error) {
      console.error('Error sending verification email:', error);
      throw error;
    }
  }, [user]);

  // Refresh user to check verification status
  const refreshUser = useCallback(async () => {
    if (user) {
      await user.reload();
      setUser({ ...auth.currentUser });
    }
  }, [user]);

  // Navigation handler for header menu items
  // Uses navigate instead of push for better performance (doesn't stack)
  const handleNavigate = useCallback((screen) => {
    setShowMenu(false);
    
    switch (screen) {
      case 'profile':
      case 'account':
        router.navigate('/account');
        break;
      case 'invitations':
        router.navigate('/invitations');
        break;
      case 'timecard':
        router.navigate('/timecard');
        break;
      default:
        console.log('Navigate to:', screen);
    }
  }, [router]);

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    // Auth
    user,
    isLoggedIn,
    isEmailVerified,
    isAuthLoading,
    resendVerificationEmail,
    refreshUser,
    
    // Subscription
    isPremium,
    isSubscriptionLoading,
    subscriptionInfo,
    refreshSubscriptionStatus,
    
    // Theme
    isDarkMode,
    setIsDarkMode,
    
    // Menu
    showMenu,
    setShowMenu,
    
    // Jobs
    clockedInJob,
    setClockedInJob,
    
    // Navigation
    handleNavigate,

    // Tools reset trigger
    triggerToolsReset,
    setTriggerToolsReset,

    // Current calculator (for header)
    currentCalculator,
    setCurrentCalculator,

    // Scroll-aware header
    headerVisible,
    headerAnimatedValue,
    handleScroll,
    showHeader,
  }), [
    user,
    isLoggedIn,
    isEmailVerified,
    isAuthLoading,
    resendVerificationEmail,
    refreshUser,
    isPremium,
    isSubscriptionLoading,
    subscriptionInfo,
    refreshSubscriptionStatus,
    isDarkMode,
    showMenu,
    clockedInJob,
    handleNavigate,
    triggerToolsReset,
    currentCalculator,
    headerVisible,
    headerAnimatedValue,
    handleScroll,
    showHeader,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook to use app context
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;