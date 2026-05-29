import prisma from '../db.js';

export async function createTask(type, estimatedTime = 30) {
  const task = await prisma.task.create({
    data: {
      id: `task-${type.toLowerCase()}-${Date.now()}`,
      type,
      status: 'PENDING',
      estimatedTime
    }
  });
  simulateExecution(task.id);
  return task.id;
}

export async function getTask(taskId) {
  return await prisma.task.findUnique({ where: { id: taskId } });
}

async function simulateExecution(taskId) {
  try {
    await prisma.task.update({ where: { id: taskId }, data: { status: 'PROCESSING', progress: 10 } });
    // Simulate async work
    await new Promise(r => setTimeout(r, 5000));
    await prisma.task.update({ where: { id: taskId }, data: { status: 'COMPLETED', progress: 100, message: '处理完成' } });
  } catch (err) {
    await prisma.task.update({ where: { id: taskId }, data: { status: 'FAILED', message: err.message } });
  }
}

export async function recoverPendingTasks() {
  const result = await prisma.task.updateMany({
    where: { status: { in: ['PENDING', 'PROCESSING'] } },
    data: { status: 'FAILED', message: '服务重启，任务已终止' }
  });
  console.log(`✅ 恢复 ${result.count} 个悬空任务为 FAILED`);
}
