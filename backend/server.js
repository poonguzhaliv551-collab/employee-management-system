const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const { protect } = require('./middleware/authMiddleware');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/departments', protect, departmentRoutes);
app.use('/api/employees', protect, employeeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'EMS Backend Server is running smoothly.' });
});

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({ message: 'API Route Not Found' });
});

// Start Server
const PORT = process.env.PORT || 5008;
app.listen(PORT, () => {
  console.log(`Server running in mode on port ${PORT}`);
});
