// backend/routes/connections.js
// Handles connection requests between caregivers and pediatricians

const express = require('express');
const router = express.Router();
const { createConnection, listConnections, updateConnectionStatus } = require('../firestore');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const { sendNotification } = require('../firestore');

router.use(requireAuth);

// Caregiver sends a connection request
router.post('/request', requireRole('caregiver'), async (req, res) => {
  const caregiverId = req.user.id;
  const { pediatricianId } = req.body;
  if (!pediatricianId) return res.status(400).json({ error: 'pediatricianId required' });
  try {
    const connection = await createConnection({ caregiverId, pediatricianId });
    // Notify pediatrician of new request
    await sendNotification(pediatricianId, {
      title: 'New Connection Request',
      body: `${req.user.name || 'A caregiver'} wants to connect with you.`,
      data: { type: 'connection_request', connectionId: connection.id }
    });
    res.status(201).json(connection);
  } catch (err) {
    console.error('Error creating connection', err);
    res.status(500).json({ error: 'Server error while creating connection' });
  }
});

// Pediatrician fetches pending connection requests
router.get('/requests', requireRole('pediatrician'), async (req, res) => {
  try {
    const pending = await listConnections({ pediatricianId: req.user.id, status: 'pending' });
    res.json(pending);
  } catch (err) {
    console.error('Error fetching connection requests', err);
    res.status(500).json({ error: 'Server error while fetching requests' });
  }
});

// Pediatrician accepts or rejects a request
router.patch('/:id', requireRole('pediatrician'), async (req, res) => {
  const { status } = req.body; // expected 'accepted' or 'rejected'
  if (!['accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    const updated = await updateConnectionStatus(req.params.id, status);
    // Notify caregiver of outcome
    await sendNotification(updated.caregiverId, {
      title: 'Connection Request Update',
      body: `Your request was ${status}.`,
      data: { type: 'connection_update', connectionId: updated.id }
    });
    res.json(updated);
  } catch (err) {
    console.error('Error updating connection', err);
    res.status(500).json({ error: 'Server error while updating connection' });
  }
});

module.exports = router;
