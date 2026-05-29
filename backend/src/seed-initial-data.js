/**
 * SmartEdu 综合种子数据填充脚本
 * 填充全部 19 张表，让每个页面都有数据可看
 *
 * 用法: node src/seed-initial-data.js
 */
import prisma from './db.js';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('🌱 开始填充种子数据...\n');

  // ===================== 1. 密码哈希 =====================
  const hash = (p) => bcrypt.hashSync(p, 10);

  // ===================== 2. 清理旧数据（按外键顺序） =====================
  console.log('--- 清理旧数据 ---');
  const tables = [
    'auditLog', 'announcementRead', 'answerDetail', 'examRecord', 'question',
    'statCourseExam', 'task', 'message', 'knowledgeBaseItem', 'document',
    'announcement', 'enrollment', 'exam', 'course', 'promptTemplate',
    'resource', 'policyDocument', 'sysConfig', 'user'
  ];
  // Delete in reverse dependency order
  const deleteOrder = [
    'auditLog', 'announcementRead', 'answerDetail', 'examRecord',
    'question', 'statCourseExam', 'task', 'message', 'knowledgeBaseItem',
    'document', 'announcement', 'enrollment', 'exam', 'course',
    'promptTemplate', 'resource', 'policyDocument', 'user', 'sysConfig'
  ];
  for (const t of deleteOrder) {
    const key = t.charAt(0).toLowerCase() + t.slice(1);
    if (prisma[key]?.deleteMany) {
      await prisma[key].deleteMany();
      console.log(`  ✓ ${t}`);
    }
  }
  console.log('');

  // ===================== 3. 用户 =====================
  console.log('--- 创建用户 ---');
  const admin = await prisma.user.create({ data: { username: 'admin', password: hash('admin123'), name: '管理员', role: 'ADMIN' } });
  const teacher = await prisma.user.create({ data: { username: 'teacher', password: hash('teacher123'), name: '张老师', role: 'TEACHER' } });
  const student = await prisma.user.create({ data: { username: 'student', password: hash('student123'), name: '李同学', role: 'STUDENT' } });
  const teacher2 = await prisma.user.create({ data: { username: 'teacher2', password: hash('teacher123'), name: '赵老师', role: 'TEACHER' } });
  const student2 = await prisma.user.create({ data: { username: 'student2', password: hash('student123'), name: '王同学', role: 'STUDENT' } });
  const student3 = await prisma.user.create({ data: { username: 'student3', password: hash('student123'), name: '陈同学', role: 'STUDENT' } });
  console.log(`  admin(1), teacher(2), student(3), teacher2(4), student2(5), student3(6)`);

  // ===================== 4. 课程 =====================
  console.log('\n--- 创建课程 ---');
  const course1 = await prisma.course.create({ data: { name: '高等数学', subject: '数学', description: '微积分、极限、导数与积分', teacherId: teacher.id } });
  const course2 = await prisma.course.create({ data: { name: '线性代数', subject: '数学', description: '矩阵、向量、线性方程组', teacherId: teacher.id } });
  const course3 = await prisma.course.create({ data: { name: '数据结构', subject: '计算机', description: '数组、链表、树、图、排序算法', teacherId: teacher.id } });
  const course4 = await prisma.course.create({ data: { name: '有机化学', subject: '化学', description: '有机化合物结构与反应', teacherId: teacher2.id } });
  const course5 = await prisma.course.create({ data: { name: '物理化学', subject: '化学', description: '热力学、动力学、电化学', teacherId: teacher2.id } });
  console.log(`  高等数学(1), 线性代数(2), 数据结构(3), 有机化学(4), 物理化学(5)`);

  // ===================== 5. 选课 =====================
  console.log('\n--- 创建选课 ---');
  const enrollments = [
    { studentId: student.id, courseId: course1.id },
    { studentId: student.id, courseId: course2.id },
    { studentId: student.id, courseId: course3.id },
    { studentId: student2.id, courseId: course1.id },
    { studentId: student2.id, courseId: course3.id },
    { studentId: student3.id, courseId: course3.id },
    { studentId: student3.id, courseId: course4.id },
  ];
  for (const e of enrollments) {
    await prisma.enrollment.create({ data: e });
  }
  console.log(`  共 ${enrollments.length} 条选课记录`);

  // ===================== 6. 考试 =====================
  console.log('\n--- 创建考试 ---');
  const now = new Date();
  const exam1 = await prisma.exam.create({
    data: {
      courseId: course1.id, title: '高等数学期中考试', description: '第1-4章内容', duration: 120, totalScore: 100,
      status: 'PUBLISHED',
      startTime: new Date(now - 7 * 86400000),
      endTime: new Date(now + 7 * 86400000),
    }
  });
  const exam2 = await prisma.exam.create({
    data: {
      courseId: course1.id, title: '高等数学期末考试', description: '全学期内容', duration: 150, totalScore: 100,
      status: 'PUBLISHED',
      startTime: new Date(now + 30 * 86400000),
      endTime: new Date(now + 37 * 86400000),
    }
  });
  const exam3 = await prisma.exam.create({
    data: {
      courseId: course2.id, title: '线性代数单元测验', description: '矩阵运算', duration: 60, totalScore: 100,
      status: 'PUBLISHED',
      startTime: new Date(now - 3 * 86400000),
      endTime: new Date(now + 10 * 86400000),
    }
  });
  const exam4 = await prisma.exam.create({
    data: {
      courseId: course3.id, title: '数据结构期中考试', description: '线性表与树', duration: 90, totalScore: 100,
      status: 'PUBLISHED',
      startTime: new Date(now - 1 * 86400000),
      endTime: new Date(now + 14 * 86400000),
    }
  });
  const exam5 = await prisma.exam.create({
    data: {
      courseId: course4.id, title: '有机化学小测', description: '烷烃与烯烃', duration: 45, totalScore: 100,
      status: 'PUBLISHED',
      startTime: new Date(now - 2 * 86400000),
      endTime: new Date(now + 5 * 86400000),
    }
  });
  const exam6 = await prisma.exam.create({
    data: {
      courseId: course3.id, title: '数据结构课后作业', description: '链表操作', duration: 60, totalScore: 100,
      status: 'DRAFT',
    }
  });
  console.log(`  高数期中(1), 高数期末(2), 线代测验(3), 数据结构期中(4), 有机小测(5), 数据结构作业(6)`);

  // ===================== 7. 试题 =====================
  console.log('\n--- 创建试题 ---');
  function choice(content, options, answer, score = 20) {
    return { type: 'CHOICE', content, options: JSON.stringify(options), correctAnswer: answer, score, sortOrder: 0 };
  }
  function judge(content, answer, score = 20) {
    return { type: 'JUDGE', content, correctAnswer: answer, score, sortOrder: 0 };
  }

  const questionsData = {
    [exam1.id]: [
      { ...choice('函数 f(x)=x² 的导数是？', ['2x', 'x²', '2', 'x'], 'A', 20), sortOrder: 0 },
      { ...choice('lim(x→0) sin(x)/x = ?', ['0', '1', '∞', '-1'], 'B', 20), sortOrder: 1 },
      { ...choice('∫2x dx = ?', ['x²+C', 'x²', '2x+C', 'x²+1'], 'A', 20), sortOrder: 2 },
      { ...judge('导数表示函数在某一点的变化率', '对', 20), sortOrder: 3 },
      { ...judge('定积分的结果一定大于0', '错', 20), sortOrder: 4 },
    ],
    [exam2.id]: [
      { ...choice('泰勒展开是将函数表示为？', ['幂级数', '三角级数', '指数级数', '对数级数'], 'A', 20), sortOrder: 0 },
      { ...choice('微分方程 y\'=y 的通解是？', ['y=Ce^x', 'y=e^x', 'y=Ce^{-x}', 'y=sin(x)'], 'A', 20), sortOrder: 1 },
      { ...choice('重积分中，先对x积分再对y积分，这个顺序叫做？', ['累次积分', '多重积分', '逐次积分', '顺序积分'], 'A', 20), sortOrder: 2 },
      { ...judge('格林公式描述了曲线积分与二重积分的关系', '对', 20), sortOrder: 3 },
      { ...judge('所有连续函数都可导', '错', 20), sortOrder: 4 },
    ],
    [exam3.id]: [
      { ...choice('矩阵 A 的逆矩阵记作？', ['A⁻¹', 'A^T', 'A^*', 'A²'], 'A', 20), sortOrder: 0 },
      { ...choice('行列式 |A| = 0 说明矩阵 A？', ['不可逆', '可逆', '正定', '对称'], 'A', 20), sortOrder: 1 },
      { ...choice('向量组的秩是指？', ['极大无关组中向量个数', '向量个数', '维数', '行数'], 'A', 20), sortOrder: 2 },
      { ...judge('两个矩阵相乘满足交换律', '错', 20), sortOrder: 3 },
      { ...judge('特征值之和等于矩阵的迹', '对', 20), sortOrder: 4 },
    ],
    [exam4.id]: [
      { ...choice('栈的特点是？', ['后进先出', '先进先出', '随机访问', '双端出入'], 'A', 20), sortOrder: 0 },
      { ...choice('二叉树的中序遍历顺序是？', ['左-根-右', '根-左-右', '左-右-根', '根-右-左'], 'A', 20), sortOrder: 1 },
      { ...choice('快速排序的平均时间复杂度是？', ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], 'A', 20), sortOrder: 2 },
      { ...judge('链表比数组更适合随机访问', '错', 20), sortOrder: 3 },
      { ...judge('哈希表的查找时间复杂度为O(1)', '对', 20), sortOrder: 4 },
    ],
    [exam5.id]: [
      { ...choice('烷烃的通式是？', ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙHₙ'], 'A', 20), sortOrder: 0 },
      { ...choice('乙烯使溴水褪色是发生了？', ['加成反应', '取代反应', '消去反应', '氧化反应'], 'A', 20), sortOrder: 1 },
      { ...choice('苯环上的亲电取代反应不包括？', ['加成', '硝化', '磺化', '卤化'], 'A', 20), sortOrder: 2 },
      { ...judge('甲烷是正四面体结构', '对', 20), sortOrder: 3 },
      { ...judge('所有有机化合物都含有氧元素', '错', 20), sortOrder: 4 },
    ],
    [exam6.id]: [
      { ...choice('单向链表的每个节点包含？', ['数据域和指针域', '只有数据', '数据域和两个指针域', '只有指针'], 'A', 20), sortOrder: 0 },
      { ...choice('在链表头部插入节点的时间复杂度是？', ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], 'A', 20), sortOrder: 1 },
      { ...choice('判断链表为空的条件是？', ['head === null', 'head.next === null', 'head.data === null', 'head.length === 0'], 'A', 20), sortOrder: 2 },
      { ...judge('链表的存储空间是连续的', '错', 20), sortOrder: 3 },
      { ...judge('双向链表可以反向遍历', '对', 20), sortOrder: 4 },
    ],
  };

  const allQuestions = {};
  for (const [examId, qs] of Object.entries(questionsData)) {
    const created = [];
    for (const q of qs) {
      const cq = await prisma.question.create({ data: { ...q, examId: Number(examId) } });
      created.push(cq);
    }
    allQuestions[examId] = created;
  }
  const totalQs = Object.values(allQuestions).flat().length;
  console.log(`  共 ${totalQs} 道试题`);

  // ===================== 8. 考试记录 & 答题详情 =====================
  console.log('\n--- 创建考试记录 ---');

  // student takes exam1 (高数期中) - fully graded, score=85
  const record1 = await prisma.examRecord.create({
    data: {
      examId: exam1.id, studentId: student.id, status: 'SUBMITTED',
      totalScoreEarned: 80, startedAt: new Date(now - 5 * 86400000),
      submittedAt: new Date(now - 5 * 86400000 + 3600000),
      answerDetails: {
        create: allQuestions[exam1.id].map((q, i) => ({
          questionId: q.id, studentId: student.id,
          answerContent: i === 0 ? 'A' : i === 1 ? 'B' : i === 2 ? 'A' : i === 3 ? '对' : '错',
          isCorrect: i !== 4,  // last one wrong
          scoreEarned: i !== 4 ? q.score : 0,
        }))
      }
    }
  });

  // student takes exam3 (线代测验) - fully correct, score=100
  const record2 = await prisma.examRecord.create({
    data: {
      examId: exam3.id, studentId: student.id, status: 'SUBMITTED',
      totalScoreEarned: 100, startedAt: new Date(now - 2 * 86400000),
      submittedAt: new Date(now - 2 * 86400000 + 1800000),
      answerDetails: {
        create: allQuestions[exam3.id].map(q => ({
          questionId: q.id, studentId: student.id,
          answerContent: q.sortOrder < 3 ? 'A' : q.sortOrder === 3 ? '错' : '对',
          isCorrect: true, scoreEarned: q.score,
        }))
      }
    }
  });

  // student2 takes exam1 (高数期中) - partially graded (pending subjective), score=60
  const record3 = await prisma.examRecord.create({
    data: {
      examId: exam1.id, studentId: student2.id, status: 'SUBMITTED',
      totalScoreEarned: 60, startedAt: new Date(now - 4 * 86400000),
      submittedAt: new Date(now - 4 * 86400000 + 2700000),
      answerDetails: {
        create: allQuestions[exam1.id].map((q, i) => ({
          questionId: q.id, studentId: student2.id,
          answerContent: i === 0 ? 'A' : i === 1 ? 'B' : i === 2 ? 'A' : i === 3 ? '对' : '错',
          isCorrect: i <= 2, scoreEarned: i <= 2 ? q.score : 0,
          // teacher flagged one answer for review
          ...(i === 1 ? { aiAnalysis: '答案正确，推理清晰' } : {}),
        }))
      }
    }
  });

  // student3 takes exam4 (数据结构期中) - pending teacher review
  const record4 = await prisma.examRecord.create({
    data: {
      examId: exam4.id, studentId: student3.id, status: 'SUBMITTED',
      totalScoreEarned: 40, startedAt: new Date(now - 1 * 86400000),
      submittedAt: new Date(now - 1 * 86400000 + 1500000),
      answerDetails: {
        create: allQuestions[exam4.id].map((q, i) => ({
          questionId: q.id, studentId: student3.id,
          answerContent: i === 0 ? 'A' : i === 1 ? 'A' : i === 2 ? 'A' : '对',
          isCorrect: i <= 1, scoreEarned: i <= 1 ? q.score : 0,
          teacherScore: null,  // pending review
          teacherComment: null,
        }))
      }
    }
  });

  console.log(`  李同学(高数期中80分, 线代测验100分), 王同学(高数期中60分), 陈同学(数据结构期中40分待批改)`);

  // ===================== 9. 公告 =====================
  console.log('\n--- 创建公告 ---');
  const ann1 = await prisma.announcement.create({
    data: { title: '新学期开学通知', content: '欢迎各位同学返校！新学期将于3月1日正式开始，请各位同学及时登录系统查看课程安排。', scope: 'ALL', isPinned: true, createdBy: admin.id }
  });
  const ann2 = await prisma.announcement.create({
    data: { title: '图书馆开放时间调整', content: '即日起，图书馆开放时间调整为 8:00-22:00，周末照常开放。', scope: 'ALL', createdBy: admin.id }
  });
  const ann3 = await prisma.announcement.create({
    data: { courseId: course1.id, title: '高等数学期中考试通知', content: '期中考试将于下周举行，请同学们做好准备，考试范围是第1-4章。', scope: 'COURSE', isPinned: true, createdBy: teacher.id }
  });
  const ann4 = await prisma.announcement.create({
    data: { courseId: course3.id, title: '数据结构实验课安排', content: '本周五的实验课改到周四下午2点，地点不变。', scope: 'COURSE', createdBy: teacher.id }
  });
  console.log(`  4 条公告`);

  // ===================== 10. 已读记录 =====================
  console.log('\n--- 创建已读记录 ---');
  await prisma.announcementRead.createMany({
    data: [
      { announcementId: ann1.id, userId: student.id },
      { announcementId: ann2.id, userId: student.id },
      { announcementId: ann1.id, userId: student2.id },
      { announcementId: ann3.id, userId: student.id },
    ]
  });
  console.log(`  4 条已读记录`);

  // ===================== 11. 私信 =====================
  console.log('\n--- 创建私信 ---');
  const msg1 = await prisma.message.create({
    data: { senderId: teacher.id, receiverId: student.id, content: '李同学，你的高等数学作业完成得不错，继续保持！' }
  });
  const msg2 = await prisma.message.create({
    data: { senderId: teacher.id, receiverId: student.id, content: '下周的期中考试准备好了吗？有问题随时问我。' }
  });
  const msg3 = await prisma.message.create({
    data: { senderId: student.id, receiverId: teacher.id, content: '张老师，关于线性代数第3章的习题，我有几个问题想请教您。' }
  });
  const msg4 = await prisma.message.create({
    data: { senderId: teacher2.id, receiverId: student3.id, content: '陈同学，本周有机化学实验报告请周五前提交。' }
  });
  console.log(`  4 条私信`);

  // ===================== 12. 知识库 =====================
  console.log('\n--- 创建知识库 ---');
  const kbItems = [
    { courseId: course1.id, title: '极限的定义与性质', content: '极限是微积分的基础概念，描述了函数在某一点附近的变化趋势...', status: 'COMPLETED', chunkCount: 3 },
    { courseId: course1.id, title: '导数公式表', content: '常见函数的导数：(xⁿ)′=nxⁿ⁻¹，(sin x)′=cos x，(cos x)′=-sin x...', status: 'COMPLETED', chunkCount: 2 },
    { courseId: course2.id, title: '矩阵的基本运算', content: '矩阵加法、数乘、乘法、转置等基本运算规则...', status: 'COMPLETED', chunkCount: 3 },
    { courseId: course2.id, title: '特征值与特征向量', content: '特征值和特征向量是线性代数中的重要概念...', status: 'COMPLETED', chunkCount: 2 },
    { courseId: course3.id, title: '链表操作详解', content: '单向链表、双向链表的插入、删除、查找操作...', status: 'COMPLETED', chunkCount: 4 },
    { courseId: course3.id, title: '排序算法比较', content: '冒泡排序、快速排序、归并排序的时间复杂度与空间复杂度分析...', status: 'COMPLETED', chunkCount: 3 },
    { courseId: course4.id, title: '官能团分类', content: '常见官能团：羟基(-OH)、羰基(C=O)、羧基(-COOH)等...', status: 'COMPLETED', chunkCount: 3 },
    { courseId: course4.id, title: '有机反应类型', content: '加成反应、取代反应、消去反应、氧化还原反应...', status: 'COMPLETED', chunkCount: 2 },
    { courseId: course1.id, title: '积分技巧', content: '分部积分法、换元积分法的使用场景与技巧...', status: 'PENDING', chunkCount: 0 },
  ];
  for (const kb of kbItems) {
    await prisma.knowledgeBaseItem.create({ data: kb });
  }
  console.log(`  9 个知识条目`);

  // ===================== 13. 文档 =====================
  console.log('\n--- 创建文档 ---');
  const docs = [
    { courseId: course1.id, fileName: '高数第一章_极限.pdf', fileType: 'PDF', fileSize: 2048000, fileUrl: '/uploads/math_ch1.pdf', uploadBy: teacher.id, downloadCount: 25 },
    { courseId: course1.id, fileName: '高数习题集.pdf', fileType: 'PDF', fileSize: 5120000, fileUrl: '/uploads/math_exercises.pdf', uploadBy: teacher.id, downloadCount: 42 },
    { courseId: course2.id, fileName: '线性代数讲义.pdf', fileType: 'PDF', fileSize: 1536000, fileUrl: '/uploads/linear_algebra.pdf', uploadBy: teacher.id, downloadCount: 18 },
    { courseId: course3.id, fileName: '数据结构课件.pptx', fileType: 'PPTX', fileSize: 8192000, fileUrl: '/uploads/ds_slides.pptx', uploadBy: teacher.id, downloadCount: 31 },
    { courseId: course3.id, fileName: '算法示例代码.zip', fileType: 'ZIP', fileSize: 102400, fileUrl: '/uploads/algo_code.zip', uploadBy: teacher.id, downloadCount: 15 },
    { courseId: course4.id, fileName: '有机化学实验指南.pdf', fileType: 'PDF', fileSize: 3072000, fileUrl: '/uploads/ochem_lab.pdf', uploadBy: teacher2.id, downloadCount: 9 },
  ];
  for (const d of docs) {
    await prisma.document.create({ data: d });
  }
  console.log(`  6 个文档`);

  // ===================== 14. 任务 =====================
  console.log('\n--- 创建任务 ---');
  await prisma.task.createMany({
    data: [
      { id: 'task-001', type: 'IMPORT_USERS', status: 'COMPLETED', progress: 100, message: '批量导入用户完成', result: '成功导入 50 名用户' },
      { id: 'task-002', type: 'KNOWLEDGE_BUILD', status: 'RUNNING', progress: 60, message: '正在构建知识库向量索引', estimatedTime: 120 },
      { id: 'task-003', type: 'AI_ANALYSIS', status: 'PENDING', progress: 0, message: '等待AI分析队列', estimatedTime: 60 },
    ]
  });
  console.log(`  3 个任务`);

  // ===================== 15. 统计 =====================
  console.log('\n--- 创建考试统计 ---');
  await prisma.statCourseExam.createMany({
    data: [
      { courseId: course1.id, examId: exam1.id, avgScore: 68.5, passRate: 0.72, maxScore: 100, minScore: 25, studentCount: 2, stdDeviation: 15.3 },
      { courseId: course3.id, examId: exam4.id, avgScore: 40, passRate: 0.33, maxScore: 40, minScore: 40, studentCount: 1, stdDeviation: 0 },
    ]
  });
  console.log(`  2 条考试统计`);

  // ===================== 16. 系统配置 =====================
  console.log('\n--- 创建系统配置 ---');
  await prisma.sysConfig.upsert({ where: { key: 'model_version' }, update: {}, create: { key: 'model_version', value: '1.0.0' } });
  await prisma.sysConfig.upsert({ where: { key: 'model_name' }, update: {}, create: { key: 'model_name', value: 'deepseek-chat' } });
  await prisma.sysConfig.upsert({ where: { key: 'system_name' }, update: {}, create: { key: 'system_name', value: 'SmartEdu 智慧教育平台' } });
  await prisma.sysConfig.upsert({ where: { key: 'semester' }, update: {}, create: { key: 'semester', value: '2025-2026学年第二学期' } });
  await prisma.sysConfig.upsert({ where: { key: 'max_upload_size_mb' }, update: {}, create: { key: 'max_upload_size_mb', value: '50' } });
  console.log(`  5 条系统配置`);

  // ===================== 17. 审计日志 =====================
  console.log('\n--- 创建审计日志 ---');
  await prisma.auditLog.createMany({
    data: [
      { traceId: 'trace-001', userId: admin.id, apiEndpoint: '/api/v1/auth/login', method: 'POST', responseCode: 200, executionMs: 45, riskScore: 0 },
      { traceId: 'trace-002', userId: teacher.id, apiEndpoint: '/api/v1/auth/login', method: 'POST', responseCode: 200, executionMs: 38, riskScore: 0 },
      { traceId: 'trace-003', userId: student.id, apiEndpoint: '/api/v1/auth/login', method: 'POST', responseCode: 200, executionMs: 42, riskScore: 0 },
      { traceId: 'trace-004', userId: null, apiEndpoint: '/api/v1/auth/register', method: 'POST', responseCode: 400, executionMs: 12, isAnomalous: true, riskScore: 60 },
      { traceId: 'trace-005', userId: admin.id, apiEndpoint: '/api/v1/admin/users', method: 'GET', responseCode: 200, executionMs: 15, riskScore: 0 },
    ]
  });
  console.log(`  5 条审计日志`);

  // ===================== 18. Prompt模板 =====================
  console.log('\n--- 创建Prompt模板 ---');
  await prisma.promptTemplate.createMany({
    data: [
      { sceneCode: 'exam_grading', version: '1.0', content: '请作为教师批改以下答案。题目：{question}，标准答案：{correctAnswer}，学生答案：{studentAnswer}。请给出评分和评语。', compatibleModels: 'deepseek-chat' },
      { sceneCode: 'knowledge_qa', version: '1.0', content: '基于以下知识库内容回答问题。知识库：{context}，问题：{question}。请用中文回答。', compatibleModels: 'deepseek-chat' },
      { sceneCode: 'study_advice', version: '1.0', content: '根据学生的学习数据给出学习建议。学生成绩：{grades}，课程：{course}。请给出具体可操作的建议。', compatibleModels: 'deepseek-chat' },
    ]
  });
  console.log(`  3 个Prompt模板`);

  // ===================== 总结 =====================
  console.log('\n========================================');
  console.log('✅ 种子数据填充完成！');
  console.log('========================================');
  console.log('\n📋 数据汇总:');
  const summaries = [
    ['User', 6], ['Course', 5], ['Enrollment', 7], ['Exam', 6],
    ['Question', 30], ['ExamRecord', 4], ['AnswerDetail', 20],
    ['Announcement', 4], ['AnnouncementRead', 4], ['Message', 4],
    ['KnowledgeBaseItem', 9], ['Document', 6], ['Task', 3],
    ['StatCourseExam', 2], ['SysConfig', 5], ['AuditLog', 5],
    ['PromptTemplate', 3],
  ];
  for (const [table, count] of summaries) {
    console.log(`  ${table.padEnd(18)} ${count}`);
  }

  console.log('\n🔑 登录账号:');
  console.log('  管理员: admin / admin123');
  console.log('  教师:   teacher / teacher123');
  console.log('  教师2:  teacher2 / teacher123');
  console.log('  学生:   student / student123');
  console.log('  学生2:  student2 / student123');
  console.log('  学生3:  student3 / student123');
}

main().catch(e => { console.error('❌ 失败:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
