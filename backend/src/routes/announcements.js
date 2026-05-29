import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/v1/announcements
router.get('/', async (req, res) => {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({ code: 200, message: 'success', data: announcements });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/announcements/course/:courseId
router.get('/course/:courseId', async (req, res) => {
  try {
    const announcements = await prisma.announcement.findMany({
      where: { courseId: Number(req.params.courseId) },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ code: 200, message: 'success', data: announcements });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/v1/announcements
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { courseId, title, content, scope } = req.body;

    if (!title || !content) {
      return res.status(400).json({ code: 400, message: '标题和内容不能为空' });
    }

    const ann = await prisma.announcement.create({
      data: {
        courseId: courseId ? Number(courseId) : null,
        title,
        content,
        scope: scope || 'ALL',
        createdBy: req.user.id
      }
    });

    res.status(201).json({ code: 201, message: 'success', data: ann });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// PUT /api/v1/announcements/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ code: 404, message: '公告不存在' });
    }

    const { courseId, title, content, scope } = req.body;
    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        ...(courseId !== undefined && { courseId: courseId ? Number(courseId) : null }),
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(scope !== undefined && { scope })
      }
    });

    res.json({ code: 200, message: 'success', data: updated });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// DELETE /api/v1/announcements/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ code: 404, message: '公告不存在' });
    }

    // Delete associated read records first, then the announcement
    await prisma.announcementRead.deleteMany({ where: { announcementId: id } });
    await prisma.announcement.delete({ where: { id } });

    res.json({ code: 200, message: 'success' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/v1/announcements/:id/read
router.post('/:id/read', authMiddleware, async (req, res) => {
  try {
    const announcementId = Number(req.params.id);
    const userId = req.user.id;

    const announcement = await prisma.announcement.findUnique({ where: { id: announcementId } });
    if (!announcement) {
      return res.status(404).json({ code: 404, message: '公告不存在' });
    }

    // Upsert: create read record if not exists
    const readRecord = await prisma.announcementRead.upsert({
      where: {
        announcementId_userId: { announcementId, userId }
      },
      update: { readAt: new Date() },
      create: { announcementId, userId }
    });

    res.json({ code: 200, message: 'success', data: readRecord });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

export default router;
