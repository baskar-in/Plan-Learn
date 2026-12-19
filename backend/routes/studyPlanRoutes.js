import express from 'express';
const router = express.Router();
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { rateLimit } from '../middleware/rateLimitMiddleware.js';
import { generateStudyPlan } from '../controllers/aiController.js';
import { addStudyPlan, deleteStudyPlan, getStudyPlanInfo, getStudyPlanList, overLappingStudyPlan, updateStudyPlanActivity } from '../controllers/studyPlanController.js';

// Guests can generate a plan (they sign in to save it), so this route comes before protect.
router.post('/generate', optionalAuth, rateLimit('generate'), generateStudyPlan);

router.use(protect);

router.post('/overlapping', overLappingStudyPlan);
router.post('/add', addStudyPlan);
router.get('/list/:id', getStudyPlanList);
router.route('/:id')
    .get(getStudyPlanInfo)
    .put(updateStudyPlanActivity)
    .delete(deleteStudyPlan);

export default router;