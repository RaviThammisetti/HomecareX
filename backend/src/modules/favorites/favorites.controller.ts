import type { Request, Response } from 'express';
import { getAuthUser } from '../../middleware/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { favoritesService } from './favorites.service';

export const listFavorites = asyncHandler(async (req: Request, res: Response) => {
  const { id } = getAuthUser(req);
  const data = await favoritesService.listFavorites(id);
  res.set('Cache-Control', 'private, no-store');
  sendSuccess(res, data);
});

export const toggleFavorite = asyncHandler(async (req: Request, res: Response) => {
  const { id } = getAuthUser(req);
  const serviceIdentifier = (req.params.serviceId || req.body?.serviceId || req.body?.slug) as string;
  const result = await favoritesService.toggleFavorite(id, serviceIdentifier);
  sendSuccess(res, result);
});

export const addFavorite = asyncHandler(async (req: Request, res: Response) => {
  const { id } = getAuthUser(req);
  const serviceIdentifier = (req.params.serviceId || req.body?.serviceId || req.body?.slug) as string;
  const result = await favoritesService.addFavorite(id, serviceIdentifier);
  sendSuccess(res, result);
});

export const removeFavorite = asyncHandler(async (req: Request, res: Response) => {
  const { id } = getAuthUser(req);
  const serviceIdentifier = (req.params.serviceId || req.body?.serviceId || req.body?.slug) as string;
  const result = await favoritesService.removeFavorite(id, serviceIdentifier);
  sendSuccess(res, result);
});

export const getFavoritesCount = asyncHandler(async (req: Request, res: Response) => {
  const { id } = getAuthUser(req);
  const count = await favoritesService.getFavoritesCount(id);
  res.set('Cache-Control', 'private, no-store');
  sendSuccess(res, { count });
});
