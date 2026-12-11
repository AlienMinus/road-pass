const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// API Routes
app.use('/api', apiRoutes);

// Serve static client files when present
const clientDir = path.resolve(__dirname, '../../client');
if (fs.existsSync(clientDir)) {
  app.use(express.static(clientDir));
} else {
  app.get('/', (req, res) => {
    res.redirect('/api');
  });
}

// Error Handling Middleware
app.use(errorHandler);

module.exports = app;
