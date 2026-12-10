import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { changeUserRole, listAdminRequests, listAdminUsers, reassignRequest } from '../services/admin.service.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(Role.ADMIN));

adminRouter.get('/users', async (_req, res, next) => {
  try {
    res.status(200).json({ data: { users: await listAdminUsers() } });
  } catch (error) { next(error); }
});

adminRouter.get('/requests', async (_req, res, next) => {
  try {
    res.status(200).json({ data: { requests: await listAdminRequests() } });
  } catch (error) { next(error); }
});

adminRouter.patch('/users/:id/role', async (req, res, next) => {
  try {
    res.status(200).json({ data: { user: await changeUserRole(req.params.id, req.user!.id, req.body) } });
  } catch (error) { next(error); }
});

adminRouter.patch('/requests/:id/assignment', async (req, res, next) => {
  try {
    res.status(200).json({ data: await reassignRequest(req.params.id, req.user!.id, req.body) });
  } catch (error) { next(error); }
});
