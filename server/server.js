const { PORT } = require('./src/config/env');
const { connectDB } = require('./src/config/db');
const { seedDefaultUsers } = require('./src/scripts/seedUsers');
const TransitPass = require('./src/models/TransitPass');
const app = require('./src/app');

connectDB()
  .then(async () => {
    await TransitPass.createIndexes();
    await seedDefaultUsers();
  })
  .catch((error) => {
    console.error('Server initialization error:', error);
  });

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
