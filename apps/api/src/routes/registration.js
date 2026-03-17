const express = require('express');
const prisma = require('db');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, attendeeClass } = req.body;

    // Check capacity before reserving seat
    const currentCount = await prisma.attendee.count({
      where: { class: attendeeClass }
    });
    
    // Very simple capacity check logic for prototype requirements
    const MAX_CUSTOMER = 3000;
    const MAX_PARTNER = 1500;
    
    let status = 'CONFIRMED';
    
    if (attendeeClass === 'CUSTOMER' && currentCount >= MAX_CUSTOMER) {
      status = 'WAITLIST';
    }
    if (attendeeClass === 'PARTNER' && currentCount >= MAX_PARTNER) {
      status = 'WAITLIST';
    }

    const attendee = await prisma.attendee.create({
      data: {
        name,
        email,
        class: attendeeClass,
        status,
        entitlements: JSON.stringify(['GENERAL_ADMISSION'])
      }
    });

    require('redis-bus').publish('events', JSON.stringify({
      type: 'ATTENDEE_REGISTERED',
      payload: attendee
    }));

    res.status(201).json(attendee);
  } catch (err) {
    if (err.code === 'P2002') return res.status(409).json({ error: 'Email already registered' });
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:email', async (req, res) => {
  const attendee = await prisma.attendee.findUnique({ where: { email: req.params.email } });
  if (!attendee) return res.status(404).json({ error: 'Not found' });
  res.json(attendee);
});

module.exports = router;
