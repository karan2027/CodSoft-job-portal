import express from 'express';
import {
  registerCompany,
  updateCompany,
  getCompanies,
  getCompanyById,
  getMyCompanies,
} from '../controllers/companyController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getCompanies);
router.get('/employer/my-companies', protect, authorize('employer'), getMyCompanies);
router.get('/:id', getCompanyById);

router.post('/', protect, authorize('employer'), upload.single('logo'), registerCompany);
router.put('/:id', protect, authorize('employer', 'admin'), upload.single('logo'), updateCompany);

export default router;
