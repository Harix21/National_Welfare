const express = require('express');
const cors = require('cors');
require('dotenv').config();

const dashboardRoutes = require('./routes/dashboardRoutes');
const schemeRoutes = require('./routes/schemeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const filterRoutes = require('./routes/filterRoutes');
const reportRoutes = require('./routes/reportRoutes');

const pool = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin/scheme', schemeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/filters', filterRoutes);
app.use('/api/reports', reportRoutes);

const PORT = process.env.PORT || 5000;

// test database connection before starting the server
pool.getConnection()
  .then(conn => {
    conn.release();
    console.log('✔️  Connected to MySQL database');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌  Unable to connect to database. Please check .env settings and ensure MySQL is running.');
    console.error(err);
    process.exit(1);
  });
