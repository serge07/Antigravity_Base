import * as admin from 'firebase-admin';

// Initialize the Firebase Admin SDK inside the main entry point
admin.initializeApp();

// Export the cloud functions
export * from './watcher';
export * from './summarizer';
