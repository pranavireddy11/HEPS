// backend/firestore/index.js
// Firebase Admin initialization and helper functions for HEPS backend

const admin = require('firebase-admin');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

// Initialize Firebase Admin SDK (service account credentials should be set via env var or GOOGLE_APPLICATION_CREDENTIALS)
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = getFirestore();

/** Get a user document by UID */
async function getUser(uid) {
  const doc = await db.collection('users').doc(uid).get();
  if (!doc.exists) throw new Error('User not found');
  return { id: doc.id, ...doc.data() };
}

/** Create a child profile */
async function createChild({ caregiverId, name, age, gender, height, weight, allergies = [], preferences = [], status = 'On Track' }) {
  const data = {
    caregiverId,
    name,
    age,
    gender: gender || null,
    height: height || null,
    weight: weight || null,
    allergies,
    preferences,
    status,
    createdAt: FieldValue.serverTimestamp()
  };
  const ref = await db.collection('children').add(data);
  const doc = await ref.get();
  return { id: doc.id, ...doc.data() };
}

/** Create a connection request */
async function createConnection({ caregiverId, pediatricianId }) {
  const data = {
    caregiverId,
    pediatricianId,
    status: 'pending',
    createdAt: FieldValue.serverTimestamp()
  };
  const ref = await db.collection('connections').add(data);
  const doc = await ref.get();
  return { id: doc.id, ...doc.data() };
}

/** List connections with optional filters */
async function listConnections(filter = {}) {
  let query = db.collection('connections');
  Object.entries(filter).forEach(([field, value]) => {
    query = query.where(field, '==', value);
  });
  const snapshot = await query.get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/** Update connection status */
async function updateConnectionStatus(connId, status) {
  const ref = db.collection('connections').doc(connId);
  await ref.update({ status, updatedAt: FieldValue.serverTimestamp() });
  const doc = await ref.get();
  return { id: doc.id, ...doc.data() };
}

/** Create an appointment request */
async function createAppointment({ caregiverId, pediatricianId, childId, datetime }) {
  const data = {
    caregiverId,
    pediatricianId,
    childId,
    datetime: new Date(datetime),
    status: 'pending',
    createdAt: FieldValue.serverTimestamp()
  };
  const ref = await db.collection('appointments').add(data);
  const doc = await ref.get();
  return { id: doc.id, ...doc.data() };
}

/** Update appointment status */
async function updateAppointmentStatus(aptId, status) {
  const ref = db.collection('appointments').doc(aptId);
  await ref.update({ status, updatedAt: FieldValue.serverTimestamp() });
  const doc = await ref.get();
  return { id: doc.id, ...doc.data() };
}

/** Send a push notification via FCM */
async function sendNotification(userId, payload) {
  // payload: { title, body, data }
  const userDoc = await db.collection('users').doc(userId).get();
  if (!userDoc.exists) return;
  const userData = userDoc.data();
  const token = userData.fcmToken;
  if (!token) return;
  const message = {
    token,
    notification: {
      title: payload.title,
      body: payload.body
    },
    data: payload.data || {}
  };
  await admin.messaging().send(message);
}

module.exports = {
  db,
  getUser,
  createChild,
  createConnection,
  listConnections,
  updateConnectionStatus,
  createAppointment,
  updateAppointmentStatus,
  sendNotification
};
