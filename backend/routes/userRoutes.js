import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  uploadResume,
  saveJob,
  unsaveJob,
  getSavedJobs,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Candidate resume upload endpoint (PDF/Doc files only)
router.post('/resume', protect, authorize('seeker'), upload.single('file'), uploadResume);

// Saved jobs endpoints (seeker only)
router.post('/saved-jobs', protect, authorize('seeker'), saveJob);
router.delete('/saved-jobs/:jobId', protect, authorize('seeker'), unsaveJob);
router.get('/saved-jobs', protect, authorize('seeker'), getSavedJobs);

export default router;
