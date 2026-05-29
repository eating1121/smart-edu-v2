import { Router } from 'express';
import prisma from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ code: 200, data: tasks });
});

router.get('/:taskId', async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });
  if (!task) return res.status(404).json({ code: 404, message: '任务不存在' });
  if (req.headers['if-modified-since'] && new Date(task.updatedAt) <= new Date(req.headers['if-modified-since'])) {
    return res.status(304).end();
  }
  res.json({ code: 200, data: task });
});

router.get('/stream/:taskId', async (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' });
  const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });
  if (!task) return res.end(`event: error\ndata: {"message":"任务不存在"}\n\n`);
  res.write(`event: status\ndata: ${JSON.stringify(task)}\n\n`);
  
  const poll = setInterval(async () => {
    const t = await prisma.task.findUnique({ where: { id: req.params.taskId } });
    res.write(`event: status\ndata: ${JSON.stringify(t)}\n\n`);
    if (t.status === 'COMPLETED' || t.status === 'FAILED') {
      clearInterval(poll);
      res.write(`event: done\ndata: [DONE]\n\n`);
      res.end();
    }
  }, 2000);
  
  req.on('close', () => clearInterval(poll));
});

export default router;
