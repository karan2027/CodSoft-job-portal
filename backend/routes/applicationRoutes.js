import express from 'express';
import {
  applyToJob,
  updateApplicationStatus,
  getEmployerApplications,
  getCandidateApplications,
  getApplicationById,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('seeker'), applyToJob);
router.get('/employer/my-applicants', protect, authorize('employer'), getEmployerApplications);
router.get('/seeker/my-applications', protect, authorize('seeker'), getCandidateApplications);
router.get('/:id', protect, getApplicationById);
router.put('/:id/status', protect, authorize('employer', 'admin'), updateApplicationStatus);

export default router;
