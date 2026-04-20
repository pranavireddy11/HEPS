// backend/firebase.js
// Initialize Firebase Admin SDK for Firestore and Cloud Messaging

const admin = require('firebase-admin');

if (!admin.apps.length) {
  // The service account key can be provided via the GOOGLE_APPLICATION_CREDENTIALS env var
  admin.initializeApp();
}

module.exports = admin;
