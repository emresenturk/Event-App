const mockRedis = require('redis-bus');
const prisma = require('db');

mockRedis.subscribe('events', (err, count) => {
  if (err) {
    console.error('Failed to subscribe: %s', err.message);
  } else {
    console.log(`Subscribed successfully! This client is currently subscribed to ${count} channels.`);
  }
});

mockRedis.on('message', async (channel, message) => {
  try {
    const event = JSON.parse(message);
    console.log(`[Stream Worker] Processing event: ${event.type}`);

    let dashboard = await prisma.analyticsDashboard.findUnique({
      where: { id: 'singleton' }
    });

    if (!dashboard) return; // Wait for initialization from API

    // Simulate Streaming OLAP Updates
    if (event.type === 'ATTENDEE_REGISTERED') {
      const cls = event.payload.class;
      let classMix = JSON.parse(dashboard.classMix);
      classMix[cls] = (classMix[cls] || 0) + 1;
      
      // Mock Geo Enrichment
      const geo = Math.random() > 0.5 ? 'USA' : 'UK';
      let geoMix = JSON.parse(dashboard.geoMix);
      geoMix[geo] = (geoMix[geo] || 0) + 1;
      
      await prisma.analyticsDashboard.update({
        where: { id: 'singleton' },
        data: {
          totalRegistrations: { increment: 1 },
          classMix: JSON.stringify(classMix),
          geoMix: JSON.stringify(geoMix)
        }
      });
    }

    if (event.type === 'SPONSOR_PURCHASED') {
      await prisma.analyticsDashboard.update({
        where: { id: 'singleton' },
        data: {
          totalRevenue: { increment: event.payload.price }
        }
      });
    }
    
    if (event.type === 'ATTENDEE_CHECKED_IN') {
      await prisma.analyticsDashboard.update({
        where: { id: 'singleton' },
        data: {
          totalCheckIns: { increment: 1 }
        }
      });
    }

  } catch (err) {
    console.error('[Stream Worker] Error processing event', err);
  }
});

console.log('Stream Worker started');
