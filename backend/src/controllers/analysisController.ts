import { Request, Response, NextFunction } from 'express';
import { AnalysisService } from '../services/analysisService';

const analysisService = new AnalysisService();

export const analyzeResumeHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { resumeId, jobDescriptionId } = req.body;
    const analysis = await analysisService.createAnalysis(user.id, resumeId, jobDescriptionId);
    res.status(200).json({ success: true, analysis });
  } catch (error) {
    next(error);
  }
};

export const getHistoryHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const history = await analysisService.getHistory(user.id);
    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};
