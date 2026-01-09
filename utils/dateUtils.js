/**
 * Date utility functions for React Native
 * Platform-agnostic date formatting
 */

/**
 * Format a date for display
 * Handles Firestore timestamps, Date objects, and date strings
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  let dateObj;
  
  // Handle Firestore timestamp
  if (date?.seconds) {
    dateObj = new Date(date.seconds * 1000);
  } 
  // Handle Firestore Timestamp with toDate method
  else if (date?.toDate) {
    dateObj = date.toDate();
  }
  // Handle Date object or string
  else {
    dateObj = new Date(date);
  }
  
  // Check if valid date
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Format date with time
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  
  let dateObj;
  
  if (date?.seconds) {
    dateObj = new Date(date.seconds * 1000);
  } else if (date?.toDate) {
    dateObj = date.toDate();
  } else {
    dateObj = new Date(date);
  }
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
};

/**
 * Format time only
 */
export const formatTime = (date) => {
  if (!date) return '';
  
  let dateObj;
  
  if (date?.seconds) {
    dateObj = new Date(date.seconds * 1000);
  } else if (date?.toDate) {
    dateObj = date.toDate();
  } else {
    dateObj = new Date(date);
  }
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  return dateObj.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

/**
 * Get relative time string (e.g., "2 days ago", "just now")
 */
export const getRelativeTime = (date) => {
  if (!date) return '';
  
  let dateObj;
  
  if (date?.seconds) {
    dateObj = new Date(date.seconds * 1000);
  } else if (date?.toDate) {
    dateObj = date.toDate();
  } else {
    dateObj = new Date(date);
  }
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  const now = new Date();
  const diffMs = now - dateObj;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSecs < 60) {
    return 'just now';
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  } else {
    return formatDate(date);
  }
};

/**
 * Check if date is today
 */
export const isToday = (date) => {
  if (!date) return false;
  
  let dateObj;
  
  if (date?.seconds) {
    dateObj = new Date(date.seconds * 1000);
  } else if (date?.toDate) {
    dateObj = date.toDate();
  } else {
    dateObj = new Date(date);
  }
  
  const today = new Date();
  return (
    dateObj.getDate() === today.getDate() &&
    dateObj.getMonth() === today.getMonth() &&
    dateObj.getFullYear() === today.getFullYear()
  );
};

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export const formatDateForInput = (date) => {
  if (!date) return '';
  
  let dateObj;
  
  if (date?.seconds) {
    dateObj = new Date(date.seconds * 1000);
  } else if (date?.toDate) {
    dateObj = date.toDate();
  } else {
    dateObj = new Date(date);
  }
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};