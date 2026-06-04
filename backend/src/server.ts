import path from 'path';
import dotenv from 'dotenv';
import app from './app';
import { AppDataSource } from './config/database';

const rootEnvPath = path.resolve(process.cwd(), '../.env');
dotenv.config({ path: rootEnvPath });
dotenv.config();

type ServerConfig = {
  port: number;
};

const config: ServerConfig = {
  port: Number(process.env.PORT || 4000),
};

AppDataSource.initialize()
  .then(() => {
    console.log('Database connection established');
    app.listen(config.port, () => {
      console.log(`Backend API listening on port ${config.port}`);
    });
  })
  .catch((error) => {
    console.error('Database initialization failed', error);
    process.exit(1);
  });
