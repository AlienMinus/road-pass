const { PORT } = require('./src/config/env');
const { connectDB } = require('./src/config/db');
const { seedDefaultUsers } = require('./src/scripts/seedUsers');
const app = require('./src/app');

connectDB()
  .then(() => seedDefaultUsers())
  .catch(() => {
    // Keep process alive if initial connection fails; mongoose logs the error
  });

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
