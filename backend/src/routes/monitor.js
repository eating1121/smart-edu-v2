import { Router } from 'express';
import prisma from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  res.json({ code: 200, data: { status: 'healthy', uptime: process.uptime() } });
});

router.get('/health', async (req, res) => {
  res.json({ code: 200, data: { status: 'healthy' } });
});

router.get('/metrics', async (req, res) => {
  const [userCount, courseCount, examCount] = await Promise.all([
    prisma.user.count(), prisma.course.count(), prisma.exam.count()
  ]);
  res.json({ code: 200, data: { totalUsers: userCount, totalCourses: courseCount, totalExams: examCount, status: 'healthy' } });
});

export default router;
