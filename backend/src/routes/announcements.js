import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

function resolvePublishedAt(publishedAt, createdAt) {
  if (publishedAt) return new Date(publishedAt);
  return createdAt ? new Date(createdAt) : new Date();
}

function formatAnnouncement(ann) {
  return {
    ...ann,
    publishedAt: ann.publishedAt || ann.createdAt,
  };
}

const listOrder = [
  { isPinned: 'desc' },
  { publishedAt: 'desc' },
  { createdAt: 'desc' },
];

// GET /api/v1/announcements
router.get('/', async (req, res) => {
  try {
    const { visibleOnly } = req.query;
    const now = new Date();
    const announcements = await prisma.announcement.findMany({
      where: visibleOnly === 'true'
        ? {
          OR: [
            { publishedAt: { lte: now } },
            { publishedAt: null, createdAt: { lte: now } },
          ],
        }
        : undefined,
      orderBy: listOrder,
    });
    res.json({
      code: 200,
      message: 'success',
      data: announcements.map(formatAnnouncement),
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/announcements/course/:courseId
router.get('/course/:courseId', async (req, res) => {
  try {
    const announcements = await prisma.announcement.findMany({
      where: { courseId: Number(req.params.courseId) },
      orderBy: listOrder,
    });
    res.json({
      code: 200,
      message: 'success',
      data: announcements.map(formatAnnouncement),
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/v1/announcements
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      courseId, title, content, scope, publishedAt, isPinned, pinned,
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ code: 400, message: '标题和内容不能为空' });
    }

    const publishTime = publishedAt ? new Date(publishedAt) : new Date();

    const ann = await prisma.announcement.create({
      data: {
        courseId: courseId ? Number(courseId) : null,
        title,
        content,
        scope: scope || 'ALL',
        isPinned: isPinned ?? pinned ?? false,
        publishedAt: publishTime,
        createdBy: req.user.id,
      },
    });

    res.status(201).json({ code: 201, message: 'success', data: formatAnnouncement(ann) });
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

    const {
      courseId, title, content, scope, publishedAt, isPinned, pinned,
    } = req.body;

    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        ...(courseId !== undefined && { courseId: courseId ? Number(courseId) : null }),
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(scope !== undefined && { scope }),
        ...(publishedAt !== undefined && { publishedAt: publishedAt ? new Date(publishedAt) : null }),
        ...(isPinned !== undefined && { isPinned }),
        ...(pinned !== undefined && { isPinned: pinned }),
      },
    });

    res.json({ code: 200, message: 'success', data: formatAnnouncement(updated) });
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

    const readRecord = await prisma.announcementRead.upsert({
      where: {
        announcementId_userId: { announcementId, userId },
      },
      update: { readAt: new Date() },
      create: { announcementId, userId },
    });

    res.json({ code: 200, message: 'success', data: readRecord });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

export default router;
