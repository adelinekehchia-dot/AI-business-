import { Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const createVideo = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.body;
    const video = await prisma.video.create({
      data: { projectId },
    });
    res.status(201).json(video);
  } catch (error: any) {
    res.status(400).json({ error: 'Failed to create video' });
  }
};

export const getVideos = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.query;
    const videos = await prisma.video.findMany({
      where: projectId ? { projectId: String(projectId) } : {},
    });
    res.json(videos);
  } catch (error: any) {
    res.status(400).json({ error: 'Failed to fetch videos' });
  }
};
