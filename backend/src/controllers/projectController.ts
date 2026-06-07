import { Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const { title, topic, style, voice, script } = req.body;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const project = await prisma.project.create({
      data: { 
        title: title || topic || 'Untitled Project',
        topic,
        style,
        voice,
        script,
        userId 
      },
    });
    res.status(201).json(project);
  } catch (error: any) {
    res.status(400).json({ error: 'Failed to create project' });
  }
};

export const getProjects = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const projects = await prisma.project.findMany({
      where: { userId },
      include: { videos: true },
    });
    res.json(projects);
  } catch (error: any) {
    res.status(400).json({ error: 'Failed to fetch projects' });
  }
};

export const getProject = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const project = await prisma.project.findFirst({
      where: { id, userId },
      include: { videos: true },
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (error: any) {
    res.status(400).json({ error: 'Failed to fetch project' });
  }
};
