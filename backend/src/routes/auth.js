import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../db.js';
import { generateToken, blacklistToken, authMiddleware } from '../middleware/auth.js';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  const { username, password, name, role } = req.body;
  if (!username || !password) return res.status(400).json({ code: 400, message: '用户名和密码不能为空' });
  if (password.length < 6) return res.status(400).json({ code: 400, message: '密码至少6位' });
  if (role === 'ADMIN') return res.status(403).json({ code: 403, message: '禁止公开注册管理员账号' });

  const exists = await prisma.user.findUnique({ where: { username } });
  if (exists) return res.status(409).json({ code: 409, message: '用户名已存在' });

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, password: hashed, name: name || username, role: role || 'STUDENT' }
  });
  res.status(201).json({ code: 201, message: 'created', data: user.id });
});

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return res.status(401).json({ code: 401, message: '用户名或密码错误' });
  if (user.status === 0) return res.status(403).json({ code: 403, message: '账号已被禁用' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ code: 401, message: '用户名或密码错误' });

  const token = generateToken(user);
  res.json({ code: 200, message: 'success', data: { token, userId: user.id, role: user.role, username: user.username, name: user.name, expiresIn: 7200 } });
});

// POST /api/v1/auth/refresh
router.post('/refresh', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ code: 404, message: '用户不存在' });
  const token = generateToken(user);
  res.json({ code: 200, message: 'success', data: { token, expiresIn: 7200 } });
});

// POST /api/v1/auth/logout
router.post('/logout', authMiddleware, async (req, res) => {
  blacklistToken(req.token);
  res.json({ code: 200, message: 'success' });
});

export default router;
// hot-reload test Fri May 29 02:29:41 CST 2026
