import 'express-async-errors';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { recoverPendingTasks } from './services/taskService.js';
import { getUploadDir } from './services/uploadService.js';

import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import examRoutes from './routes/exams.js';
import studentRoutes from './routes/students.js';
import teacherRoutes from './routes/teachers.js';
import announcementRoutes from './routes/announcements.js';
import messageRoutes from './routes/messages.js';
import knowledgeRoutes from './routes/knowledge.js';
import adminRoutes from './routes/admin.js';
import systemRoutes from './routes/system.js';
import taskRoutes from './routes/tasks.js';
import aiRoutes from './routes/ai.js';
import monitorRoutes from './routes/monitor.js';
import userRoutes from './routes/users.js';

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(getUploadDir()));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/exams', examRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/announcements', announcementRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/system', systemRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/monitor', monitorRoutes);
app.use('/api/v1/users', userRoutes);

// Health check
app.get('/actuator/health', (req, res) => res.json({ status: 'UP' }));
app.get('/api/v1/actuator/health', (req, res) => res.json({ status: 'UP' }));

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    code: err.status || 500,
    message: err.message || '服务器内部错误'
  });
});

app.listen(PORT, async () => {
  await recoverPendingTasks();
  console.log(`✅ SmartEdu 后端运行在 http://localhost:${PORT}`);
});
