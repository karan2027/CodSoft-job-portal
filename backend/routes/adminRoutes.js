import express from 'express';
import {
  getPlatformStats,
  getUsers,
  toggleUserStatus,
  verifyCompany,
  addCategory,
  addSkill,
  getReports,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Apply administrative protections globally to these routes
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getUsers);
router.put('/users/:id/status', toggleUserStatus);
router.put('/companies/:id/verify', verifyCompany);
router.post('/categories', addCategory);
router.post('/skills', addSkill);
router.get('/reports', getReports);

export default router;
