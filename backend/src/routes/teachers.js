import { Router } from 'express';
import prisma from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/v1/teachers/dashboard?teacherId=X
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const { teacherId } = req.query;
    const tid = Number(teacherId || (req.user?.id));
    if (!tid) return res.json({ code: 200, message: 'success', data: null });

    const courseCount = await prisma.course.count({ where: { teacherId: tid } });

    const courses = await prisma.course.findMany({
      where: { teacherId: tid },
      select: { id: true, name: true, subject: true, description: true, status: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    const courseIds = courses.map(c => c.id);

    // Active students count: distinct students in active enrollments across teacher's courses
    const activeStudentCount = courseIds.length > 0
      ? (await prisma.enrollment.groupBy({
          by: ['studentId'],
          where: { courseId: { in: courseIds }, status: 'ACTIVE' }
        })).length
      : 0;

    // Average score across all exam records for this teacher's courses
    const avgScoreResult = courseIds.length > 0
      ? await prisma.examRecord.aggregate({
          _avg: { totalScoreEarned: true },
          where: {
            exam: { courseId: { in: courseIds } },
            status: 'SUBMITTED'
          }
        })
      : null;
    const avgScore = avgScoreResult?._avg?.totalScoreEarned
      ? Math.round(avgScoreResult._avg.totalScoreEarned * 100) / 100
      : 0;

    // Pending grading count: AnswerDetails where teacherScore is null
    const pendingGradingCount = courseIds.length > 0
      ? await prisma.answerDetail.count({
          where: {
            teacherScore: null,
            examRecord: {
              exam: { courseId: { in: courseIds } }
            }
          }
        })
      : 0;

    // Recent courses with enrollment counts
    const recentCourses = courseIds.length > 0
      ? await prisma.course.findMany({
          where: { id: { in: courseIds } },
          include: { _count: { select: { enrollments: true } } },
          orderBy: { createdAt: 'desc' },
          take: 5
        })
      : [];

    res.json({
      code: 200,
      message: 'success',
      data: {
        courseCount,
        activeStudentCount,
        avgScore,
        pendingGradingCount,
        recentCourses: recentCourses.map(c => ({
          ...c,
          studentCount: c._count.enrollments,
          _count: undefined
        }))
      }
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// GET /api/v1/teachers/courses
router.get('/courses', authMiddleware, async (req, res) => {
  try {
    const { teacherId, page = 1, size = 20, keyword } = req.query;
    const tid = Number(teacherId || (req.user?.id));
    if (!tid) return res.json({ code: 200, message: 'success', data: { content: [], totalElements: 0, totalPages: 0, page: 1, size: 20 } });

    const where = { teacherId: tid, status: { not: 'ARCHIVED' } };
    if (keyword) {
      where.name = { contains: keyword };
    }

    const [total, courses] = await Promise.all([
      prisma.course.count({ where }),
      prisma.course.findMany({
        where,
        skip: (Number(page) - 1) * Number(size),
        take: Number(size),
        include: { _count: { select: { enrollments: true } } },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    res.json({
      code: 200,
      message: 'success',
      data: {
        content: courses.map(c => ({ ...c, studentCount: c._count.enrollments, _count: undefined })),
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

// GET /api/v1/teachers/students?courseId=X
router.get('/students', async (req, res) => {
  try {
    const { courseId } = req.query;
    if (!courseId) return res.json({ code: 200, message: 'success', data: [] });

    const enrollments = await prisma.enrollment.findMany({
      where: { courseId: Number(courseId), status: 'ACTIVE' },
      include: { student: { select: { id: true, name: true, username: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      code: 200,
      message: 'success',
      data: enrollments.map((e) => ({
        id: e.student.id,
        name: e.student.name,
        username: e.student.username,
        email: e.student.email,
        studentNo: e.student.username,
        joinedAt: e.createdAt,
        className: '未设置',
        major: '未设置',
        grade: '未设置',
      })),
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// PUT /api/v1/teachers/grading/:recordId/questions/:questionId
router.put('/grading/:recordId/questions/:questionId', authMiddleware, async (req, res) => {
  try {
    const recordId = Number(req.params.recordId);
    const questionId = Number(req.params.questionId);
    const { teacherScore, teacherComment } = req.body;

    if (teacherScore === undefined && teacherComment === undefined) {
      return res.status(400).json({ code: 400, message: '请提供 teacherScore 或 teacherComment' });
    }

    const existing = await prisma.answerDetail.findFirst({
      where: { examRecordId: recordId, questionId }
    });

    if (!existing) {
      return res.status(404).json({ code: 404, message: '作答记录不存在' });
    }

    const updated = await prisma.answerDetail.update({
      where: { id: existing.id },
      data: {
        ...(teacherScore !== undefined && { teacherScore: Number(teacherScore) }),
        ...(teacherComment !== undefined && { teacherComment })
      }
    });

    res.json({ code: 200, message: 'success', data: updated });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

export default router;
