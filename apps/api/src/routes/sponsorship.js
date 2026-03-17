const express = require('express');
const prisma = require('db');

const router = express.Router();

// Mock sponsorship purchase
router.post('/packages', async (req, res) => {
  try {
    const { company, type, billingContact } = req.body;
    
    const TYPE_TO_PASSES = {
      'BRONZE': { passes: 3, price: 2500000 },
      'SILVER': { passes: 5, price: 5000000 },
      'GOLD': { passes: 10, price: 12500000 }
    };
    
    const config = TYPE_TO_PASSES[type];
    if (!config) return res.status(400).json({ error: 'Invalid package type' });

    const pkg = await prisma.sponsorPackage.create({
      data: {
        company,
        type,
        billingContact,
        price: config.price,
        includedPasses: config.passes,
        remainingPasses: config.passes
      }
    });

    require('redis-bus').publish('events', JSON.stringify({
      type: 'SPONSOR_PURCHASED',
      payload: pkg
    }));

    res.status(201).json(pkg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/packages/:id/allocate', async (req, res) => {
  try {
    const { attendeeEmail, name } = req.body;
    
    // Simulate concurrent allocate transaction
    const pkg = await prisma.sponsorPackage.findUnique({ where: { id: req.params.id } });
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    if (pkg.remainingPasses <= 0) return res.status(400).json({ error: 'No passes remaining' });

    const attendee = await prisma.$transaction(async (tx) => {
      // Create attendee as partner linked to sponsor package
      const newAttendee = await tx.attendee.create({
        data: {
          email: attendeeEmail,
          name,
          class: 'PARTNER',
          source: 'sponsor',
          status: 'CONFIRMED',
          sponsorPackageId: pkg.id,
          entitlements: JSON.stringify(['GENERAL_ADMISSION', `${pkg.type}_SPONSOR_LOUNGE`])
        }
      });
      
      await tx.sponsorPackage.update({
        where: { id: pkg.id },
        data: { remainingPasses: { decrement: 1 } }
      });
      
      return newAttendee;
    });

    require('redis-bus').publish('events', JSON.stringify({
      type: 'ATTENDEE_REGISTERED',
      payload: attendee
    }));

    res.status(201).json(attendee);
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/packages/:id', async (req, res) => {
  const pkg = await prisma.sponsorPackage.findUnique({ where: { id: req.params.id }, include: { attendees: true } });
  if (!pkg) return res.status(404).json({ error: 'Not found' });
  res.json(pkg);
});

module.exports = router;
