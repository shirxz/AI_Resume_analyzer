import { Router } from 'express';
import { body } from 'express-validator';
import { jwtAuth } from '../middlewares/auth';
import {
  createJobHandler,
  listJobsHandler,
  getJobHandler,
  updateJobHandler,
  deleteJobHandler,
} from '../controllers/jobController';
import { validateRequest } from '../middlewares/validateRequest';

export const jobRouter = Router();

jobRouter.use(jwtAuth);
jobRouter.post(
  '/',
  [
    body('roleTitle').notEmpty().withMessage('Role title is required'),
    body('experienceLevel').notEmpty().withMessage('Experience level is required'),
    body('employmentType').notEmpty().withMessage('Employment type is required'),
    body('location').notEmpty().withMessage('Location is required'),
    body('skillsRequired').isArray({ min: 1 }).withMessage('Skills are required'),
    body('jobDescription').notEmpty().withMessage('Job description is required'),
  ],
  validateRequest,
  createJobHandler,
);
jobRouter.get('/', listJobsHandler);
jobRouter.get('/:id', getJobHandler);
jobRouter.put(
  '/:id',
  [
    body('roleTitle').optional().notEmpty(),
    body('experienceLevel').optional().notEmpty(),
    body('employmentType').optional().notEmpty(),
    body('location').optional().notEmpty(),
    body('skillsRequired').optional().isArray(),
    body('jobDescription').optional().notEmpty(),
  ],
  validateRequest,
  updateJobHandler,
);
jobRouter.delete('/:id', deleteJobHandler);
