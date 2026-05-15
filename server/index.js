require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB, sequelize } = require('./config/db');
require('./models'); // Load associations

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/batches', require('./routes/batches'));
app.use('/api/exams', require('./routes/exams'));
app.use('/api/results', require('./routes/results'));
app.use('/api/toppers', require('./routes/toppers'));
app.use('/api/blogs', require('./routes/blogs'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/superadmin', require('./routes/superadmin'));
app.use('/api/bugs', require('./routes/bugs'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: "D's Education Server Running" }));

// Connect DB & Start Server
connectDB().then(async () => {
  // Sync database
  await sequelize.sync();
  console.log('Database synced');
  
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`D's Education Server running on port ${PORT}`));
}).catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
