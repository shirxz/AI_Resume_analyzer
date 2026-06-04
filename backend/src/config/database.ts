import dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { JobDescription } from '../models/JobDescription';
import { Resume } from '../models/Resume';
import { ResumeAnalysis } from '../models/ResumeAnalysis';
import { User } from '../models/User';

dotenv.config();

const databaseType = process.env.DB_TYPE || 'postgres';
const isSqlite = databaseType.toLowerCase() === 'sqlite';
const dataSourceOptions = {
  type: isSqlite ? 'sqlite' : 'postgres',
  synchronize: true,
  logging: false,
  entities: [User, Resume, JobDescription, ResumeAnalysis],
  ...(isSqlite
    ? { database: process.env.DATABASE_PATH || './db.sqlite' }
    : { url: process.env.DATABASE_URL }),
};

export const AppDataSource = new DataSource(dataSourceOptions as any);
