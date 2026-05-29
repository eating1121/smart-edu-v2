import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/v1/exams — list exams with pagination (include course name), supports ?courseId filter
router.get('/', async (req, res) => {
  try {
    const { page = 1, size = 20, courseId } = req.query;
    const where = courseId ? { courseId: Number(courseId) } : {};
    const [total, exams] = await Promise.all([
      prisma.exam.count({ where }),
      prisma.exam.findMany({
        where,
        skip: (Number(page) - 1) * Number(size),
        take: Number(size),
        include: { course: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      })
    ]);
    res.json({
      code: 200,
      message: 'success',
      data: {
        content: exams,
        totalElements: total,
        totalPages: Math.ceil(total / Number(size)),
        page: Number(page),
        size: Number(size)
      }
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/exams/course/:courseId — list exams by course
router.get('/course/:courseId', async (req, res) => {
  try {
    const exams = await prisma.exam.findMany({
      where: { courseId: Number(req.params.courseId) },
      include: { course: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ code: 200, message: 'success', data: exams });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/exams/records — auth required, get current user's exam records
router.get('/records', authMiddleware, async (req, res) => {
  try {
    const records = await prisma.examRecord.findMany({
      where: { studentId: req.user.id },
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            totalScore: true,
            course: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { startedAt: 'desc' }
    });
    res.json({ code: 200, message: 'success', data: records });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/exams/:id — get exam detail with questions
router.get('/:id', async (req, res) => {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        course: { select: { id: true, name: true } },
        questions: { orderBy: { sortOrder: 'asc' } }
      }
    });
    if (!exam) {
      return res.status(404).json({ code: 404, message: '考试不存在' });
    }
    res.json({ code: 200, message: 'success', data: exam });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/v1/exams — create exam with optional questions array
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { courseId, title, description, duration, totalScore, questions } = req.body;
    const exam = await prisma.exam.create({
      data: {
        courseId,
        title,
        description,
        duration: duration || 60,
        totalScore: totalScore || 100,
        questions: questions
          ? {
              create: questions.map((q, idx) => ({
                type: q.type || 'CHOICE',
                content: q.content,
                options: q.options || null,
                correctAnswer: q.correctAnswer || '',
                score: q.score || 0,
                sortOrder: q.sortOrder ?? idx
              }))
            }
          : undefined
      },
      include: { questions: { orderBy: { sortOrder: 'asc' } } }
    });
    res.status(201).json({ code: 201, message: '创建成功', data: exam });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/v1/exams/:id/submit — submit answers, auto-grade CHOICE/JUDGE
router.post('/:id/submit', authMiddleware, async (req, res) => {
  try {
    const examId = Number(req.params.id);
    const { answers } = req.body;

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });
    if (!exam) {
      return res.status(404).json({ code: 404, message: '考试不存在' });
    }

    let objectiveScore = 0;
    let pendingSubjective = 0;
    const answerData = [];

    for (const q of exam.questions) {
      const userAnswer = answers?.[q.id] || '';
      if (q.type === 'SUBJECTIVE') {
        pendingSubjective++;
        answerData.push({
          questionId: q.id,
          studentId: req.user.id,
          answerContent: String(userAnswer),
          isCorrect: false,
          scoreEarned: 0
        });
      } else {
        // Auto-grade CHOICE / JUDGE
        const isCorrect =
          String(userAnswer).trim().toLowerCase() ===
          String(q.correctAnswer).trim().toLowerCase();
        if (isCorrect) objectiveScore += q.score;
        answerData.push({
          questionId: q.id,
          studentId: req.user.id,
          answerContent: String(userAnswer),
          isCorrect,
          scoreEarned: isCorrect ? q.score : 0
        });
      }
    }

    const record = await prisma.examRecord.create({
      data: {
        examId,
        studentId: req.user.id,
        status: pendingSubjective > 0 ? 'PENDING_REVIEW' : 'SUBMITTED',
        totalScoreEarned: objectiveScore,
        submittedAt: new Date(),
        answerDetails: { create: answerData }
      }
    });

    res.json({
      code: 200,
      message: '提交成功',
      data: {
        recordId: record.id,
        objectiveScore,
        totalScore: exam.totalScore,
        pendingSubjective
      }
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// POST /api/v1/exams/:id/publish — set status=PUBLISHED, startTime=now, endTime=+2h
router.post('/:id/publish', authMiddleware, async (req, res) => {
  try {
    const exam = await prisma.exam.update({
      where: { id: Number(req.params.id) },
      data: {
        status: 'PUBLISHED',
        startTime: new Date(),
        endTime: new Date(Date.now() + 2 * 60 * 60 * 1000)
      }
    });
    res.json({ code: 200, message: '发布成功', data: exam });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

export default router;
