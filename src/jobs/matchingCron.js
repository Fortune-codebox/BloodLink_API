import cron from 'node-cron';
import { escalateStaleRequest } from '../services/matching.service.js';

let matchingTask = null;

/**
 * Start the Batch 2 escalation cron job (runs every minute).
 */
export const startMatchingCron = () => {
  if (matchingTask) {
    return matchingTask;
  }

  matchingTask = cron.schedule('* * * * *', async () => {
    try {
      await escalateStaleRequest();
    } catch (error) {
      console.error('Batch 2 matching cron error:', error);
    }
  });

  return matchingTask;
};

export const stopMatchingCron = () => {
  if (matchingTask) {
    matchingTask.stop();
    matchingTask = null;
  }
};

export default {
  startMatchingCron,
  stopMatchingCron,
};

