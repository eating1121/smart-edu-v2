import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/v1/students/:id/dashboard
router.get('/:id/dashboard', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [enrollments, examRecords] = await Promise.all([
      prisma.enrollment.findMany({
        where: { studentId: id, status: 'ACTIVE' },
        include: {
          course: { select: { id: true, name: true, subject: true } }
        }
      }),
      prisma.examRecord.findMany({
        where: { studentId: id },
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
      })
    ]);

    const totalExams = examRecords.length;
    const pendingExams = examRecords.filter(r => r.status === 'IN_PROGRESS').length;
    const avgScore =
      totalExams > 0
        ? Math.round(
            (examRecords.reduce((s, r) => s + r.totalScoreEarned, 0) / totalExams) * 100
          ) / 100
        : 0;

    const recentCourses = enrollments.slice(0, 5).map(e => ({
      courseId: e.course.id,
      name: e.course.name,
      subject: e.course.subject
    }));

    // Grade analysis: distribution of scores
    const gradeRanges = [
      { label: '优秀 (>=90)', min: 90, count: 0 },
      { label: '良好 (80-89)', min: 80, max: 89, count: 0 },
      { label: '中等 (70-79)', min: 70, max: 79, count: 0 },
      { label: '及格 (60-69)', min: 60, max: 69, count: 0 },
      { label: '不及格 (<60)', min: 0, max: 59, count: 0 }
    ];
    for (const r of examRecords) {
      const pct =
        r.exam.totalScore > 0
          ? (r.totalScoreEarned / r.exam.totalScore) * 100
          : 0;
      for (const g of gradeRanges) {
        if (g.max !== undefined) {
          if (pct >= g.min && pct <= g.max) g.count++;
        } else {
          if (pct >= g.min) g.count++;
        }
      }
    }

    res.json({
      code: 200,
      message: 'success',
      data: {
        courseCount: enrollments.length,
        totalExams,
        pendingExams,
        avgScore,
        recentCourses,
        gradeAnalysis: gradeRanges
      }
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/students/:id/courses — student's enrolled courses
router.get('/:id/courses', async (req, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: Number(req.params.id), status: 'ACTIVE' },
      include: {
        course: {
          include: { teacher: { select: { id: true, name: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    const data = enrollments.map(e => ({
      ...e.course,
      enrollmentId: e.id,
      enrolledAt: e.createdAt
    }));
    res.json({ code: 200, message: 'success', data });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/students/:id/grades — exam records with exam title + course name
router.get('/:id/grades', async (req, res) => {
  try {
    const records = await prisma.examRecord.findMany({
      where: { studentId: Number(req.params.id) },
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
      orderBy: { submittedAt: 'desc' }
    });
    res.json({ code: 200, message: 'success', data: records });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/students/:id/exams — available exams from enrolled courses (PUBLISHED)
router.get('/:id/exams', async (req, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: Number(req.params.id), status: 'ACTIVE' }
    });
    const courseIds = enrollments.map(e => e.courseId);

    const exams = await prisma.exam.findMany({
      where: {
        courseId: { in: courseIds },
        status: 'PUBLISHED'
      },
      include: { course: { select: { id: true, name: true } } },
      orderBy: { startTime: 'desc' }
    });
    res.json({ code: 200, message: 'success', data: exams });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/students/:id/grade-analysis — [{ courseName, examName, score, totalScore }]
router.get('/:id/grade-analysis', async (req, res) => {
  try {
    const records = await prisma.examRecord.findMany({
      where: { studentId: Number(req.params.id) },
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
      orderBy: { submittedAt: 'desc' }
    });

    const analysis = records.map(r => ({
      courseName: r.exam.course?.name || '',
      examName: r.exam.title,
      score: r.totalScoreEarned,
      totalScore: r.exam.totalScore
    }));

    res.json({ code: 200, message: 'success', data: analysis });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/students/:id/wrong-questions — wrong answer details with question content + correct answer
router.get('/:id/wrong-questions', async (req, res) => {
  try {
    const wrongAnswers = await prisma.answerDetail.findMany({
      where: { studentId: Number(req.params.id), isCorrect: false },
      include: {
        question: {
          select: {
            id: true,
            type: true,
            content: true,
            options: true,
            correctAnswer: true,
            score: true
          }
        },
        examRecord: {
          select: {
            id: true,
            exam: { select: { id: true, title: true } }
          }
        }
      },
      orderBy: { id: 'desc' }
    });

    const data = wrongAnswers.map(w => ({
      id: w.id,
      examTitle: w.examRecord.exam.title,
      question: w.question,
      myAnswer: w.answerContent,
      correctAnswer: w.question.correctAnswer,
      scoreEarned: w.scoreEarned,
      score: w.question.score
    }));

    res.json({ code: 200, message: 'success', data });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

export default router;
