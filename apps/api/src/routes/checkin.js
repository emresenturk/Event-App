const express = require('express');
const prisma = require('db');

const router = express.Router();

router.post('/scan', async (req, res) => {
  try {
    const { attendeeId, scannerId, venueGate } = req.body;
    
    const attendee = await prisma.attendee.findUnique({ where: { id: attendeeId } });
    if (!attendee) return res.status(404).json({ error: 'Invalid QR Code' });
    if (attendee.status !== 'CONFIRMED') return res.status(403).json({ error: 'Attendee not confirmed' });

    // Idempotency: check if already checked in
    const existing = await prisma.checkInEvent.findFirst({
      where: { attendeeId }
    });

    if (existing) {
      return res.status(200).json({ 
        message: 'Already checked in', 
        attendee,
        event: existing 
      });
    }

    const event = await prisma.checkInEvent.create({
      data: {
        attendeeId,
        scannerId,
        venueGate,
        result: 'SUCCESS'
      }
    });

    require('redis-bus').publish('events', JSON.stringify({
      type: 'ATTENDEE_CHECKED_IN',
      payload: event
    }));

    res.status(200).json({
      message: 'Check-in successful',
      attendee,
      event
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
