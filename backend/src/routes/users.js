import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/users — list all users (used by admin frontend)
router.get('/', async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { id: 'asc' },
    select: { id: true, username: true, role: true, name: true, email: true, status: true, createdAt: true }
  });
  res.json({ code: 200, message: 'success', data: { content: users } });
});

// GET /api/v1/users/:id
router.get('/:id', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: Number(req.params.id) } });
  if (!user) return res.status(404).json({ code: 404, message: '用户不存在' });
  res.json({ code: 200, message: 'success', data: user });
});

// POST /api/v1/users — create user (used by admin frontend)
router.post('/', async (req, res) => {
  const { username, password, name, role, email } = req.body;
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) return res.status(400).json({ code: 400, message: '用户名已存在' });
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, password: hashed, name: name || username, role: role || 'STUDENT', email },
    select: { id: true, username: true, role: true, name: true, email: true, status: true, createdAt: true }
  });
  res.status(201).json({ code: 201, data: user });
});

// PUT /api/v1/users/:id — update user
router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { name, email, role, password, status } = req.body;
  const data = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (role !== undefined) data.role = role;
  if (status !== undefined) data.status = status;
  if (password) data.password = await bcrypt.hash(password, 10);
  const user = await prisma.user.update({ where: { id }, data });
  res.json({ code: 200, data: user });
});

// DELETE /api/v1/users/:id — delete user
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ code: 404, message: '用户不存在' });
  await prisma.user.delete({ where: { id } });
  res.json({ code: 200, message: 'success' });
});

export default router;
