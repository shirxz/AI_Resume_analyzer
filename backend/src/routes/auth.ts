import { Router } from 'express';
import { body } from 'express-validator';
import { signUpHandler, signInHandler } from '../controllers/authController';
import { validateRequest } from '../middlewares/validateRequest';

export const authRouter = Router();

authRouter.post(
  '/register',
  [body('email').isEmail(), body('password').isLength({ min: 8 }), body('name').notEmpty()],
  validateRequest,
  signUpHandler,
);

authRouter.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty()],
  validateRequest,
  signInHandler,
);
