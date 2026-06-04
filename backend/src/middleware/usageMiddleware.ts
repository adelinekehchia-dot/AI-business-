import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import prisma from '../utils/prisma';

export const trackUsage = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return next();

  const month = new Date().toISOString().slice(0, 7); // YYYY-MM

  try {
    await prisma.usage.upsert({
      where: { userId_month: { userId, month } },
      update: { videoCount: { increment: 0 } }, // Just ensuring record exists if needed, or increment elsewhere
      create: { userId, month, videoCount: 0 },
    });
    next();
  } catch (error) {
    console.error('Usage tracking error:', error);
    next();
  }
};
