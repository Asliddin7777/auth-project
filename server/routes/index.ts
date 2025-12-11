import { register, login, getMe } from '../controllers/auth.controller';
import { getUsers } from '../controllers/user.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { loginRateLimit } from '../middleware/rateLimit.middleware';
import { UserRole } from '../../types';

// Simple route registry map
// In a real app this would be Express Router
export const routes: any = {
  'POST /api/auth/register': [register],
  'POST /api/auth/login': [loginRateLimit, login],
  'GET /api/auth/me': [protect, getMe],
  'GET /api/users': [protect, authorize(UserRole.ADMIN), getUsers],
  'GET /api/test': [(req: any, res: any) => res.status(200).json({ success: true, message: "API works" })]
};
