import express from 'express';
import { getUserStats } from '../controllers/userController';
import { protect } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(protect);

// Routes
router.get('/stats', getUserStats);

export default router;
