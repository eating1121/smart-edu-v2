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
  const id = Number(req.params.id);
  if (req.user.role !== 'ADMIN' && req.user.id !== id) {
    return res.status(403).json({ code: 403, message: '无权查看该用户信息' });
  }
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, username: true, role: true, name: true, email: true, status: true, createdAt: true, updatedAt: true },
  });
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
  if (req.user.role !== 'ADMIN' && req.user.id !== id) {
    return res.status(403).json({ code: 403, message: '无权修改该用户信息' });
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ code: 404, message: '用户不存在' });

  const { name, email, role, password, status, currentPassword } = req.body;
  const data = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (req.user.role === 'ADMIN' && role !== undefined) data.role = role;
  if (req.user.role === 'ADMIN' && status !== undefined) data.status = status;
  if (req.user.role !== 'ADMIN' && status === 0 && req.user.id === id) {
    data.status = 0;
  }
  if (password) {
    if (!currentPassword) {
      return res.status(400).json({ code: 400, message: '修改密码需提供当前密码' });
    }
    const valid = await bcrypt.compare(currentPassword, existing.password);
    if (!valid) return res.status(400).json({ code: 400, message: '当前密码不正确' });
    data.password = await bcrypt.hash(password, 10);
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, username: true, role: true, name: true, email: true, status: true, createdAt: true, updatedAt: true },
  });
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
