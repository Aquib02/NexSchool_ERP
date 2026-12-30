import connectDB, { disconnectDB } from '../config/db.js';
import '../models/index.js';
import { syncExistingStudentParentCredentials } from '../utils/accountProvisioner.js';

const forcePasswordReset = process.argv.includes('--force-password');

const run = async () => {
  try {
    await connectDB();
    console.log(
      `[AccountSync] Starting sync of all existing Student & Parent credentials (forcePasswordReset=${forcePasswordReset})...`
    );
    const stats = await syncExistingStudentParentCredentials({ forcePasswordReset });
    console.log('[AccountSync] Completed successfully:', stats);
  } catch (err) {
    console.error('[AccountSync] Error:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

run();
