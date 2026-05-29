# SmartEdu 前端功能清单

> 自动生成时间: $(date '+%Y-%m-%d %H:%M')
> 路由来源: `frontend/src/App.jsx`
> 组件来源: `frontend/src/pages/`

---

## 一、路由总览

| 路径 | 组件 | 角色 | 说明 |
|------|------|------|------|
| `/` | RootRedirect | ALL | 根路径自动跳转仪表盘 |
| `/login` | LoginPage | PUBLIC | 登录页 |
| `/register` | RegisterPage | PUBLIC | 注册页 |
| **教师端** | | | |
| `/teacher` | TeacherDashboard | TEACHER | 教师仪表盘 |
| `/teacher/courses` | TeacherDashboard | TEACHER | 课程管理（复用仪表盘） |
| `/teacher/knowledge-base` | TeacherKnowledgeBase | TEACHER | 知识库管理 |
| `/teacher/syllabus` | TeacherSyllabusGeneration | TEACHER | 教案生成 |
| `/teacher/exams` | TeacherExamGeneration | TEACHER | 考试管理 |
| `/teacher/grading` | TeacherGrading | TEACHER | 批改管理 |
| `/teacher/analytics` | TeacherLearningAnalytics | TEACHER | 学情分析 |
| `/teacher/announcements` | TeacherAnnouncements | TEACHER | 公告管理 |
| `/teacher/messages` | TeacherMessages | TEACHER | 消息中心 |
| **学生端** | | | |
| `/student` | StudentDashboard | STUDENT | 学生仪表盘 |
| `/student/courses` | StudentCourseCenter | STUDENT | 课程中心 |
| `/student/courses/:courseId` | StudentCourseDetail | STUDENT | 课程详情 |
| `/student/courses/:courseId/knowledge-graph` | StudentKnowledgeGraph | STUDENT | 知识图谱 |
| `/student/ai-assistant` | StudentAIAssistant | STUDENT | AI学习助手 |
| `/student/practice-assistant` | StudentPracticeAssistant | STUDENT | 实训助手 |
| `/student/exams` | StudentExamHall | STUDENT | 考试中心 |
| `/student/exams/:examId/take` | StudentExamTaking | STUDENT | 在线考试 |
| `/student/grades` | StudentGrades | STUDENT | 成绩查询 |
| `/student/grades/:examId` | StudentGradeDetail | STUDENT | 成绩详情 |
| `/student/wrong-questions` | StudentWrongQuestions | STUDENT | 错题本 |
| `/student/messages` | StudentMessages | STUDENT | 消息中心 |
| **管理端** | | | |
| `/admin` | AdminDashboard | ADMIN | 管理员仪表盘 |
| `/admin/users` | AdminUserManagement | ADMIN | 用户管理 |
| `/admin/compliance` | AdminComplianceMonitor | ADMIN | 合规监控 |
| `/admin/resources` | AdminResourceManagement | ADMIN | 资源管理 |
| `/admin/dashboard` | AdminSystemDashboard | ADMIN | 系统大屏 |
| `/admin/prompts` | AdminPromptTemplates | ADMIN | 提示词模板 |
| `*` | 404 Page | ALL | 404 兜底页 |

**路由缺口:**
- ❌ `/admin/monitor` — 未定义路由（前端 MonitorApi 存在但无路由）  
- ❌ `/teacher/knowledge` — 正确路径应为 `/teacher/knowledge-base`  
- ❌ `/teacher/students` — 未定义路由

---

## 二、教师端 (Teacher)

### /teacher — 教学控制面板 (Dashboard.jsx)

**功能点:**
- 📊 4 张统计卡片 (StatCard): 活跃学生数、平均分、待批改试卷、课程数
- 📋 最近课程列表 (Table): 课程名称、学生数、完成率
- 📈 知识点掌握情况图 (BarChart): 优秀/良好/需强化
- 🔔 最新公告列表
- ✅ 待办事项列表
- 🔄 加载态: Loading 组件; 错误态: EmptyState + 重试按钮
- ⚠️ 已知: /teacher/courses 路由复用了此组件(应为独立课程页)

**API 调用:**
- `GET /api/v1/teachers/dashboard` — courseApi.getTeacherDashboard()

---

### /teacher/knowledge-base — 知识库管理 (KnowledgeBase.jsx)

**功能点:**
- 📁 文件上传组件
- 📊 文档列表表格 (Table)
- 🏗️ "构建知识库" 按钮
- 📈 构建状态轮询
- 🔍 知识库搜索

**API 调用:**
- `POST /api/v1/knowledge/courses/{courseId}/documents` — 上传文档
- `GET /api/v1/knowledge/courses/{courseId}/documents` — 获取文档列表
- `POST /api/v1/knowledge/courses/{courseId}/build` — 构建知识库
- `GET /api/v1/knowledge/courses/{courseId}/status` — 构建状态

---

### /teacher/syllabus — 教案生成 (SyllabusGeneration.jsx)

**功能点:**
- 🎯 课程选择器 (Select)
- 📝 教学要求输入框 (TextArea)
- ⏱️ 学时期输入
- 🚀 "生成教学大纲" 按钮
- 🔄 异步任务轮询 (TaskPolling)
- 📄 结果展示: 教学目标、重难点、思政融入、教学安排表格

**API 调用:**
- `POST /api/v1/ai/syllabus/generate` — 异步生成
- `GET /api/v1/ai/syllabus/{syllabusId}` — 获取结果
- `GET /api/v1/tasks/{taskId}` — 轮询任务状态

---

### /teacher/exams — 考试管理 (ExamGeneration.jsx)

**功能点:**
- 🎯 课程选择器
- 📝 题型配置: 选择题(数量+分值)、判断题、主观题
- 📊 难度分布: 简单/中等/困难 百分比
- 📏 总分/时长设置
- 🚀 "生成试卷" 按钮
- 📄 结果预览: 题目列表、答案、解析

**API 调用:**
- `POST /api/v1/ai/exam/generate` — AI 生成试卷
- `POST /api/v1/exams` — 创建考试
- `POST /api/v1/exams/{examId}/publish` — 发布考试

---

### /teacher/grading — 批改管理 (Grading.jsx)

**功能点:**
- 📋 待批改试卷列表
- 👁️ 查看学生答卷
- 🤖 "AI 批改" 按钮 (主观题)
- ✏️ 手动修改评分
- 📢 "公布答案" 设置

**API 调用:**
- `GET /api/v1/exams/{examId}/submissions` — 答卷列表
- `POST /api/v1/exams/{examId}/ai-grade` — AI 批改
- `POST /api/v1/exams/{examId}/grade/{studentId}` — 提交评分

---

### /teacher/analytics — 学情分析 (LearningAnalytics.jsx)

**功能点:**
- 📊 基础统计: 平均分、最高分、及格率
- 📈 成绩分布直方图 (ECharts)
- 📋 错误率表格
- 🎯 能力雷达图
- 📝 "教学改进建议" 生成

**API 调用:**
- `GET /api/v1/exams/{examId}/analysis` — 考试分析
- `GET /api/v1/courses/{courseId}/exam-analysis` — 课程分析
- `POST /api/v1/ai/teaching-suggestion` — AI 建议

---

### /teacher/announcements — 公告管理 (Announcements.jsx)

**功能点:**
- 📝 "发布公告" 按钮: 标题、内容、接收范围
- 📋 公告列表 (Table): 每行有编辑/删除
- 🔔 公告可见性设置

**API 调用:**
- `GET /api/v1/courses/{courseId}/announcements`
- `POST /api/v1/courses/{courseId}/announcements`
- `DELETE /api/v1/courses/{courseId}/announcements/{id}`

---

### /teacher/messages — 消息中心 (Messages.jsx)

**功能点:**
- 💬 消息对话列表
- ✉️ 发送消息 (输入框 + 发送按钮)
- 📩 接收消息展示
- 🔵 未读消息标记

**API 调用:**
- `GET /api/v1/messages`
- `POST /api/v1/messages/send`
- `GET /api/v1/messages/conversation/{userId}`
- `GET /api/v1/messages/unread-count`

---

## 三、学生端 (Student)

### /student — 学习控制面板 (Dashboard.jsx)

**功能点:**
- 📊 4 张统计卡片: 已选课程数、总考试数、待考数、平均分
- 📈 各科成绩图表 (BarChart)
- 📋 最近课程列表
- 🔔 通知消息

**API 调用:**
- `GET /api/v1/students/{studentId}/dashboard`

---

### /student/courses — 课程中心 (CourseCenter.jsx)

**功能点:**
- 🔍 课程搜索
- 📋 课程卡片列表: 名称、学科、教师、进度
- ➕ "加入课程" 按钮
- 📚 "我的课程" 标签页

**API 调用:**
- `GET /api/v1/courses` — 课程列表
- `POST /api/v1/courses/{courseId}/enroll` — 加入课程

---

### /student/courses/:courseId — 课程详情 (CourseDetail.jsx)

**功能点:**
- 📋 课程信息展示
- 📁 学习资料列表: 下载按钮
- 📝 课程公告
- 📊 学习进度
- 🔗 跳转知识图谱

**API 调用:**
- `GET /api/v1/courses/{courseId}`
- `GET /api/v1/courses/{courseId}/materials`

---

### /student/courses/:courseId/knowledge-graph — 知识图谱 (KnowledgeGraph.jsx)

**功能点:**
- 🕸️ 知识图谱可视化 (Canvas/SVG)
- 🖱️ 点击节点查看详情
- 🔍 搜索知识点

**API 调用:**
- `GET /api/v1/courses/{courseId}/knowledge-graph`
- `GET /api/v1/courses/{courseId}/knowledge-base/graph`

---

### /student/ai-assistant — AI 学习助手 (AIAssistant.jsx)

**功能点:**
- 💬 对话式界面
- 📝 问题输入框
- 🔄 流式输出 (SSE)
- 📚 上下文: 基于课程知识库回答

**API 调用:**
- `GET /api/v1/ai/assistant/stream?courseId=&question=` — SSE 流式

---

### /student/practice-assistant — 实训助手 (PracticeAssistant.jsx)

**功能点:**
- 📝 错题分析
- 🤖 "AI 助学" 按钮
- 📊 错误原因 + 解题指导

**API 调用:**
- `POST /api/v1/ai/practice-assistant`

---

### /student/exams — 考试中心 (ExamHall.jsx)

**功能点:**
- 📋 可用考试列表
- ⏰ 考试倒计时
- 🚪 "进入考试" 按钮

**API 调用:**
- `GET /api/v1/exams` — 考试列表
- `GET /api/v1/students/{studentId}/exams`

---

### /student/exams/:examId/take — 在线考试 (ExamTaking.jsx)

**功能点:**
- 📝 题目展示: 选择题/判断题/主观题
- ✅ 选项选择
- 💾 自动保存 (定时触发)
- 📤 "提交试卷" 按钮
- ⏱️ 考试倒计时

**API 调用:**
- `GET /api/v1/exams/{examId}/paper` — 获取试卷
- `POST /api/v1/exams/{examId}/save` — 自动保存
- `POST /api/v1/exams/{examId}/submit` — 提交

---

### /student/grades — 成绩查询 (Grades.jsx)

**功能点:**
- 📋 成绩列表 (Table): 考试名称、分数、状态
- 📊 各科成绩对比
- 👁️ 查看详情链接

**API 调用:**
- `GET /api/v1/students/{studentId}/grades`

---

### /student/grades/:examId — 成绩详情 (GradeDetail.jsx)

**功能点:**
- 📊 每题得分展示
- 📈 班级排名
- 🤖 "AI 分析" 按钮
- 📝 教师评语

**API 调用:**
- `GET /api/v1/students/{studentId}/grades/{examId}`

---

### /student/wrong-questions — 错题本 (WrongQuestions.jsx)

**功能点:**
- 📋 错题列表 (Table)
- 🔄 "重新作答" 按钮
- 🤖 "AI 助学" 每道题
- 📊 错题统计

**API 调用:**
- `GET /api/v1/students/{studentId}/wrong-questions`
- `POST /api/v1/students/{studentId}/wrong-questions/{id}/retry`

---

### /student/messages — 消息中心 (Messages.jsx)

**功能点:**
- 💬 对话列表
- 🔵 未读标记
- ✉️ 消息收发

**API 调用:**
- `GET /api/v1/messages`
- `POST /api/v1/messages/send`

---

## 四、管理端 (Admin)

### /admin — 管理员仪表盘 (Dashboard.jsx)

**功能点:**
- 📊 系统概览统计卡片
- 📈 使用统计图表
- 👥 用户角色分布

---

### /admin/users — 用户管理 (UserManagement.jsx)

**功能点:**
- 📋 用户列表 (Table): 用户名、角色、状态
- ➕ "创建用户" 按钮: 表单弹窗
- 🔄 "启用/禁用" 切换
- 📤 "批量导入" (CSV)
- 🗑️ 删除用户

**API 调用:**
- `GET /api/v1/admin/users`
- `POST /api/v1/admin/users`
- `PUT /api/v1/admin/users/{id}/status`
- `POST /api/v1/admin/users/import`

---

### /admin/compliance — 合规监控 (ComplianceMonitor.jsx)

**功能点:**
- 📋 AI 内容审核看板
- 📊 异常行为报告
- 🔍 偏见检测
- 📄 政策文档管理

**API 调用:**
- `GET /api/v1/admin/compliance/ai-content`
- `GET /api/v1/admin/compliance/anomaly-reports`
- `GET /api/v1/admin/compliance/bias-reports`
- `GET /api/v1/admin/compliance/policy-documents`

---

### /admin/resources — 资源管理 (ResourceManagement.jsx)

**功能点:**
- 📋 资源列表 (Table)
- 📤 上传课件
- ✅ 审核通过/驳回
- 📊 各课程知识库统计
- 🧹 "清理空知识库" 按钮

**API 调用:**
- `GET /api/v1/admin/resources`
- `POST /api/v1/admin/resources/upload`
- `PUT /api/v1/admin/resources/{id}/approve`
- `PUT /api/v1/admin/resources/{id}/reject`

---

### /admin/dashboard — 系统大屏 (SystemDashboard.jsx)

**功能点:**
- 📊 系统基础数据: 总用户、教师、学生、课程数
- 📈 教师活跃趋势图
- 📈 学生活跃趋势图
- 📊 学习效果趋势图

---

### /admin/prompts — 提示词模板 (PromptTemplates.jsx)

**功能点:**
- 📋 模板列表 (Table): 场景名称、版本
- ✏️ 编辑模板
- 🔄 版本回滚
- 📊 模板评估

**API 调用:**
- `GET /api/v1/admin/prompt-templates`
- `POST /api/v1/admin/prompt-templates`
- `PUT /api/v1/admin/prompt-templates/{id}`
- `POST /api/v1/admin/prompt-templates/{id}/rollback`
- `POST /api/v1/admin/prompt-templates/{id}/evaluate`

---

## 五、通用组件 (components/)

| 组件 | 文件 | 用途 |
|------|------|------|
| AppLayout | components/layout/AppLayout.jsx | 全局布局(侧边栏+顶栏) |
| ProtectedRoute | components/common/ProtectedRoute.jsx | 角色权限路由守卫 |
| StatCard | components/common/StatCard.jsx | 仪表盘统计卡片 |
| Loading | components/common/Loading.jsx | 加载态 |
| EmptyState | components/common/EmptyState.jsx | 空数据/错误态+重试 |
| PageHeader | components/common/PageHeader.jsx | 页面标题栏 |
| ActionButton | components/common/ActionButton.jsx | 操作按钮 |
| BarChart | components/charts/BarChart.jsx | 柱状图 |
| LineChart | components/charts/LineChart.jsx | 折线图 |
| usePagination | hooks/usePagination.js | 分页hook |
| useTaskPolling | hooks/useTaskPolling.js | 异步任务轮询hook |
| useClosable | hooks/useClosable.js | 可关闭组件hook |
| useForm | hooks/useForm.js | 表单hook |
| useSSE | hooks/useSSE.js | SSE流式hook |
| useAuth | hooks/useAuth.js | 认证状态hook |

---

## 六、已知问题

| # | 严重度 | 问题 | 影响 | 文件 |
|---|--------|------|------|------|
| 1 | 🔴 阻断 | `EyeOutlined` 未导入 — JSX 中使用但 import 缺失 | 考试预览按钮点击后崩溃 | ExamGeneration.jsx:471 |
| 2 | 🟡 严重 | 消息发送 API 已被注释，用 setTimeout 模拟 | 消息功能完全不可用 | Messages.jsx:161 |
| 3 | 🟡 严重 | `dangerouslySetInnerHTML` 渲染 AI 大纲内容 | XSS 风险 | SyllabusGeneration.jsx:131 |
| 4 | 🟡 中等 | `/teacher/courses` 复用 Dashboard 组件 | 课程管理无独立页面 | App.jsx:108-111 |
| 5 | 🟡 中等 | "确认发布"按钮无事件处理 | 考试发布不可用 | ExamGeneration.jsx:534 |
| 6 | 🟢 低 | 未使用导入: PieChart, RangePicker | 代码冗余 | LearningAnalytics.jsx |
| 7 | 🟢 低 | `/admin/monitor` 路由未定义 | 监控页面 404 | App.jsx |
| 8 | 🟢 低 | `GRADING_STATUS_MAP.PARTIAL` 未使用 | 代码冗余 | Grading.jsx:30 |

