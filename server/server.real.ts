import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { register, login, getMe } from './controllers/auth.controller.node';
import { getUsers } from './controllers/user.controller.node';
import { protect, authorize } from './middleware/auth.middleware';
import { loginRateLimit } from './middleware/rateLimit.middleware';
import { UserRole } from '../types';

// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/secure_auth');
    console.log('MongoDB Connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    (process as any).exit(1);
  }
};

// Routes
const router = express.Router();

// Auth Routes
router.post('/auth/register', register);
router.post('/auth/login', loginRateLimit, login);
router.get('/auth/me', protect, getMe);

// User Routes
router.get('/users', protect, authorize(UserRole.ADMIN), getUsers);

// Test Route
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'API works' });
});

// Mount Routes
app.use('/api', router);

// Start Server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});