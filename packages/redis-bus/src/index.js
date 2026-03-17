const Redis = require('ioredis');

// Connect to the local Redis Docker container
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
});

module.exports = redis;
