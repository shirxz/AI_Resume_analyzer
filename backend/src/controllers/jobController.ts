import { Request, Response, NextFunction } from 'express';
import { JobService } from '../services/jobService';

const jobService = new JobService();

export const createJobHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const job = await jobService.createJob(user.id, req.body);
    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

export const listJobsHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const list = await jobService.listUserJobs(user.id, {
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      search: req.query.search as string,
      experienceLevel: req.query.experienceLevel as string,
      employmentType: req.query.employmentType as string,
      location: req.query.location as string,
      companyName: req.query.companyName as string,
      skills: req.query.skills as string,
    });

    res.json({ success: true, ...list });
  } catch (error) {
    next(error);
  }
};

export const getJobHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const job = await jobService.getJobById(user.id, req.params.id);
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

export const updateJobHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const job = await jobService.updateJob(user.id, req.params.id, req.body);
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

export const deleteJobHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    await jobService.deleteJob(user.id, req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
