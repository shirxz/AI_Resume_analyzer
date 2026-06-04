import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { authRouter } from './routes/auth';
import { resumeRouter } from './routes/resume';
import { jobRouter } from './routes/job';
import { analysisRouter } from './routes/analysis';
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use('/api/auth', authRouter);
app.use('/api/resumes', resumeRouter);
app.use('/api/jobs', jobRouter);
app.use('/api/analysis', analysisRouter);

app.get('/api', (req, res) => {
  res.json({
    message: 'AI Resume Backend API',
    version: '1.0.0',
    endpoints: ['/api/auth', '/api/resumes', '/api/jobs', '/api/analysis'],
  });
});

app.get('/', (req, res) => {
  res.json({ message: 'AI Resume Backend API', version: '1.0.0' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

app.use(errorHandler);

export default app;
