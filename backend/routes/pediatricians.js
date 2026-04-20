// backend/routes/pediatricians.js
// Route to list verified pediatricians with optional filters

const express = require('express');
const router = express.Router();
const { db } = require('../firestore'); // Firestore instance
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.use(requireAuth);
router.use(requireRole('caregiver')); // Only caregivers can browse directory

// GET /api/pediatricians?location=...&specialization=...&experienceMin=...
router.get('/', async (req, res) => {
  try {
    let query = db.collection('users').where('role', '==', 'pediatrician').where('isVerified', '==', true);
    const { location, specialization, experienceMin } = req.query;
    if (location) query = query.where('location', '==', location);
    if (specialization) query = query.where('specialization', 'array-contains', specialization);
    if (experienceMin) query = query.where('experience', '>=', Number(experienceMin));
    const snapshot = await query.get();
    const pediatricians = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(pediatricians);
  } catch (err) {
    console.error('Error fetching pediatricians', err);
    res.status(500).json({ error: 'Server error while fetching pediatricians' });
  }
});

module.exports = router;
