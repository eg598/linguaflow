import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import * as progressService from '../services/progress.service';

export async function getProgress(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await progressService.getProgress(req.user!.userId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
