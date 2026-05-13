import { createRoute } from '@tanstack/react-router';
import { adminRoute } from '@routes/admin.routes';
import NewsManagement from '../pages/NewsManagement';

const newsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/news-management',
  component: NewsManagement,
});

export const newsTree = newsRoute;
