const express = require('express');
const cors = require('cors');

const registrationRouter = require('./routes/registration');
const sponsorshipRouter = require('./routes/sponsorship');
const checkinRouter = require('./routes/checkin');
const analyticsRouter = require('./routes/analytics');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/registrations', registrationRouter);
app.use('/api/sponsorships', sponsorshipRouter);
app.use('/api/checkin', checkinRouter);
app.use('/api/dashboard', analyticsRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT}`);
});
