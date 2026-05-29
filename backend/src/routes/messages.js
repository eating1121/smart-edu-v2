import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  const messages = await prisma.message.findMany({
    where: { OR: [{ receiverId: req.user.id }, { senderId: req.user.id }] },
    orderBy: { createdAt: 'desc' }, take: 100
  });
  res.json({ code: 200, data: messages });
});

router.get('/conversation/:userId', async (req, res) => {
  const uid = Number(req.params.userId);
  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: req.user.id, receiverId: uid }, { senderId: uid, receiverId: req.user.id }] },
    orderBy: { createdAt: 'asc' }
  });
  res.json({ code: 200, data: messages });
});

router.post('/send', async (req, res) => {
  const { receiverId, content, courseId } = req.body;
  const msg = await prisma.message.create({ data: { senderId: req.user.id, receiverId, content, courseId } });
  res.json({ code: 200, data: msg });
});

router.get('/unread-count', async (req, res) => {
  const count = await prisma.message.count({ where: { receiverId: req.user.id, isRead: 0 } });
  res.json({ code: 200, data: count });
});

router.post('/:id/read', async (req, res) => {
  await prisma.message.update({ where: { id: Number(req.params.id) }, data: { isRead: 1 } });
  res.json({ code: 200, message: 'success' });
});

export default router;
