import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import multer from 'multer';
import { jwtAuth } from '../middlewares/auth';
import { uploadResumeHandler, listResumesHandler } from '../controllers/resumeController';

const uploadDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });

export const resumeRouter = Router();

resumeRouter.use(jwtAuth);
resumeRouter.post('/upload', upload.single('resume'), uploadResumeHandler);
resumeRouter.get('/', listResumesHandler);
