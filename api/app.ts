import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import memberRoutes from './src/routes/memberRoutes.js';
import courseRoutes from './src/routes/courseRoutes.js';
import checkinRoutes from './src/routes/checkinRoutes.js';
import walletRoutes from './src/routes/walletRoutes.js';
import statsRoutes from './src/routes/statsRoutes.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app: express.Application = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/members', memberRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/stats', statsRoutes);

app.use('/api/health', (req: Request, res: Response, next: NextFunction): void => {
  res.status(200).json({
    success: true,
    message: 'ok',
  });
});

app.use(errorHandler);
app.use(notFoundHandler);

export default app;
