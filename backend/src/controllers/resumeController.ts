import { Request, Response, NextFunction } from 'express';
import { ResumeService } from '../services/resumeService';

const resumeService = new ResumeService();

export const uploadResumeHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Resume file is required' });
    }

    const resume = await resumeService.uploadResume(user.id, req.file.originalname, req.file.path);
    res.status(201).json({ success: true, resume });
  } catch (error) {
    next(error);
  }
};

export const listResumesHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const resumes = await resumeService.listUserResumes(user.id);
    res.json({ success: true, resumes });
  } catch (error) {
    next(error);
  }
};
