import prisma from '../db.js';
import { runKnowledgeBuildTask } from './knowledgeBuildService.js';

export async function createTask(type, estimatedTime = 30, metadata = null) {
  const task = await prisma.task.create({
    data: {
      id: `task-${type.toLowerCase()}-${Date.now()}`,
      type,
      status: 'PENDING',
      estimatedTime,
      result: metadata ? JSON.stringify(metadata) : null,
    },
  });
  return task;
}

export async function createKnowledgeBuildTask(courseId) {
  const task = await createTask('KNOWLEDGE_BUILD', 60, { courseId });
  setImmediate(() => runKnowledgeBuildTask(task.id, courseId));
  return task;
}

export async function getTask(taskId) {
  return await prisma.task.findUnique({ where: { id: taskId } });
}

export async function simulateTask(taskId) {
  try {
    await prisma.task.update({ where: { id: taskId }, data: { status: 'PROCESSING', progress: 10 } });
    await new Promise((r) => setTimeout(r, 5000));
    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'COMPLETED', progress: 100, message: '处理完成' },
    });
  } catch (err) {
    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'FAILED', message: err.message },
    });
  }
}

/** @deprecated use createTask + specific runner */
export async function createTaskWithSimulation(type, estimatedTime = 30) {
  const task = await createTask(type, estimatedTime);
  setImmediate(() => simulateTask(task.id));
  return task.id;
}

export async function recoverPendingTasks() {
  const result = await prisma.task.updateMany({
    where: { status: { in: ['PENDING', 'PROCESSING'] } },
    data: { status: 'FAILED', message: '服务重启，任务已终止' },
  });
  if (result.count > 0) {
    console.log(`✅ 恢复 ${result.count} 个悬空任务为 FAILED`);
  }
}
