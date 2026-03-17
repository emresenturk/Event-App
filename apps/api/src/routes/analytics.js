const express = require('express');
const prisma = require('db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    let dashboard = await prisma.analyticsDashboard.findUnique({
      where: { id: 'singleton' }
    });

    // Seed mock data if not initialized yet
    if (!dashboard) {
      dashboard = await prisma.analyticsDashboard.create({
        data: {
          id: 'singleton',
          totalRevenue: 0,
          totalRegistrations: 0,
          totalCheckIns: 0,
          classMix: "{}",
          geoMix: "{}",
          industryMix: "{}",
          accountTierMix: "{}"
        }
      });
    }

    // Parse JSON string fields back to objects for the API response
    res.json({
      ...dashboard,
      classMix: JSON.parse(dashboard.classMix),
      geoMix: JSON.parse(dashboard.geoMix),
      industryMix: JSON.parse(dashboard.industryMix),
      accountTierMix: JSON.parse(dashboard.accountTierMix)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
