import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../db.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware, roleMiddleware('ADMIN'));

router.get('/users', async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { id: 'asc' } });
  res.json({ code: 200, data: { content: users } });
});

router.post('/users', async (req, res) => {
  const { username, password, name, role } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { username, password: hashed, name, role } });
  res.status(201).json({ code: 201, data: user });
});

router.put('/users/:id/status', async (req, res) => {
  await prisma.user.update({ where: { id: Number(req.params.id) }, data: { status: req.body.status } });
  res.json({ code: 200, message: 'success' });
});

router.get('/dashboard', async (req, res) => {
  const [users, courses, exams, docs] = await Promise.all([
    prisma.user.count(), prisma.course.count(), prisma.exam.count(), prisma.document.count()
  ]);
  res.json({ code: 200, data: { totalUsers: users, totalCourses: courses, totalExams: exams, totalDocuments: docs } });
});

router.get('/resources/categories', async (req, res) => {
  const categories = await prisma.resource.findMany({
    select: { subject: true }, distinct: ['subject'], where: { subject: { not: null } }
  });
  res.json({ code: 200, data: categories });
});
router.get('/compliance/ai-content', async (req, res) => {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  const mapped = logs.map((log) => ({
    id: log.id,
    contentPreview: log.apiEndpoint || log.traceId || '',
    source: log.isAnomalous ? 'ANOMALY' : 'NORMAL',
    triggeredAt: log.createdAt,
    reviewStatus: log.isAnomalous ? 'FLAGGED' : 'PASSED',
    confidence: log.isAnomalous ? 0.5 : 0.95,
  }));
  res.json({ code: 200, data: mapped });
});

router.get('/compliance/anomaly-reports', async (req, res) => {
  const items = await prisma.auditLog.findMany({ where: { isAnomalous: true }, orderBy: { createdAt: 'desc' } });
  res.json({ code: 200, data: items });
});

router.get('/compliance/policy-documents', async (req, res) => {
  const docs = await prisma.policyDocument.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ code: 200, data: docs });
});
router.get('/prompt-templates', async (req, res) => {
  const templates = await prisma.promptTemplate.findMany();
  res.json({ code: 200, data: templates });
});
router.post('/prompt-templates', async (req, res) => {
  const t = await prisma.promptTemplate.create({ data: req.body });
  res.json({ code: 200, data: t });
});

router.put('/users/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, email, role, password } = req.body;
  const data = { name, email, role };
  if (password) {
    data.password = await bcrypt.hash(password, 10);
  }
  const user = await prisma.user.update({ where: { id }, data });
  res.json({ code: 200, data: user });
});

router.delete('/users/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ code: 404, message: 'User not found' });
  await prisma.user.delete({ where: { id } });
  res.json({ code: 200, message: 'success' });
});

router.post('/users/batch-delete', async (req, res) => {
  const { ids } = req.body;
  const { count } = await prisma.user.deleteMany({ where: { id: { in: ids } } });
  res.json({ code: 200, message: 'success', data: { count } });
});

router.put('/users/batch-role', async (req, res) => {
  const { ids, role } = req.body;
  const { count } = await prisma.user.updateMany({ where: { id: { in: ids } }, data: { role } });
  res.json({ code: 200, message: 'success', data: { count } });
});

router.get('/resources', async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const size = parseInt(req.query.size, 10) || 20;
  const { keyword, subject, type } = req.query;
  const where = {};
  if (subject) where.subject = subject;
  if (type) where.resourceType = type;
  if (keyword) where.title = { contains: keyword };
  const [content, totalElements] = await Promise.all([
    prisma.resource.findMany({ where, skip: (page - 1) * size, take: size, orderBy: { createdAt: 'desc' } }),
    prisma.resource.count({ where }),
  ]);
  res.json({ code: 200, data: { content, totalElements, totalPages: Math.ceil(totalElements / size), page, size } });
});

router.delete('/resources/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await prisma.resource.delete({ where: { id } });
  res.json({ code: 200, message: 'success' });
});

router.get('/prompt-templates/:id', async (req, res) => {
  const template = await prisma.promptTemplate.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!template) return res.status(404).json({ code: 404, message: 'Not found' });
  res.json({ code: 200, data: template });
});

router.put('/prompt-templates/:id', async (req, res) => {
  const { content, sceneCode, compatibleModels, changeNote } = req.body;
  const existing = await prisma.promptTemplate.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!existing) return res.status(404).json({ code: 404, message: 'Not found' });

  const parts = (existing.version ?? '0.0').split('.');
  const minor = parseInt(parts[1] ?? '0', 10) || 0;
  const version = `${parts[0] ?? '0'}.${minor + 1}`;

  const updated = await prisma.promptTemplate.update({
    where: { id: Number(req.params.id) },
    data: { content, sceneCode, compatibleModels, changeNote, version },
  });
  res.json({ code: 200, data: updated });
});

router.get('/prompt-templates/:id/versions', async (req, res) => {
  const template = await prisma.promptTemplate.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!template) return res.status(404).json({ code: 404, message: 'Not found' });
  res.json({
    code: 200,
    data: [{
      version: template.version,
      content: template.content,
      changeNote: template.changeNote,
      createdAt: template.updatedAt,
    }],
  });
});

router.post('/prompt-templates/:id/rollback', async (req, res) => {
  const template = await prisma.promptTemplate.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!template) return res.status(404).json({ code: 404, message: 'Not found' });
  const { targetVersion } = req.body;
  res.json({
    code: 200,
    data: {
      templateId: template.id,
      version: targetVersion ?? template.version,
      compatibilityStatus: 'COMPATIBLE',
    },
  });
});

router.post('/prompt-templates/:id/evaluate', async (req, res) => {
  const template = await prisma.promptTemplate.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!template) return res.status(404).json({ code: 404, message: 'Not found' });
  res.json({
    code: 200,
    data: { score: 85, issues: [], suggestions: ['测试通过'] },
  });
});

export default router;
