import { useState, useEffect, useRef, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../../firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { getUserJobs, subscribeToJobs } from '../jobsService';
import { getUserEstimates } from '../../estimates/estimatesService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// AsyncStorage cache keys
const JOBS_CACHE_KEY = 'jobs_cache';
const ESTIMATES_CACHE_KEY = 'estimates_cache';
const HIDDEN_JOBS_CACHE_KEY = 'hidden_shared_jobs_cache';

// Cache helper functions for React Native
const saveJobsToCache = async (jobs) => {
  try {
    await AsyncStorage.setItem(JOBS_CACHE_KEY, JSON.stringify(jobs));
  } catch (error) {
    console.error('Error saving jobs to cache:', error);
  }
};

const getJobsFromCache = async () => {
  try {
    const cached = await AsyncStorage.getItem(JOBS_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Error getting jobs from cache:', error);
    return null;
  }
};

const clearJobsCache = async () => {
  try {
    await AsyncStorage.removeItem(JOBS_CACHE_KEY);
  } catch (error) {
    console.error('Error clearing jobs cache:', error);
  }
};

const saveEstimatesToCache = async (estimates) => {
  try {
    await AsyncStorage.setItem(ESTIMATES_CACHE_KEY, JSON.stringify(estimates));
  } catch (error) {
    console.error('Error saving estimates to cache:', error);
  }
};

const getEstimatesFromCache = async () => {
  try {
    const cached = await AsyncStorage.getItem(ESTIMATES_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Error getting estimates from cache:', error);
    return null;
  }
};

const clearEstimatesCache = async () => {
  try {
    await AsyncStorage.removeItem(ESTIMATES_CACHE_KEY);
  } catch (error) {
    console.error('Error clearing estimates cache:', error);
  }
};

// Hidden jobs cache
const saveHiddenJobsToCache = async (hiddenJobIds) => {
  try {
    await AsyncStorage.setItem(HIDDEN_JOBS_CACHE_KEY, JSON.stringify(hiddenJobIds));
  } catch (error) {
    console.error('Error saving hidden jobs to cache:', error);
  }
};

const getHiddenJobsFromCache = async () => {
  try {
    const cached = await AsyncStorage.getItem(HIDDEN_JOBS_CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch (error) {
    console.error('Error getting hidden jobs from cache:', error);
    return [];
  }
};

const clearHiddenJobsCache = async () => {
  try {
    await AsyncStorage.removeItem(HIDDEN_JOBS_CACHE_KEY);
  } catch (error) {
    console.error('Error clearing hidden jobs cache:', error);
  }
};

/**
 * Deduplicate jobs array by ID
 * Prefers non-shared jobs over shared jobs if duplicates exist
 */
const deduplicateJobs = (jobs) => {
  const jobMap = new Map();
  
  jobs.forEach(job => {
    const existing = jobMap.get(job.id);
    if (!existing) {
      jobMap.set(job.id, job);
    } else {
      // If we have both a shared and non-shared version, prefer non-shared
      if (existing.isSharedJob && !job.isSharedJob) {
        jobMap.set(job.id, job);
      }
    }
  });
  
  return Array.from(jobMap.values());
};

/**
 * Fetch hidden shared job IDs from Firestore
 */
const fetchHiddenSharedJobs = async (userId) => {
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      const hiddenJobs = userDoc.data().hiddenSharedJobs || [];
      await saveHiddenJobsToCache(hiddenJobs);
      return hiddenJobs;
    }
    return [];
  } catch (error) {
    console.error('Error fetching hidden shared jobs:', error);
    // Fall back to cache
    return await getHiddenJobsFromCache();
  }
};

/**
 * Custom hook to manage all jobs-related state and data fetching
 * React Native version with AsyncStorage caching
 */
export const useJobsState = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estimates, setEstimates] = useState([]);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [hiddenSharedJobs, setHiddenSharedJobs] = useState([]);
  const unsubscribeRef = useRef(null);
  
  // Filter and deduplicate jobs
  const processJobs = useCallback((rawJobs, hiddenIds) => {
    // First deduplicate
    const uniqueJobs = deduplicateJobs(rawJobs);
    
    // Then filter out hidden shared jobs
    const visibleJobs = uniqueJobs.filter(job => {
      // Only filter if it's a shared job AND it's in the hidden list
      if (job.isSharedJob && hiddenIds.includes(job.id)) {
        return false;
      }
      return true;
    });
    
    return visibleJobs;
  }, []);

  const loadJobs = async (skipCache = false) => {
    try {
      // First, load from cache for instant display (unless skipCache is true)
      if (!skipCache) {
        const cachedJobs = await getJobsFromCache();
        const cachedHidden = await getHiddenJobsFromCache();
        if (cachedJobs) {
          setJobs(processJobs(cachedJobs, cachedHidden));
          setLoading(false);
        }
      }

      // Then fetch fresh data from Firebase
      const userJobs = await getUserJobs(skipCache);
      
      // Process jobs (dedupe + filter hidden)
      const processedJobs = processJobs(userJobs, hiddenSharedJobs);
      
      setJobs(processedJobs);
      
      // Save raw data to cache (before filtering)
      await saveJobsToCache(userJobs);
      
      return processedJobs;
    } catch (error) {
      console.error('Error loading jobs:', error);
      
      // If Firebase fails but we have cache, keep using it
      const cachedJobs = await getJobsFromCache();
      if (cachedJobs && cachedJobs.length > 0) {
        console.log('Using cached jobs due to error');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const loadEstimatesWithCache = async (skipCache = false) => {
    try {
      // Load from cache for instant display (unless skipCache is true)
      if (!skipCache) {
        const cachedEstimates = await getEstimatesFromCache();
        if (cachedEstimates) {
          setEstimates(cachedEstimates);
        }
      }

      // Fetch fresh data from Firebase
      const userEstimates = await getUserEstimates();
      setEstimates(userEstimates);
      await saveEstimatesToCache(userEstimates);
    } catch (error) {
      console.error('Error loading estimates:', error);
      const cachedEstimates = await getEstimatesFromCache();
      if (cachedEstimates) {
        console.log('Using cached estimates due to error');
      }
    }
  };

  // Function to hide a shared job from the user's list
  const hideSharedJob = useCallback(async (jobId) => {
    // Optimistically update local state
    setHiddenSharedJobs(prev => [...prev, jobId]);
    setJobs(prev => prev.filter(job => job.id !== jobId));
    
    // Update cache
    const newHiddenList = [...hiddenSharedJobs, jobId];
    await saveHiddenJobsToCache(newHiddenList);
    
    return jobId;
  }, [hiddenSharedJobs]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsUserLoggedIn(true);
        
        // Load hidden jobs list first
        const hiddenIds = await fetchHiddenSharedJobs(user.uid);
        setHiddenSharedJobs(hiddenIds);
        
        // Initial load from cache for instant display
        const cachedJobs = await getJobsFromCache();
        if (cachedJobs) {
          setJobs(processJobs(cachedJobs, hiddenIds));
          setLoading(false);
        }
        
        // Set up real-time listener for jobs
        console.log('📡 Setting up real-time job listener');
        unsubscribeRef.current = subscribeToJobs(user.uid, async (updatedJobs) => {
          console.log('🔄 Jobs updated from Firestore:', updatedJobs.length);
          
          // Get latest hidden list
          const currentHidden = await getHiddenJobsFromCache();
          const processedJobs = processJobs(updatedJobs, currentHidden);
          
          setJobs(processedJobs);
          await saveJobsToCache(updatedJobs);
          setLoading(false);
        });
        
        // Load estimates
        loadEstimatesWithCache();
      } else {
        setIsUserLoggedIn(false);
        setLoading(false);
        setJobs([]);
        setHiddenSharedJobs([]);
        
        // Unsubscribe from real-time listener
        if (unsubscribeRef.current) {
          console.log('🔌 Unsubscribing from job listener');
          unsubscribeRef.current();
          unsubscribeRef.current = null;
        }
        
        // Clear cache on logout
        await clearJobsCache();
        await clearEstimatesCache();
        await clearHiddenJobsCache();
      }
    });
    
    return () => {
      unsubscribe();
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [processJobs]);

  return {
    jobs,
    setJobs,
    loading,
    estimates,
    setEstimates,
    isUserLoggedIn,
    loadJobs,
    loadEstimatesWithCache,
    hideSharedJob,
    hiddenSharedJobs
  };
};

// Export cache utilities for use in other files
export {
  saveJobsToCache,
  getJobsFromCache,
  clearJobsCache,
  saveEstimatesToCache,
  getEstimatesFromCache,
  clearEstimatesCache,
  deduplicateJobs
};