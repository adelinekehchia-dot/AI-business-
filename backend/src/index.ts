import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import videoRoutes from './routes/videos';
import subscriptionRoutes from './routes/subscriptions';
import webhookRoutes from './routes/webhooks';
import { trackUsage } from './middleware/usageMiddleware';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Webhooks need raw body for signature verification usually
app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'VidForge API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', trackUsage, projectRoutes);
app.use('/api/videos', trackUsage, videoRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${port}`);
});
