import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { createTask, simulateTask } from '../services/taskService.js';

const router = Router();

router.post('/syllabus/generate', authMiddleware, async (req, res) => {
  const task = await createTask('SYLLABUS_GENERATION');
  setImmediate(() => simulateTask(task.id));
  res.status(202).json({ code: 202, data: { taskId: task.id, status: 'PENDING', estimatedTime: 30 } });
});

router.post('/exam/generate', authMiddleware, async (req, res) => {
  const task = await createTask('EXAM_GENERATION');
  setImmediate(() => simulateTask(task.id));
  res.status(202).json({ code: 202, data: { taskId: task.id, status: 'PENDING', estimatedTime: 30 } });
});

router.post('/practice-assistant', authMiddleware, async (req, res) => {
  res.json({ code: 200, data: { analysis: '模拟分析结果', guidance: '模拟解题指导' } });
});

router.get('/assistant/stream', authMiddleware, async (req, res) => {
  const { question } = req.query;
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' });
  
  const heartbeat = setInterval(() => res.write(':heartbeat\n\n'), 10000);
  req.on('close', () => clearInterval(heartbeat));
  
  const words = (question || '').split('');
  for (let i = 0; i < words.length; i++) {
    res.write(`event: message\nid: evt-${String(i).padStart(5, '0')}\ndata: {"type":"text","content":"${words[i]}"}\n\n`);
    await new Promise(r => setTimeout(r, 50));
  }
  res.write(`event: done\nid: evt-${String(words.length).padStart(5, '0')}\ndata: {"type":"complete","fullText":"${question || ''}","timestamp":"${new Date().toISOString()}"}\n\n`);
  clearInterval(heartbeat);
  res.end();
});

export default router;
