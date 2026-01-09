/**
 * Utilities for filtering and searching jobs
 * React Native version - works the same as web
 */

export const filterJobs = (jobs, searchQuery, activeStatusTab) => {
  return jobs.filter(job => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const jobTitle = (job.title || job.name || '').toLowerCase();
      const client = (job.client || '').toLowerCase();
      const location = (job.location || '').toLowerCase();
      const notes = (job.notes || '').toLowerCase();
      
      const matchesSearch = jobTitle.includes(query) || 
                           client.includes(query) || 
                           location.includes(query) || 
                           notes.includes(query);
      
      if (!matchesSearch) return false;
    }
    
    // Status filter
    if (activeStatusTab === 'all') return true;
    return job.status === activeStatusTab;
  });
};

export const getStatusCounts = (jobs) => {
  return {
    all: jobs.length,
    scheduled: jobs.filter(j => j.status === 'scheduled').length,
    'in-progress': jobs.filter(j => j.status === 'in-progress').length,
    completed: jobs.filter(j => j.status === 'completed').length
  };
};

export const sortJobsByDate = (jobs) => {
  return [...jobs].sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return new Date(b.date) - new Date(a.date);
  });
};

// Format date for display
export const formatJobDate = (dateString) => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

// Calculate total hours from work sessions
export const calculateTotalHoursFromSessions = (workSessions) => {
  if (!workSessions || workSessions.length === 0) return 0;
  
  let totalMs = 0;
  workSessions.forEach(session => {
    if (session.startTime && session.endTime) {
      totalMs += new Date(session.endTime) - new Date(session.startTime);
    }
  });
  
  return totalMs / (1000 * 60 * 60); // Convert to hours
};

export default {
  filterJobs,
  getStatusCounts,
  sortJobsByDate,
  formatJobDate,
  calculateTotalHoursFromSessions
};