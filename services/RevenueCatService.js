import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL } from 'react-native-purchases';

/**
 * RevenueCat Service
 * 
 * Handles all subscription-related functionality:
 * - Initialization
 * - Checking subscription status
 * - Purchasing subscriptions
 * - Restoring purchases
 * 
 * Place this file at: services/RevenueCatService.js
 */

// API Keys
const API_KEYS = {
  ios: 'appl_QdVaIFqqrKatuNiKUTzJRzhtspJ',
  android: 'goog_gOZaJrzLJhmTWATNGrAJpfmOAFs', 
};

const TEST_API_KEY = 'test_rgcrXetixHZtLXCXKMxBptYdRpO';

// Set to false for production
const USE_TEST_KEY = __DEV__; // Automatically use test key in development

// Entitlement ID - must match what you set in RevenueCat dashboard
const ENTITLEMENT_ID = 'HVAC Pro X Pro';

/**
 * Initialize RevenueCat SDK
 * Call this once when app starts (in your root _layout.jsx or App.js)
 */
export const initializeRevenueCat = async (userId = null) => {
  try {
    // Enable debug logs in development
    if (__DEV__) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    }

    // Get the appropriate API key
    const apiKey = USE_TEST_KEY 
      ? TEST_API_KEY 
      : (Platform.OS === 'ios' ? API_KEYS.ios : API_KEYS.android);

    // Configure RevenueCat
    if (userId) {
      // If you have a user ID (Firebase UID), use it for better tracking
      await Purchases.configure({ apiKey, appUserID: userId });
    } else {
      await Purchases.configure({ apiKey });
    }

    console.log('RevenueCat initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing RevenueCat:', error);
    return false;
  }
};

/**
 * Check if user has active premium subscription
 * Returns true if user has the premium entitlement
 */
export const checkSubscriptionStatus = async () => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    
    // Check if user has the premium entitlement
    const isPremium = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
    
    return {
      isPremium,
      customerInfo,
      expirationDate: isPremium 
        ? customerInfo.entitlements.active[ENTITLEMENT_ID].expirationDate 
        : null,
      willRenew: isPremium
        ? customerInfo.entitlements.active[ENTITLEMENT_ID].willRenew
        : false,
    };
  } catch (error) {
    console.error('Error checking subscription status:', error);
    return {
      isPremium: false,
      customerInfo: null,
      expirationDate: null,
      willRenew: false,
    };
  }
};

/**
 * Get available subscription packages
 * Returns the offerings that can be displayed on your paywall
 */
export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    
    if (offerings.current !== null) {
      // Return the current offering's available packages
      return {
        success: true,
        offering: offerings.current,
        packages: offerings.current.availablePackages,
      };
    }
    
    return {
      success: false,
      offering: null,
      packages: [],
      error: 'No offerings available',
    };
  } catch (error) {
    console.error('Error getting offerings:', error);
    return {
      success: false,
      offering: null,
      packages: [],
      error: error.message,
    };
  }
};

/**
 * Purchase a subscription package
 * @param {Object} package - The package to purchase (from getOfferings)
 */
export const purchasePackage = async (packageToPurchase) => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    
    // Check if purchase was successful
    const isPremium = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
    
    return {
      success: true,
      isPremium,
      customerInfo,
    };
  } catch (error) {
    // Handle user cancellation separately
    if (error.userCancelled) {
      return {
        success: false,
        cancelled: true,
        error: 'Purchase cancelled',
      };
    }
    
    console.error('Error purchasing package:', error);
    return {
      success: false,
      cancelled: false,
      error: error.message,
    };
  }
};

/**
 * Restore previous purchases
 * Useful when user reinstalls app or switches devices
 */
export const restorePurchases = async () => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    
    const isPremium = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
    
    return {
      success: true,
      isPremium,
      customerInfo,
      message: isPremium 
        ? 'Premium subscription restored!' 
        : 'No active subscription found',
    };
  } catch (error) {
    console.error('Error restoring purchases:', error);
    return {
      success: false,
      isPremium: false,
      error: error.message,
    };
  }
};

/**
 * Identify user with RevenueCat (call after login)
 * Links purchases to your Firebase user ID
 */
export const identifyUser = async (userId) => {
  try {
    const { customerInfo } = await Purchases.logIn(userId);
    return {
      success: true,
      customerInfo,
    };
  } catch (error) {
    console.error('Error identifying user:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Log out user from RevenueCat (call after logout)
 * Creates a new anonymous user
 */
export const logoutUser = async () => {
  try {
    const customerInfo = await Purchases.logOut();
    return {
      success: true,
      customerInfo,
    };
  } catch (error) {
    console.error('Error logging out user:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Add listener for subscription status changes
 * Useful for real-time updates when subscription expires/renews
 */
export const addSubscriptionListener = (callback) => {
  Purchases.addCustomerInfoUpdateListener((customerInfo) => {
    const isPremium = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
    callback({
      isPremium,
      customerInfo,
    });
  });
};

export default {
  initializeRevenueCat,
  checkSubscriptionStatus,
  getOfferings,
  purchasePackage,
  restorePurchases,
  identifyUser,
  logoutUser,
  addSubscriptionListener,
  ENTITLEMENT_ID,
};