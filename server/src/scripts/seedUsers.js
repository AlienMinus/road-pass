const User = require('../models/User');
const {
  SEED_ADMIN_USERNAME,
  SEED_ADMIN_PASSWORD,
  SEED_USER_USERNAME,
  SEED_USER_PASSWORD,
} = require('../config/env');
const { connectDB } = require('../config/db');

/**
 * Idempotently ensure initial admin and standard user accounts exist by username.
 */
async function seedDefaultUsers() {
  const adminUsername = String(SEED_ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const userUsername = String(SEED_USER_USERNAME || 'user').trim().toLowerCase();

  const defaults = [
    {
      username: adminUsername,
      fullName: 'System Administrator',
      password: String(SEED_ADMIN_PASSWORD || '12345'),
      role: 'admin',
    },
    {
      username: userUsername,
      fullName: 'Standard Operator',
      password: String(SEED_USER_PASSWORD || '12345'),
      role: 'user',
    },
  ];

  for (const account of defaults) {
    const existing = await User.findOne({ username: account.username });
    if (!existing) {
      const passwordHash = await User.hashPassword(account.password);
      await User.create({
        username: account.username,
        fullName: account.fullName,
        passwordHash,
        role: account.role,
        isActive: true,
      });
      console.log(`Seeded default "${account.role}" account: "${account.username}"`);
    }
  }
}

if (require.main === module) {
  connectDB()
    .then(() => seedDefaultUsers())
    .then(() => {
      console.log('User seeding check complete');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDefaultUsers };
