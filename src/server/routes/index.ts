import { Router } from 'express';

/**
 * Main routes file
 * Imports and registers all route handlers
 */
export function createRouter(): Router {
  const router = Router();

  // Health check
  router.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // TODO: Register other routes as they are created
  // import { projectRoutes } from './projects';
  // import { screeningRoutes } from './screening';
  // router.use('/api', projectRoutes);
  // router.use('/api', screeningRoutes);

  return router;
}
