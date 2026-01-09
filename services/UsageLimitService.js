/**
 * Usage Limit Service
 * 
 * Tracks total usage of jobs, estimates, and invoices
 * Free users can create up to 3 of each type forever
 * Premium subscribers have unlimited access
 * 
 * Place this file at: services/UsageLimitService.js
 */

import { auth, db } from '../firebase/firebase';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  increment,
  serverTimestamp,
  collection,
  query,
  where,
  getCountFromServer
} from 'firebase/firestore';

// Free tier limits - 3 of each type TOTAL (not monthly)
export const FREE_LIMITS = {
  jobs: 3,
  estimates: 3,
  invoices: 3,
};

/**
 * Get the user's usage document reference
 */
const getUsageDocRef = (userId) => {
  return doc(db, 'userUsage', userId);
};

/**
 * Get or initialize the user's usage data
 */
export const getUserUsage = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const usageRef = getUsageDocRef(user.uid);
    const usageDoc = await getDoc(usageRef);

    if (!usageDoc.exists()) {
      // Initialize usage document for new user
      const initialData = {
        // Total count of items created (this is what we check against limits)
        total: {
          jobs: 0,
          estimates: 0,
          invoices: 0,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      await setDoc(usageRef, initialData);
      return initialData;
    }

    const data = usageDoc.data();
    
    // Migration: if old format (monthly), convert to new format (total)
    if (!data.total && data.odometer) {
      // Use odometer as the total count
      const migratedData = {
        total: {
          jobs: data.odometer?.jobs || 0,
          estimates: data.odometer?.estimates || 0,
          invoices: data.odometer?.invoices || 0,
        },
        createdAt: data.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      await updateDoc(usageRef, {
        total: migratedData.total,
        updatedAt: serverTimestamp(),
      });
      
      return migratedData;
    }
    
    // Ensure total exists
    if (!data.total) {
      const defaultTotal = {
        jobs: 0,
        estimates: 0,
        invoices: 0,
      };
      
      await updateDoc(usageRef, {
        total: defaultTotal,
        updatedAt: serverTimestamp(),
      });
      
      return {
        ...data,
        total: defaultTotal,
      };
    }

    return data;
  } catch (error) {
    console.error('Error getting user usage:', error);
    throw error;
  }
};

/**
 * Check if user can create a new item (job, estimate, or invoice)
 * 
 * @param {string} itemType - 'jobs', 'estimates', or 'invoices'
 * @param {boolean} isPremium - Whether user has active subscription
 * @returns {Object} { allowed: boolean, reason: string, remaining: number, used: number, limit: number }
 */
export const canCreateItem = async (itemType, isPremium) => {
  try {
    // Premium users have unlimited access
    if (isPremium) {
      return { 
        allowed: true, 
        reason: 'premium',
        remaining: Infinity,
        used: 0,
        limit: Infinity,
      };
    }

    const usage = await getUserUsage();
    const totalCount = usage.total?.[itemType] || 0;
    const freeLimit = FREE_LIMITS[itemType];
    const remaining = Math.max(0, freeLimit - totalCount);

    // Check if within free limit
    if (totalCount < freeLimit) {
      return {
        allowed: true,
        reason: 'free_tier',
        remaining,
        used: totalCount,
        limit: freeLimit,
      };
    }

    // User has exceeded free limit
    return {
      allowed: false,
      reason: 'limit_reached',
      remaining: 0,
      used: totalCount,
      limit: freeLimit,
    };
  } catch (error) {
    console.error('Error checking item creation limit:', error);
    // On error, allow creation to avoid blocking users
    return { 
      allowed: true, 
      reason: 'error_fallback',
      remaining: 0,
      used: 0,
      limit: FREE_LIMITS[itemType],
    };
  }
};

/**
 * Record that a user created an item
 * Call this AFTER successfully creating a job/estimate/invoice
 * 
 * @param {string} itemType - 'jobs', 'estimates', or 'invoices'
 * @param {boolean} isPremium - Whether user has active subscription
 */
export const recordItemCreation = async (itemType, isPremium) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const usageRef = getUsageDocRef(user.uid);
    
    // Increment total count
    await updateDoc(usageRef, {
      [`total.${itemType}`]: increment(1),
      updatedAt: serverTimestamp(),
    });
    
    console.log(`📊 Recorded ${itemType} creation for user ${user.uid}`);
  } catch (error) {
    console.error('Error recording item creation:', error);
    // Don't throw - we don't want to block the user if tracking fails
  }
};

/**
 * Get usage summary for display in UI
 */
export const getUsageSummary = async (isPremium) => {
  try {
    if (isPremium) {
      return {
        isPremium: true,
        jobs: { used: 0, limit: Infinity, remaining: Infinity },
        estimates: { used: 0, limit: Infinity, remaining: Infinity },
        invoices: { used: 0, limit: Infinity, remaining: Infinity },
      };
    }

    const usage = await getUserUsage();
    
    const getSummary = (type) => {
      const used = usage.total?.[type] || 0;
      const limit = FREE_LIMITS[type];
      return {
        used,
        limit,
        remaining: Math.max(0, limit - used),
      };
    };

    return {
      isPremium: false,
      jobs: getSummary('jobs'),
      estimates: getSummary('estimates'),
      invoices: getSummary('invoices'),
    };
  } catch (error) {
    console.error('Error getting usage summary:', error);
    return null;
  }
};

/**
 * Format remaining usage for display
 */
export const formatRemainingText = (summary, itemType) => {
  if (!summary || summary.isPremium) {
    return 'Unlimited';
  }
  
  const item = summary[itemType];
  if (!item) return '';
  
  if (item.remaining > 0) {
    return `${item.remaining} of ${item.limit} free remaining`;
  } else {
    return 'Free limit reached';
  }
};

/**
 * Sync usage counts with actual document counts in Firestore
 * Call this on app load to ensure usage tracking matches reality
 * Handles cases where items were created before tracking was added
 */
export const syncUsageWithActualCounts = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return;
    }

    // Count actual documents for each type
    const jobsQuery = query(
      collection(db, 'jobs'),
      where('userId', '==', user.uid)
    );
    const estimatesQuery = query(
      collection(db, 'estimates'),
      where('userId', '==', user.uid)
    );
    const invoicesQuery = query(
      collection(db, 'invoices'),
      where('userId', '==', user.uid)
    );

    const [jobsSnapshot, estimatesSnapshot, invoicesSnapshot] = await Promise.all([
      getCountFromServer(jobsQuery),
      getCountFromServer(estimatesQuery),
      getCountFromServer(invoicesQuery),
    ]);

    const actualCounts = {
      jobs: jobsSnapshot.data().count,
      estimates: estimatesSnapshot.data().count,
      invoices: invoicesSnapshot.data().count,
    };

    // Get current usage data
    const usageRef = doc(db, 'userUsage', user.uid);
    const usageDoc = await getDoc(usageRef);

    if (!usageDoc.exists()) {
      // Create new usage doc with actual counts
      await setDoc(usageRef, {
        total: actualCounts,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      console.log('📊 Created usage doc with actual counts:', actualCounts);
      return;
    }

    const currentUsage = usageDoc.data();
    const currentTotal = currentUsage.total || { jobs: 0, estimates: 0, invoices: 0 };

    // Check if any counts are mismatched (actual > tracked)
    const needsUpdate = 
      actualCounts.jobs > currentTotal.jobs ||
      actualCounts.estimates > currentTotal.estimates ||
      actualCounts.invoices > currentTotal.invoices;

    if (needsUpdate) {
      // Update to the higher of actual vs tracked (never decrease)
      const syncedTotal = {
        jobs: Math.max(actualCounts.jobs, currentTotal.jobs),
        estimates: Math.max(actualCounts.estimates, currentTotal.estimates),
        invoices: Math.max(actualCounts.invoices, currentTotal.invoices),
      };

      await updateDoc(usageRef, {
        total: syncedTotal,
        updatedAt: serverTimestamp(),
      });
      
      console.log('📊 Synced usage counts:', { before: currentTotal, after: syncedTotal });
    }
  } catch (error) {
    console.error('Error syncing usage counts:', error);
    // Don't throw - this is a background sync, shouldn't block the user
  }
};