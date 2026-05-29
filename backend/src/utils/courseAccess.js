import prisma from '../db.js';

export async function getOwnedCourse(res, courseId, user) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    res.status(404).json({ code: 404, message: '课程不存在' });
    return null;
  }
  if (user.role !== 'ADMIN' && course.teacherId !== user.id) {
    res.status(403).json({ code: 403, message: '无权操作此课程' });
    return null;
  }
  return course;
}

export async function getOwnedDocument(res, docId, user) {
  const doc = await prisma.document.findUnique({
    where: { id: docId },
    include: { course: true },
  });
  if (!doc) {
    res.status(404).json({ code: 404, message: '文档不存在' });
    return null;
  }
  if (user.role !== 'ADMIN' && doc.course.teacherId !== user.id) {
    res.status(403).json({ code: 403, message: '无权操作此文档' });
    return null;
  }
  return doc;
}

export async function canViewCourseKnowledge(res, courseId, user) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    res.status(404).json({ code: 404, message: '课程不存在' });
    return null;
  }
  if (user.role === 'ADMIN' || course.teacherId === user.id) {
    return course;
  }
  if (user.role === 'STUDENT') {
    const enrollment = await prisma.enrollment.findFirst({
      where: { studentId: user.id, courseId, status: 'ACTIVE' },
    });
    if (enrollment) return course;
  }
  res.status(403).json({ code: 403, message: '无权查看此课程知识库' });
  return null;
}
