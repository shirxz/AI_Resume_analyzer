import { Router } from 'express';
import { body } from 'express-validator';
import { jwtAuth } from '../middlewares/auth';
import { analyzeResumeHandler, getHistoryHandler } from '../controllers/analysisController';
import { validateRequest } from '../middlewares/validateRequest';

export const analysisRouter = Router();

analysisRouter.use(jwtAuth);
analysisRouter.post(
  '/run',
  [body('resumeId').notEmpty(), body('jobDescriptionId').notEmpty()],
  validateRequest,
  analyzeResumeHandler,
);
analysisRouter.get('/history', getHistoryHandler);
