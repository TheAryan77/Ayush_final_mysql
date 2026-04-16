const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Make pool accessible to routes
app.use((req, res, next) => {
  req.pool = pool;
  next();
});

// Import routes
const authRoutes = require('./routes/auth');
const marksRoutes = require('./routes/marks');
const teacherRoutes = require('./routes/teacher');
const studentsRoutes = require('./routes/students');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/students', studentsRoutes);

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log('Database connected successfully');
});
