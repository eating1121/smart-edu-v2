import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/courses/:courseId/documents', async (req, res) => {
  const docs = await prisma.document.findMany({ where: { courseId: Number(req.params.courseId) } });
  res.json({ code: 200, data: docs });
});

router.post('/courses/:courseId/documents', authMiddleware, async (req, res) => {
  const doc = await prisma.document.create({
    data: { courseId: Number(req.params.courseId), fileName: req.body.fileName || 'uploaded.pdf', fileUrl: '/uploads/placeholder.pdf', uploadBy: req.user.id }
  });
  res.json({ code: 200, data: { taskId: `task-kb-${doc.id}` } });
});

router.post('/courses/:courseId/build', async (req, res) => {
  await prisma.knowledgeBaseItem.create({
    data: { courseId: Number(req.params.courseId), title: '知识库构建', content: '构建完成', status: 'COMPLETED', chunkCount: 1 }
  });
  res.json({ code: 200, data: { taskId: `build-${Date.now()}` } });
});

router.get('/courses/:courseId/status', async (req, res) => {
  const count = await prisma.knowledgeBaseItem.count({ where: { courseId: Number(req.params.courseId), status: 'COMPLETED' } });
  res.json({ code: 200, data: { status: count > 0 ? 'COMPLETED' : 'EMPTY', chunkCount: count } });
});

export default router;
