const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load server/.env first, falling back to root .env if present
const serverEnvPath = path.resolve(__dirname, '../../.env');
const rootEnvPath = path.resolve(__dirname, '../../../.env');

if (fs.existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else {
  dotenv.config();
}

module.exports = {
  PORT: process.env.PORT || 3000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/transit-pass',
  API_URL: process.env.API_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'road-pass-dev-secret-change-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '12h',
  SEED_ADMIN_USERNAME: process.env.SEED_ADMIN_USERNAME || process.env.ADMIN_ID || 'admin',
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || '12345',
  SEED_USER_USERNAME: process.env.SEED_USER_USERNAME || 'user',
  SEED_USER_PASSWORD: process.env.SEED_USER_PASSWORD || '12345',
};
