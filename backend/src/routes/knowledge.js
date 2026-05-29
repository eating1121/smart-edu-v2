import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';
import { getOwnedCourse, getOwnedDocument, canViewCourseKnowledge } from '../utils/courseAccess.js';
import {
  createCourseUpload,
  validateUploadSize,
  toPublicUrl,
  deleteFileFromDisk,
  getMaxUploadMB,
} from '../services/uploadService.js';
import { createKnowledgeBuildTask } from '../services/taskService.js';
import {
  getKnowledgeBaseStatus,
  getDocumentProcessStatus,
  getCourseKnowledgeOverview,
  searchKnowledgePoints,
  getKnowledgeChunks,
  getKnowledgeChunk,
  createKnowledgeChunk,
  updateKnowledgeChunk,
  deleteKnowledgeChunk,
} from '../services/knowledgeBuildService.js';

const router = Router();

router.get('/courses/:courseId/documents', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  const { page = 1, size = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(size);
  const take = Number(size);

  const [total, docs, processStatus] = await Promise.all([
    prisma.document.count({ where: { courseId } }),
    prisma.document.findMany({
      where: { courseId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: { course: { select: { teacherId: true } } },
    }),
    getDocumentProcessStatus(courseId),
  ]);

  const uploaderIds = [...new Set(docs.map((d) => d.uploadBy))];
  const uploaders = uploaderIds.length
    ? await prisma.user.findMany({
        where: { id: { in: uploaderIds } },
        select: { id: true, name: true },
      })
    : [];
  const uploaderMap = Object.fromEntries(uploaders.map((u) => [u.id, u.name]));

  res.json({
    code: 200,
    message: 'success',
    data: {
      content: docs.map((doc) => ({
        id: doc.id,
        fileName: doc.fileName,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        fileUrl: doc.fileUrl,
        uploadBy: doc.uploadBy,
        uploaderName: uploaderMap[doc.uploadBy] || null,
        downloadCount: doc.downloadCount,
        createdAt: doc.createdAt,
        processStatus,
      })),
      totalElements: total,
      totalPages: Math.ceil(total / take),
      page: Number(page),
      size: take,
    },
  });
});

router.post('/courses/:courseId/documents', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  const upload = await createCourseUpload(courseId);
  upload(req, res, async (err) => {
    if (err) {
      const maxMb = await getMaxUploadMB();
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? `文件大小超过限制（最大 ${maxMb}MB）`
        : (err.message || '文件上传失败');
      return res.status(400).json({ code: 400, message });
    }

    await validateUploadSize(req, res, async () => {
      if (!req.file) {
        return res.status(400).json({ code: 400, message: '请选择要上传的文件' });
      }

      const ext = req.file.originalname.split('.').pop()?.toLowerCase() || '';
      const mimeMap = {
        pdf: 'application/pdf',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        txt: 'text/plain',
        md: 'text/markdown',
      };

      const doc = await prisma.document.create({
        data: {
          courseId,
          fileName: req.file.originalname,
          fileType: mimeMap[ext] || req.file.mimetype,
          fileSize: req.file.size,
          fileUrl: toPublicUrl(req.file.path),
          uploadBy: req.user.id,
        },
      });

      res.status(201).json({
        code: 201,
        message: 'success',
        data: {
          documentId: doc.id,
          fileName: doc.fileName,
          fileSize: doc.fileSize,
          fileUrl: doc.fileUrl,
        },
      });
    });
  });
});

router.delete('/documents/:id', authMiddleware, async (req, res) => {
  const docId = Number(req.params.id);
  const doc = await getOwnedDocument(res, docId, req.user);
  if (!doc) return;

  deleteFileFromDisk(doc.fileUrl);
  await prisma.document.delete({ where: { id: docId } });
  res.json({ code: 200, message: 'success' });
});

router.post('/courses/:courseId/build', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  const docCount = await prisma.document.count({ where: { courseId } });
  if (docCount === 0) {
    return res.status(400).json({ code: 400, message: '请先上传课程文档' });
  }

  const activeTask = await prisma.task.findFirst({
    where: {
      type: 'KNOWLEDGE_BUILD',
      status: { in: ['PENDING', 'PROCESSING'] },
      result: { contains: `"courseId":${courseId}` },
    },
  });
  if (activeTask) {
    return res.status(202).json({
      code: 202,
      message: 'success',
      data: { taskId: activeTask.id, status: activeTask.status },
    });
  }

  const task = await createKnowledgeBuildTask(courseId);
  res.status(202).json({
    code: 202,
    message: 'success',
    data: { taskId: task.id, status: 'PENDING' },
  });
});

router.get('/courses/:courseId/status', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  const status = await getKnowledgeBaseStatus(courseId);
  res.json({ code: 200, message: 'success', data: status });
});

router.get('/courses/:courseId/overview', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await canViewCourseKnowledge(res, courseId, req.user);
  if (!course) return;

  const overview = await getCourseKnowledgeOverview(courseId);
  if (!overview) {
    return res.json({ code: 200, message: 'success', data: null });
  }

  res.json({ code: 200, message: 'success', data: overview });
});

router.get('/courses/:courseId/knowledge-points', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await canViewCourseKnowledge(res, courseId, req.user);
  if (!course) return;

  const { keyword, page = 1, size = 50 } = req.query;
  const overview = await getCourseKnowledgeOverview(courseId);
  if (!overview) {
    return res.json({
      code: 200,
      message: 'success',
      data: { content: [], totalElements: 0, totalPages: 0, page: 1, size: Number(size) },
    });
  }

  const all = searchKnowledgePoints(overview, keyword);
  const skip = (Number(page) - 1) * Number(size);
  const take = Number(size);
  const content = all.slice(skip, skip + take);

  res.json({
    code: 200,
    message: 'success',
    data: {
      content,
      totalElements: all.length,
      totalPages: Math.ceil(all.length / take),
      page: Number(page),
      size: take,
    },
  });
});

router.get('/courses/:courseId/chunks', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await canViewCourseKnowledge(res, courseId, req.user);
  if (!course) return;

  const { keyword, sourceFile, page = 1, size = 20 } = req.query;
  const data = await getKnowledgeChunks(courseId, { keyword, sourceFile, page, size });
  res.json({ code: 200, message: 'success', data });
});

router.get('/courses/:courseId/chunks/:chunkId', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await canViewCourseKnowledge(res, courseId, req.user);
  if (!course) return;

  try {
    const chunk = await getKnowledgeChunk(courseId, req.params.chunkId);
    res.json({ code: 200, message: 'success', data: chunk });
  } catch (err) {
    res.status(404).json({ code: 404, message: err.message || '知识块不存在' });
  }
});

router.post('/courses/:courseId/chunks', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  try {
    const chunk = await createKnowledgeChunk(courseId, req.body);
    res.status(201).json({ code: 201, message: 'success', data: chunk });
  } catch (err) {
    res.status(400).json({ code: 400, message: err.message || '创建失败' });
  }
});

router.put('/courses/:courseId/chunks/:chunkId', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  try {
    const chunk = await updateKnowledgeChunk(courseId, req.params.chunkId, req.body);
    res.json({ code: 200, message: 'success', data: chunk });
  } catch (err) {
    const status = err.message === '知识块不存在' ? 404 : 400;
    res.status(status).json({ code: status, message: err.message || '更新失败' });
  }
});

router.delete('/courses/:courseId/chunks/:chunkId', authMiddleware, async (req, res) => {
  const courseId = Number(req.params.courseId);
  const course = await getOwnedCourse(res, courseId, req.user);
  if (!course) return;

  try {
    await deleteKnowledgeChunk(courseId, req.params.chunkId);
    res.json({ code: 200, message: 'success' });
  } catch (err) {
    const status = err.message === '知识块不存在' ? 404 : 400;
    res.status(status).json({ code: status, message: err.message || '删除失败' });
  }
});

export default router;
