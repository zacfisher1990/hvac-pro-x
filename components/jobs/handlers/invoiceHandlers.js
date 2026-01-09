/**
 * Invoice Handlers for React Native
 * 
 * These handlers manage invoice operations.
 * Most logic remains the same as web version.
 */

import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getNextInvoiceNumber, createInvoice, getUserInvoices } from '../../invoices/invoicesService';
import { updateJob } from '../jobsService';
import { recordItemCreation } from '../../../services/UsageLimitService';

// Clear jobs cache helper (using AsyncStorage for React Native)
const clearJobsCache = async () => {
  try {
    await AsyncStorage.removeItem('jobs_cache');
  } catch (error) {
    console.error('Error clearing jobs cache:', error);
  }
};

// Clear invoices cache helper
const clearInvoicesCache = async () => {
  try {
    await AsyncStorage.removeItem('invoices_cache');
  } catch (error) {
    console.error('Error clearing invoices cache:', error);
  }
};

/**
 * Invoice operation handlers
 */
export const createInvoiceHandlers = ({
  estimates,
  jobs,
  loadJobs,
  setViewingInvoice,
  isPremium = false  // Add isPremium for usage tracking
}) => {

  const generateInvoiceFromJob = async (job) => {
    // Get linked estimates
    const jobEstimates = estimates.filter(est => 
      job.estimateIds?.includes(est.id)
    );
    
    // Build line items from estimates
    const lineItems = [];
    
    if (jobEstimates.length > 0) {
      // If estimates exist, use them
      jobEstimates.forEach(estimate => {
        // Add labor as line item
        if (estimate.laborHours && estimate.laborRate) {
          lineItems.push({
            description: `Labor: ${estimate.laborHours} hours @ $${estimate.laborRate}/hr`,
            quantity: 1,
            rate: estimate.laborHours * estimate.laborRate
          });
        }
        
        // Add materials as line items
        if (estimate.materials && estimate.materials.length > 0) {
          estimate.materials.forEach(material => {
            lineItems.push({
              description: material.name,
              quantity: material.quantity || 1,
              rate: parseFloat(material.cost) || 0
            });
          });
        }
      });
    } else {
      // If no estimates, create a single line item from job's estimated cost
      if (job.estimatedCost && parseFloat(job.estimatedCost) > 0) {
        lineItems.push({
          description: `${job.title || job.name} - Labor & Materials`,
          quantity: 1,
          rate: parseFloat(job.estimatedCost)
        });
      }
    }
    
    // Calculate total
    const total = lineItems.reduce((sum, item) => 
      sum + (item.quantity * item.rate), 0
    );
    
    // Generate invoice number
    const invoiceNumber = await getNextInvoiceNumber();
    
    return {
      invoiceNumber: invoiceNumber,
      client: job.client,
      clientEmail: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      lineItems: lineItems,
      notes: `Invoice for job: ${job.title || job.name}`,
      status: 'Pending',
      amount: total,
      jobId: job.id
    };
  };

  const handleSaveInvoice = async (invoiceData, skipUsageTracking = false) => {
    try {
      // Save invoice
      const invoiceId = await createInvoice(invoiceData);
      
      // Record invoice creation for usage tracking (unless skipped for auto-created invoices)
      if (!skipUsageTracking) {
        await recordItemCreation('invoices', isPremium);
        console.log('📊 Invoice creation recorded for usage tracking');
      }
      
      // Update job with invoice ID
      const job = jobs.find(j => j.id === invoiceData.jobId);
      if (job) {
        await updateJob(invoiceData.jobId, {
          ...job,
          invoiceId: invoiceId
        });
      }
      
      // Close modal and refresh - clear both caches
      setViewingInvoice(null);
      await clearJobsCache();
      await clearInvoicesCache();
      loadJobs();
      
      return invoiceId;
    } catch (error) {
      console.error('Error saving invoice:', error);
      throw error;
    }
  };

  const handleViewInvoice = async (job) => {
    try {
      console.log('📄 handleViewInvoice called for job:', job.id);
      
      if (job.invoiceId) {
        // Load and show existing invoice
        console.log('📄 Loading existing invoice:', job.invoiceId);
        const invoices = await getUserInvoices();
        const invoice = invoices.find(inv => inv.id === job.invoiceId);
        if (invoice) {
          setViewingInvoice(invoice);
        } else {
          console.error('Invoice not found:', job.invoiceId);
          Alert.alert('Not Found', 'Invoice not found. It may have been deleted.');
        }
      } else {
        // No invoice exists - create one now
        console.log('⚠️ Job has no invoice, creating one now...');
        
        // Check if job has estimated cost or estimates
        const hasEstimates = job.estimateIds && job.estimateIds.length > 0;
        const hasEstimatedCost = job.estimatedCost && parseFloat(job.estimatedCost) > 0;
        
        if (!hasEstimates && !hasEstimatedCost) {
          Alert.alert('No Cost', 'This job has no estimated cost or estimates. Please add a cost or estimate first.');
          return;
        }
        
        // Generate the invoice
        console.log('📄 Generating invoice...');
        const generatedInvoice = await generateInvoiceFromJob(job);
        
        // Save it (this will record usage)
        console.log('📄 Saving invoice...');
        const invoiceId = await handleSaveInvoice(generatedInvoice);
        
        // Load and display the saved invoice
        console.log('📄 Loading saved invoice:', invoiceId);
        const invoices = await getUserInvoices();
        const savedInvoice = invoices.find(inv => inv.id === invoiceId);
        if (savedInvoice) {
          setViewingInvoice(savedInvoice);
        }
      }
    } catch (error) {
      console.error('❌ Error in handleViewInvoice:', error);
      Alert.alert('Error', 'Failed to load invoice. Please try again.');
    }
  };

  /**
   * Create invoice automatically when job is saved with a cost
   * Note: This skips usage tracking since it's auto-created with the job
   */
  const createInvoiceForJob = async (job) => {
    // Check if job already has an invoice
    if (job.invoiceId) {
      return job.invoiceId;
    }

    // Check if job has estimated cost or estimates
    const hasEstimates = job.estimateIds && job.estimateIds.length > 0;
    const hasEstimatedCost = job.estimatedCost && parseFloat(job.estimatedCost) > 0;
    
    if (!hasEstimates && !hasEstimatedCost) {
      return null;
    }
    
    try {
      // Generate the invoice
      const generatedInvoice = await generateInvoiceFromJob(job);
      
      // Save it (skip usage tracking for auto-created invoices - they come with jobs)
      const invoiceId = await handleSaveInvoice(generatedInvoice, true);
      
      console.log('Invoice automatically created:', invoiceId);
      return invoiceId;
    } catch (error) {
      console.error('Error auto-creating invoice:', error);
      return null;
    }
  };

  return {
    generateInvoiceFromJob,
    handleSaveInvoice,
    handleViewInvoice,
    createInvoiceForJob
  };
};