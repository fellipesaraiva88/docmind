const cron = require('node-cron');
const cleanupJob = require('./cleanup.job');
const embeddingsJob = require('./embeddings.job');
const logger = require('../utils/logger');

class Scheduler {
  constructor() {
    this.jobs = [];
  }

  start() {
    logger.info('Starting job scheduler');

    // Run cleanup job every day at 3 AM
    this.jobs.push(
      cron.schedule('0 3 * * *', async () => {
        logger.info('Running scheduled cleanup job');
        await cleanupJob.run();
      })
    );

    // Retry failed embeddings every hour
    this.jobs.push(
      cron.schedule('0 * * * *', async () => {
        logger.info('Running scheduled embeddings retry');
        await embeddingsJob.retryFailed();
      })
    );

    // Hard delete old soft-deleted resources every week on Sunday at 4 AM
    this.jobs.push(
      cron.schedule('0 4 * * 0', async () => {
        logger.info('Running scheduled hard delete');
        await cleanupJob.cleanupDeletedResources();
      })
    );

    logger.info(`Started ${this.jobs.length} scheduled jobs`);
  }

  stop() {
    for (const job of this.jobs) {
      job.stop();
    }
    logger.info('Stopped all scheduled jobs');
  }
}

module.exports = new Scheduler();

// Auto-start if this is the main module
if (require.main === module) {
  const scheduler = new Scheduler();
  scheduler.start();
}
