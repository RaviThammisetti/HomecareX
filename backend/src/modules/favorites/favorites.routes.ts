import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import {
  listFavorites,
  toggleFavorite,
  addFavorite,
  removeFavorite,
  getFavoritesCount,
} from './favorites.controller';

export const favoritesRoutes = Router();

// All favorites routes require authentication
favoritesRoutes.use(authMiddleware);

favoritesRoutes.get('/', listFavorites);
favoritesRoutes.get('/count', getFavoritesCount);
favoritesRoutes.post('/toggle', toggleFavorite);
favoritesRoutes.post('/:serviceId', addFavorite);
favoritesRoutes.delete('/:serviceId', removeFavorite);

export default favoritesRoutes;
