# SmartEdu 项目规格契约（完全版）

> 本文件是 3 个开发者并行开发的唯一参考标准。所有约定、字段、端点、类型全部写死在此。
> 不准个人随意变更，变更必须同步更新本文件。
>
> 后端技术栈: Express.js 4.21 + Prisma 5.22 + SQLite
> 前端技术栈: React 18 + Vite 6 + Ant Design 5
> AI 服务: Python FastAPI 独立服务
> 向量数据库: Milvus 2.4 (通过 Python 服务调用)

---

## 目录

1. [技术栈声明（版本锁定）](#1-技术栈声明版本锁定)
2. [项目结构](#2-项目结构)
3. [命名规范](#3-命名规范)
4. [数据库 Schema（全部 19 张表）](#4-数据库-schema全部-19-张表)
5. [API 完整规范](#5-api-完整规范)
6. [认证流程](#6-认证流程)
7. [前端路由](#7-前端路由)
8. [错误处理](#8-错误处理)
9. [AI 集成](#9-ai-集成)
10. [Milvus 集成](#10-milvus-集成)
11. [开发工作流](#11-开发工作流)

---

## 1. 技术栈声明（版本锁定）

### 1.1 后端 (Express.js)

| 组件 | 版本 | 用途 |
|------|------|------|
| Node.js | >= 18 LTS | 运行时 |
| express | 4.21.1 | HTTP 框架 | 使用 express-async-errors 捕获异步 handler 异常 |
| express-async-errors | ^3.1.1 | 异步错误处理 | 防止 async handler 崩溃进程 |
| @prisma/client | 5.22.0 | ORM |
| prisma (dev) | 5.22.0 | Schema 迁移 |
| sqlite3 | (bundled) | 数据库 |
| jsonwebtoken | 9.0.2 | JWT 签发/验证 |
| bcryptjs | 2.4.3 | 密码加密 |
| cors | 2.8.5 | CORS |
| dotenv | 16.4.5 | 环境变量 |
| multer | 1.4.5 | 文件上传 |
| uuid | 10.0.0 | UUID 生成 |
| nodemon (dev) | 3.1.7 | 热重载 |

### 1.2 前端 (React + Vite)

| 组件 | 版本 | 用途 |
|------|------|------|
| react | 18.3.1 | UI 框架 |
| react-dom | 18.3.1 | DOM 渲染 |
| react-router-dom | 6.28.0 | 路由 |
| axios | 1.7.7 | HTTP 客户端 |
| antd | 5.22.0 | UI 组件库 |
| @ant-design/icons | 5.5.1 | 图标库 |
| echarts | 5.5.1 | 图表 |
| echarts-for-react | 3.0.2 | React 图表封装 |
| dayjs | 1.11.13 | 日期处理 |
| react-quill | 2.0.0 | 富文本编辑器 |
| vite | 6.0.3 | 构建工具 |

### 1.3 AI 服务 (Python FastAPI)

| 组件 | 版本 | 用途 |
|------|------|------|
| Python | >= 3.10 | 运行时 |
| fastapi | 0.111.0 | HTTP 框架 |
| uvicorn | 0.29.0 | ASGI 服务器 |
| pydantic | 2.7.0 | 数据校验 |
| pymilvus | 2.4.0 | Milvus 向量数据库客户端 |
| httpx | 0.27.0 | HTTP 客户端 |
| sse-starlette | 2.0.0 | SSE 推送 |
| openai | 1.30.0 | DeepSeek API 兼容客户端 |
| pandas | 2.2.0 | 数据分析 |
| scikit-learn | 1.5.0 | 机器学习 |
| statsmodels | 0.14.1 | 统计模型 (ARIMA) |
| scipy | 1.13.0 | 科学计算 |
| numpy | 1.26.0 | 数值计算 |
| python-dotenv | 1.0.1 | 环境变量 |
| loguru | 0.7.2 | 日志 |

### 1.4 基础设施

| 组件 | 版本 | 用途 |
|------|------|------|
| Milvus | 2.4.x | 向量数据库 |
| etcd | 3.5.5 | Milvus 元数据存储 |
| MinIO | latest | Milvus 对象存储 |
| Redis | 7.x | 缓存/限流（生产环境） |

---

## 2. 项目结构

```
smart_edu_nodejs/
├── backend/                          # Express.js 后端 (全部后端 API)
│   ├── prisma/
│   │   ├── schema.prisma             # 数据库 Schema 定义 (17 张表)
│   │   ├── dev.db                    # SQLite 数据库文件 (gitignore)
│   │   └── seed.js                   # 种子数据脚本
│   ├── src/
│   │   ├── index.js                  # 入口: Express 应用初始化, 路由挂载
│   │   ├── db.js                       # Prisma Client 实例 (单独文件, 避免循环依赖)
│   │   ├── middleware/
│   │   │   └── auth.js                 # JWT 鉴权: verifyToken, roleGuard
│   │   ├── routes/
│   │   │   ├── auth.js               # 认证: 注册, 登录
│   │   │   ├── courses.js            # 课程 CRUD, 选课/退课
│   │   │   ├── exams.js              # 考试 CRUD, 提交答卷, 发布
│   │   │   ├── students.js           # 学生端: 仪表盘, 成绩, 错题
│   │   │   ├── teachers.js           # 教师端: 仪表盘, 课程列表, 学生列表
│   │   │   ├── announcements.js      # 公告管理
│   │   │   ├── messages.js           # 消息/对话
│   │   │   ├── knowledge.js          # 知识库: 文档上传, 构建状态
│   │   │   ├── admin.js              # 管理端: 用户, 资源, 合规, 大屏
│   │   │   ├── system.js             # 系统: 模型版本, 健康检查
│   │   │   ├── ai.js                 # AI: 大纲生成, 考试生成, 批改, 助手
│   │   │   ├── tasks.js              # 异步任务状态查询
│   │   │   ├── monitor.js            # 监控指标, 审计日志
│   │   │   ├── users.js              # 用户批量导入
│   │   │   ├── prompts.js            # 提示词模板管理 (管理员)
│   │   │   └── resources.js          # 课件资源管理 (管理员)
│   │   ├── services/
│   │   │   ├── aiService.js          # AI 服务封装: 调用 Python FastAPI
│   │   │   ├── taskService.js        # 异步任务管理 (SQLite 持久化)
│   │   │   ├── gradingService.js     # 智能批改逻辑
│   │   │   ├── syllabusService.js    # 教学大纲生成逻辑
│   │   │   ├── examGenService.js     # 考试生成逻辑
│   │   │   ├── statsService.js       # 学情统计/聚合
│   │   │   └── importService.js      # 批量导入服务
│   │   └── utils/
│   │       ├── response.js           # 统一响应格式化
│   │       ├── constants.js          # 常量: 角色, 状态枚举
│   │       └── dateUtils.js          # 日期工具
│   ├── uploads/                      # 上传文件存储目录 (gitignore)
│   ├── downloads/                    # 导出文件目录 (gitignore)
│   ├── package.json                  # "type": "module" (ES Module) ──── 必须添加，否则 import 报错
│   ├── package-lock.json
│   └── .env                          # 环境变量 (gitignore)
│
├── frontend/                         # React 前端 (保持不变)
│   ├── src/
│   │   ├── api/                      # API 封装 (已写好)
│   │   │   ├── client.js             # axios 实例, 拦截器
│   │   │   ├── authApi.js            # 认证 API
│   │   │   ├── courseApi.js          # 课程 API
│   │   │   ├── examApi.js            # 考试 API
│   │   │   ├── studentApi.js         # 学生端 API
│   │   │   ├── teacherApi.js         # 教师端 API
│   │   │   ├── announcementApi.js    # 公告 API
│   │   │   ├── messageApi.js         # 消息 API
│   │   │   ├── knowledgeApi.js       # 知识库 API
│   │   │   ├── aiApi.js              # AI 相关 API
│   │   │   ├── taskApi.js            # 任务状态 API
│   │   │   ├── userApi.js            # 用户管理 API
│   │   │   ├── complianceApi.js      # 合规监控 API
│   │   │   ├── resourceApi.js        # 资源管理 API
│   │   │   ├── promptApi.js          # 提示词模板 API
│   │   │   └── monitorApi.js         # 监控 API
│   │   ├── components/               # 共享组件 (已写好)
│   │   │   ├── common/               # 通用组件
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   ├── LoadingSpinner.jsx
│   │   │   │   ├── ErrorBoundary.jsx
│   │   │   │   └── EmptyState.jsx
│   │   │   ├── layout/               # 布局组件
│   │   │   │   └── AppLayout.jsx
│   │   │   └── charts/               # 图表组件
│   │   │       ├── BarChart.jsx
│   │   │       ├── PieChart.jsx
│   │   │       ├── RadarChart.jsx
│   │   │       ├── HeatmapChart.jsx
│   │   │       └── LineChart.jsx
│   │   ├── hooks/                    # 自定义 hooks
│   │   │   ├── useAuth.js
│   │   │   └── usePagination.js
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── auth/                 # 认证页面
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   └── RegisterPage.jsx
│   │   │   ├── teacher/              # 开发者 A
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Announcements.jsx
│   │   │   │   ├── KnowledgeBase.jsx
│   │   │   │   ├── SyllabusGeneration.jsx
│   │   │   │   ├── ExamGeneration.jsx
│   │   │   │   ├── Grading.jsx
│   │   │   │   ├── LearningAnalytics.jsx
│   │   │   │   ├── Messages.jsx
│   │   │   │   └── TeacherCourses.jsx
│   │   │   ├── student/              # 开发者 B
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── CourseCenter.jsx
│   │   │   │   ├── CourseDetail.jsx
│   │   │   │   ├── KnowledgeGraph.jsx
│   │   │   │   ├── AIAssistant.jsx
│   │   │   │   ├── PracticeAssistant.jsx
│   │   │   │   ├── ExamHall.jsx
│   │   │   │   ├── ExamTaking.jsx
│   │   │   │   ├── Grades.jsx
│   │   │   │   ├── GradeDetail.jsx
│   │   │   │   ├── WrongQuestions.jsx
│   │   │   │   └── Messages.jsx
│   │   │   └── admin/                # 开发者 C
│   │   │       ├── Dashboard.jsx
│   │   │       ├── UserManagement.jsx
│   │   │       ├── ComplianceMonitor.jsx
│   │   │       ├── ResourceManagement.jsx
│   │   │       ├── SystemDashboard.jsx
│   │   │       └── PromptTemplates.jsx
│   │   ├── styles/                   # 样式
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   ├── constants.js          # 常量定义
│   │   │   └── helpers.js            # 工具函数
│   │   ├── App.jsx                   # 路由定义 (已写好)
│   │   └── index.jsx                 # 入口 (已写好)
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── package-lock.json
│
├── python_services/                  # Python AI 服务 (独立部署)
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── deepseek_client.py        # DeepSeek API 调用 (支持流式)
│   │   ├── policy_agent.py           # 政策标准解读智能体
│   │   ├── industry_agent.py         # 产业信息解析智能体
│   │   └── security_agent.py         # 安全监控与偏见检测
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py                # Pydantic 数据模型
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── bge_embedding.py          # BGE 向量化
│   │   ├── milvus_client.py          # Milvus 客户端封装
│   │   └── logger.py                 # 日志配置
│   ├── main.py                       # FastAPI 入口
│   ├── requirements.txt              # 依赖
│   ├── Dockerfile
│   └── .dockerignore
│
├── docker-compose.yml                # Milvus + etcd + MinIO + Redis
├── Makefile
├── PROJECT_README.md
└── SPEC.md                           # 本文件
```

---

## 3. 命名规范

### 3.1 通用规则

- 全项目使用 **camelCase**
- 数据库字段: `courseName`, `teacherId`, `createdAt`
- API JSON 字段: `courseName`, `teacherId`, `createdAt`
- JavaScript 变量/函数: `getUserList`, `createExam`
- 文件/文件夹: `courseApi.js`, `studentRoutes.js`
- Prisma 模型名: PascalCase 单数 (`Course`, `ExamRecord`)
- 数据库表名: Prisma 自动处理, 模型名对应表名

### 3.2 命名对照表

| PRD 文档名 | 本系统名 | 说明 |
|-----------|---------|------|
| sys_user | User | 用户表 |
| biz_course | Course | 课程表 |
| biz_enrollment | Enrollment | 选课记录 |
| biz_exam | Exam | 考试表 |
| biz_question | Question | 题目表 |
| biz_exam_record | ExamRecord | 考试记录 |
| biz_answer_detail | AnswerDetail | 答题明细 |
| biz_document | Document | 文档资料 |
| biz_announcement | Announcement | 公告 |
| biz_message | Message | 消息 |
| biz_knowledge_base_item | KnowledgeBaseItem | 知识库条目 |
| stat_course_exam | StatCourseExam | 预聚合统计 |
| sys_prompt_template | PromptTemplate | 提示词模板 |
| biz_resource | Resource | 课件资源 |
| biz_policy_document | PolicyDocument | 政策文档 |
| biz_audit_log | AuditLog | 安全审计日志 |
| sys_config | SysConfig | 系统配置 |
| biz_announcement_read | AnnouncementRead | 公告已读记录 |
| async_task | Task | 异步任务 |

### 3.3 枚举值命名

```
角色:      STUDENT, TEACHER, ADMIN
课程状态:  ACTIVE, ARCHIVED
选课状态:  ACTIVE, DROPPED
考试状态:  DRAFT, PUBLISHED, FINISHED, GRADED
考试记录:  IN_PROGRESS, SUBMITTED, GRADED
题目类型:  CHOICE, JUDGE, FILL, ESSAY
知识库:    PENDING, PROCESSING, COMPLETED, FAILED
公告范围:  ALL, COURSE, GRADE
掌握状态:  MASTERED, NEED_REINFORCE
任务状态:  PENDING, PROCESSING, COMPLETED, FAILED
资源状态:  PENDING_REVIEW, APPROVED, REJECTED
```

---

## 4. 数据库 Schema（全部 19 张表）

### 4.1 User (用户)

| 字段名 | Prisma 类型 | SQLite 类型 | 必填 | 默认值 | 说明 |
|--------|------------|-------------|------|--------|------|
| id | Int @id @default(autoincrement()) | INTEGER | PK | AUTO | 主键 |
| username | String @unique | TEXT | Y | - | 登录名, 唯一索引 |
| password | String | TEXT | Y | - | bcrypt 哈希, 非 AES |
| role | String @default("STUDENT") | TEXT | Y | "STUDENT" | ENUM: STUDENT/TEACHER/ADMIN |
| name | String? | TEXT | N | NULL | 显示名 |
| email | String? | TEXT | N | NULL | 邮箱 |
| phone | String? | TEXT | N | NULL | 手机号 (管理端批量导入用) |
| status | Int @default(1) | INTEGER | Y | 1 | 1=启用, 0=禁用 |
| createdAt | DateTime @default(now()) | TEXT (ISO) | Y | now() | 创建时间 |
| updatedAt | DateTime @updatedAt | TEXT (ISO) | Y | auto | 更新时间 |

**关系:**
- 一对多 Course (teacherId)
- 一对多 Enrollment (studentId)
- 一对多 ExamRecord (studentId)
- 一对多 AnswerDetail (studentId)
- 一对多 Message (senderId, receiverId)

### 4.2 Course (课程)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| name | String | Y | - | 课程名称, 最长 100 字符 |
| subject | String? | N | NULL | 学科分类 |
| teacherId | Int | Y | - | FK -> User.id, 教师 |
| description | String? | N | NULL | 课程简介 (CLOB) |
| status | String @default("ACTIVE") | Y | "ACTIVE" | ACTIVE/ARCHIVED |
| courseCode | String? | N | NULL | 课程编号 (管理端) |
| createdAt | DateTime @default(now()) | Y | now() | 创建时间 |
| updatedAt | DateTime @updatedAt | Y | auto | 更新时间 |

**关系:**
- 多对一 User (teacherId)
- 一对多 Enrollment
- 一对多 Exam
- 一对多 Announcement
- 一对多 Document
- 一对多 KnowledgeBaseItem
- 一对多 StatCourseExam

### 4.3 Enrollment (选课)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| studentId | Int | Y | - | FK -> User.id |
| courseId | Int | Y | - | FK -> Course.id |
| status | String @default("ACTIVE") | Y | "ACTIVE" | ACTIVE/DROPPED |
| createdAt | DateTime @default(now()) | Y | now() | 选课时间 |

**唯一约束:** @@unique([studentId, courseId])

### 4.4 Exam (考试)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| courseId | Int | Y | - | FK -> Course.id |
| title | String | Y | - | 考试名称 |
| description | String? | N | NULL | 考试说明 |
| duration | Int @default(60) | Y | 60 | 分钟 |
| totalScore | Int @default(100) | Y | 100 | 总分 |
| status | String @default("DRAFT") | Y | "DRAFT" | DRAFT/PUBLISHED/FINISHED/GRADED |
| startTime | DateTime? | N | NULL | 考试开始时间 |
| endTime | DateTime? | N | NULL | 考试结束时间 |
| answerPublishTime | DateTime? | N | NULL | 答案公布时间 |
| showResultAfterFinish | Boolean @default(false) | N | false | 考后是否展示结果 |
| createdAt | DateTime @default(now()) | Y | now() | 创建时间 |
| updatedAt | DateTime @updatedAt | Y | auto | 更新时间 |

### 4.5 Question (题目)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| examId | Int | Y | - | FK -> Exam.id |
| type | String | Y | - | CHOICE/JUDGE/FILL/ESSAY |
| content | String | Y | - | 题目内容 (CLOB) |
| options | String? | N | NULL | JSON 字符串, 选择题选项 |
| correctAnswer | String | Y | - | 标准答案 |
| score | Int | Y | - | 分值 |
| sortOrder | Int @default(0) | N | 0 | 排序号 |

**options 格式 (选择题):**
```json
[
  { "label": "A", "text": "选项内容" },
  { "label": "B", "text": "选项内容" },
  { "label": "C", "text": "选项内容" },
  { "label": "D", "text": "选项内容" }
]
```

### 4.6 ExamRecord (考试记录)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| examId | Int | Y | - | FK -> Exam.id |
| studentId | Int | Y | - | FK -> User.id |
| status | String @default("IN_PROGRESS") | Y | "IN_PROGRESS" | IN_PROGRESS/SUBMITTED/GRADED |
| totalScoreEarned | Float @default(0) | Y | 0 | 总得分（含小数） |
| startedAt | DateTime @default(now()) | Y | now() | 开始时间 |
| submittedAt | DateTime? | N | NULL | 提交时间 |
| isTimeout | Boolean @default(false) | N | false | 是否超时提交 |

### 4.7 AnswerDetail (答题明细)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| examRecordId | Int | Y | - | FK -> ExamRecord.id |
| questionId | Int | Y | - | FK -> Question.id |
| studentId | Int | Y | - | FK -> User.id |
| answerContent | String? | N | NULL | 学生答案 (CLOB) |
| isCorrect | Boolean @default(false) | Y | false | 是否正确 |
| scoreEarned | Float @default(0) | Y | 0 | 得分（含小数，如 3.5） |
| aiAnalysis | String? | N | NULL | AI 分析/评语 (CLOB) |
| aiScore | Int? | N | NULL | AI 评分 (主观题 4 维) |
| teacherScore | Int? | N | NULL | 教师复核分数 |
| teacherComment | String? | N | NULL | 教师复核评语 |

> **架构决策:** 废弃独立错题本表, 错题本通过 `WHERE studentId=? AND isCorrect=false` 从本表过滤.

### 4.8 Document (文档资料)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| courseId | Int | Y | - | FK -> Course.id |
| fileName | String | Y | - | 文件名 |
| fileType | String? | N | NULL | MIME 类型 |
| fileSize | Int @default(0) | Y | 0 | 文件大小 (bytes) |
| fileUrl | String | Y | - | 文件路径/URL |
| uploadBy | Int | Y | - | FK -> User.id |
| downloadCount | Int @default(0) | N | 0 | 下载次数 |
| createdAt | DateTime @default(now()) | Y | now() | 上传时间 |

### 4.9 Announcement (公告)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| courseId | Int? | N | NULL | FK -> Course.id, NULL=全局公告 |
| title | String | Y | - | 公告标题 |
| content | String | Y | - | HTML 富文本内容 (CLOB) |
| scope | String @default("ALL") | Y | "ALL" | ALL/COURSE |
| isPinned | Boolean @default(false) | N | false | 是否置顶 |
| createdBy | Int | Y | - | FK -> User.id, 发布者 |
| createdAt | DateTime @default(now()) | Y | now() | 发布时间 |
| updatedAt | DateTime @updatedAt | Y | auto | 最后修改时间 |

### 4.10 Message (消息)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| senderId | Int | Y | - | FK -> User.id (sender) |
| receiverId | Int | Y | - | FK -> User.id (receiver) |
| courseId | Int? | N | NULL | 关联课程 (可选) |
| content | String | Y | - | 消息内容 |
| isRead | Int @default(0) | Y | 0 | 0=未读, 1=已读 |
| createdAt | DateTime @default(now()) | Y | now() | 发送时间 |

### 4.11 KnowledgeBaseItem (知识库条目)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| courseId | Int | Y | - | FK -> Course.id |
| title | String | Y | - | 知识库名称/文件名 |
| content | String? | N | NULL | 文本内容 (CLOB) |
| chunkCount | Int @default(0) | N | 0 | 分块数量 |
| status | String @default("PENDING") | Y | "PENDING" | PENDING/PROCESSING/COMPLETED/FAILED |
| createdAt | DateTime @default(now()) | Y | now() | 创建时间 |

### 4.12 AnnouncementRead (公告已读记录)

> 记录"谁读了哪条公告"，支持已读统计。

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| announcementId | Int | Y | - | FK -> Announcement.id |
| userId | Int | Y | - | FK -> User.id |
| readAt | DateTime @default(now()) | Y | now() | 读取时间 |

**索引**: @@unique([announcementId, userId])  — 一人一条已读记录

### 4.13 StatCourseExam (预聚合统计)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| courseId | Int | Y | - | FK -> Course.id |
| examId | Int | Y | - | FK -> Exam.id |
| avgScore | Float? | N | NULL | 平均分 |
| passRate | Float? | N | NULL | 及格率 (>=60分占比) |
| maxScore | Float? | N | NULL | 最高分 |
| minScore | Float? | N | NULL | 最低分 |
| studentCount | Int @default(0) | N | 0 | 参与人数 |
| stdDeviation | Float? | N | NULL | 标准差 |
| calcTime | DateTime @default(now()) | Y | now() | 统计时间 |

### 4.14 PromptTemplate (提示词模板)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| sceneCode | String | Y | - | 场景编码, 如 SYLLABUS_GEN, EXAM_GEN, GRADING, QA |
| version | String | Y | - | 版本号, 如 "v1.0", "v2.1" |
| content | String | Y | - | 模板内容 (CLOB) |
| compatibleModelVersions | String? | N | NULL | JSON 数组, 兼容的模型版本 ["deepseek-chat-1.0"] |
| changeNote | String? | N | NULL | 修改备注 |
| createdBy | Int? | N | NULL | 修改人 |
| createdAt | DateTime @default(now()) | Y | now() | 创建时间 |
| updatedAt | DateTime @updatedAt | Y | auto | 更新时间 |

**场景编码表:**

| sceneCode | 说明 |
|-----------|------|
| SYLLABUS_GEN | 教学大纲生成 |
| EXAM_GEN | 考试生成 |
| GRADING | 智能批改 |
| QA | AI 学习助手 |
| PRACTICE | 实训助手 |
| TEACHING_ADVICE | 教学建议生成 |

### 4.15 Resource (课件资源, 管理员平台级)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| title | String | Y | - | 资源标题 |
| author | String? | N | NULL | 作者 |
| subject | String? | N | NULL | 学科分类 |
| resourceType | String | Y | - | 教案/PPT/视频/文档 |
| fileUrl | String | Y | - | 文件路径 |
| fileName | String | Y | - | 文件名 |
| fileSize | Int @default(0) | Y | 0 | 文件大小 (bytes) |
| keywords | String? | N | NULL | 关键词, 逗号分隔 |
| grade | String? | N | NULL | 适用年级 |
| status | String @default("PENDING_REVIEW") | Y | "PENDING_REVIEW" | PENDING_REVIEW/APPROVED/REJECTED |
| reviewComment | String? | N | NULL | 审核意见 |
| uploadBy | Int | Y | - | FK -> User.id, 上传者 |
| downloadCount | Int @default(0) | N | 0 | 下载次数 |
| createdAt | DateTime @default(now()) | Y | now() | 上传时间 |
| updatedAt | DateTime @updatedAt | Y | auto | 更新时间 |

### 4.16 PolicyDocument (政策文档)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| title | String | Y | - | 文档标题 |
| fileType | String | Y | - | 文件格式: pdf/docx/txt/html |
| fileUrl | String | Y | - | 文件路径 |
| fileSize | Int @default(0) | Y | 0 | 文件大小 |
| status | String @default("PENDING") | Y | "PENDING" | PENDING/PROCESSING/COMPLETED/FAILED |
| tripleCount | Int @default(0) | N | 0 | 抽取的三元组数量 |
| uploadBy | Int | Y | - | FK -> User.id |
| createdAt | DateTime @default(now()) | Y | now() | 上传时间 |
| updatedAt | DateTime @updatedAt | Y | auto | 更新时间 |

### 4.17 AuditLog (安全审计日志)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| logId | String @unique | Y | - | UUID 唯一标识 |
| traceId | String? | N | NULL | 全链路追踪 ID |
| userId | Int? | N | NULL | 操作用户 ID |
| apiEndpoint | String | Y | - | 请求 API 路径 |
| method | String | Y | - | HTTP 方法 |
| responseCode | Int | Y | - | 业务状态码 |
| executionMs | Int | Y | - | 执行时长 (毫秒) |
| aiConfidence | Float? | N | NULL | AI 置信度 |
| riskScore | Int? | N | NULL | 风险评分 (0-100) |
| riskFactorDetails | String? | N | NULL | JSON, 风险因子详情 |
| isAnomalous | Boolean @default(false) | Y | false | 是否异常标记 |
| createdAt | DateTime @default(now()) | Y | now() | 记录时间 |

### 4.18 SysConfig (系统配置)

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | Int @id @default(autoincrement()) | PK | AUTO | 主键 |
| key | String @unique | Y | - | 配置键 |
| value | String | Y | - | 配置值 (JSON 或文本) |

**预定义配置键:**

| key | 默认值 | 说明 |
|-----|--------|------|
| model_version | "1.0.0" | 系统模型版本 |
| model_name | "deepseek-chat" | 当前 AI 模型 |
| deepseek_api_key | "" | DeepSeek API Key |
| deepseek_base_url | "https://api.deepseek.com" | DeepSeek API 地址 |
| chunk_max_chars | "500" | 知识库分块最大字符数 |
| chunk_overlap_chars | "50" | 分块重叠字符数 |
| ml_model | "BAAI/bge-small-zh-v1.5" | 向量模型 |
| vector_dimension | "512" | 向量维度 |

### 4.19 Task (异步任务)

> 任务持久化到 SQLite，进程重启不会丢失。应用启动时调用 recoverPendingTasks() 重置悬空任务。

| 字段名 | Prisma 类型 | 必填 | 默认值 | 说明 |
|--------|------------|------|--------|------|
| id | String @id | Y | - | 主键, 格式 "task-{type}-{timestamp}" |
| type | String | Y | - | 任务类型 (如 SYLLABUS_GENERATION, EXAM_GENERATION, KB_BUILD, AI_GRADE) |
| status | String @default("PENDING") | Y | "PENDING" | PENDING / PROCESSING / COMPLETED / FAILED |
| progress | Int @default(0) | N | 0 | 0-100 |
| message | String? | N | NULL | 状态描述信息 |
| result | String? | N | NULL | JSON, 任务完成后的结果数据 |
| estimatedTime | Int @default(30) | N | 30 | 预计耗时(秒) |
| createdAt | DateTime @default(now()) | Y | now() | 创建时间 |
| updatedAt | DateTime @updatedAt | Y | - | 更新时间 |

### 4.20 数据库索引清单

> 以下索引必须在 `prisma/schema.prisma` 中定义，否则数据量 >1 万后查询会变慢。

| 表名 | 索引字段 | 说明 |
|------|---------|------|
| AnswerDetail | [studentId, isCorrect] | 错题本查询 |
| Message | [receiverId, isRead] | 未读消息查询 |
| Exam | [courseId] | 课程下考试列表 |
| Announcement | [courseId] | 课程公告 |
| Document | [courseId] | 课程文档 |
| KnowledgeBaseItem | [courseId] | 知识库条目 |
| Question | [examId] | 试卷题目 |
| ExamRecord | [examId] | 考试记录 |
| ExamRecord | [studentId] | 学生考试历史 |

---

## 5. API 完整规范

### 5.0 通用规范

**Base URL:** `/api/v1`

**请求头:**
```
Content-Type: application/json
Authorization: Bearer <token>     (除登录/注册外必填)
```

**统一成功响应:**
```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

**统一错误响应:**
```json
{
  "code": 400,
  "message": "参数校验失败",
  "details": {
    "fieldName": "错误描述"
  }
}
```

**分页请求参数:**
| 参数 | 类型 | 必填 | 默认 | 说明 |
|------|------|------|------|------|
| page | number | N | 1 | 从 1 开始 |
| size | number | N | 20 | 最大 100 |
| sort | string | N | createdAt | 排序字段 |
| order | string | N | desc | asc/desc |

**分页响应结构:**
```json
{
  "code": 200,
  "data": {
    "content": [ ... ],
    "totalElements": 150,
    "totalPages": 8,
    "page": 1,
    "size": 20
  }
}
```

### 5.1 认证接口

#### POST /api/v1/auth/register

注册新用户

**请求体:**
```json
{
  "username": "student01",
  "password": "Passw0rd!",
  "name": "张三",
  "role": "STUDENT",
  "email": "zhangsan@example.com"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | Y | 登录名, 唯一, 3-50 字符 |
| password | string | Y | 至少 6 位 |
| name | string | N | 显示名, 默认=username |
| role | string | N | 默认 STUDENT, 可选 STUDENT/TEACHER（禁止公开注册 ADMIN，管理员只能由管理端创建） |
| email | string | N | 邮箱 |

**响应 201:**
```json
{
  "code": 201,
  "message": "created",
  "data": { "userId": 1002 }
}
```

**响应 400 (参数错误):**
```json
{
  "code": 400,
  "message": "参数校验失败",
  "details": { "username": "用户名已存在" }
}
```

#### POST /api/v1/auth/login

用户登录

**请求体:**
```json
{
  "username": "teacher01",
  "password": "Passw0rd!"
}
```

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "userId": 1001,
    "role": "TEACHER",
    "username": "teacher01",
    "name": "张老师",
    "expiresIn": 7200
  }
}
```

**响应 401:**
```json
{
  "code": 401,
  "message": "用户名或密码错误"
}
```

**响应 403 (账号禁用):**
```json
{
  "code": 403,
  "message": "账号已被禁用"
}
```

#### POST /api/v1/auth/refresh

刷新 Token（延长过期时间）

**请求头:** `Authorization: Bearer <当前token>`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "expiresIn": 7200
  }
}
```

#### POST /api/v1/auth/logout

登出（将当前 Token 加入黑名单，后续请求拒绝）

**请求头:** `Authorization: Bearer <当前token>`

**响应 200:**
```json
{
  "code": 200,
  "message": "success"
}
```

**黑名单实现说明:**
- 使用内存 Map 存储黑名单 Token（`Map<token, expiryTimestamp>`）
- 黑名单条目 TTL 与 Token 过期时间一致（7200 秒），到期自动清理
- JWT 验证中间件在校验 Token 签名通过后，再检查是否在黑名单中
- 应用重启后黑名单清空（Token 已签发的仍有效，安全性等价于 Session 重启）
- 生产环境可替换为 Redis（`SET token_blacklist:<jti> 1 EX 7200`）

### 5.2 课程接口

> ⚠️ 路由注册顺序不可改变（Express 按注册顺序匹配）:
> 1. `GET /api/v1/courses` (静态路径)
> 2. `GET /api/v1/courses/my` (字符串路径, 必须在 /:id 之前)
> 3. `GET /api/v1/courses/teacher/:teacherId` (带参数, 必须在 /:id 之前)
> 4. `GET /api/v1/courses/:id` (通用参数, 最后注册)
>
> 如果顺序写错会导 致 "my" 或 "teacher" 被当成课程 ID 返回 404.

#### GET /api/v1/courses

课程分页列表

**查询参数:** `page=1&size=20&keyword=人工智能&subject=计算机`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "courseId": 1,
        "courseName": "人工智能导论",
        "subject": "计算机",
        "teacherId": 1,
        "teacherName": "李教授",
        "studentCount": 45,
        "description": "...",
        "status": "ACTIVE",
        "createdAt": "2026-03-01T08:00:00.000Z"
      }
    ],
    "totalElements": 30,
    "totalPages": 2,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/courses/:id

课程详情

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "courseId": 1,
    "courseName": "人工智能导论",
    "subject": "计算机",
    "teacherId": 1,
    "teacherName": "李教授",
    "description": "...",
    "studentCount": 45,
    "status": "ACTIVE",
    "documents": [
      { "id": 1, "fileName": "ch1.pdf", "fileSize": 1024000, "createdAt": "..." }
    ],
    "exams": [
      { "examId": 1, "title": "期中考试", "status": "PUBLISHED", "createdAt": "..." }
    ],
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

#### POST /api/v1/courses

创建课程

**请求体:**
```json
{
  "name": "人工智能导论",
  "subject": "计算机",
  "description": "本课程介绍AI基本概念",
  "teacherId": 1
}
```

**响应 201:**
```json
{
  "code": 201,
  "data": { "courseId": 1 }
}
```

#### PUT /api/v1/courses/:id

更新课程

**请求体:**
```json
{
  "name": "人工智能导论（修订版）",
  "subject": "计算机",
  "description": "更新后的描述",
  "status": "ACTIVE"
}
```

**响应 200:**
```json
{
  "code": 200,
  "data": { "courseId": 1, "courseName": "人工智能导论（修订版）", ... }
}
```

#### DELETE /api/v1/courses/:id

归档/删除课程 (软删除, status=ARCHIVED)

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### GET /api/v1/courses/teacher/:teacherId
> ⚠️ 路由注册顺序：/my 必须在 /teacher/:teacherId 之前，/teacher/:teacherId 必须在 /:id 之前

教师的课程列表

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "courseId": 1,
      "courseName": "人工智能导论",
      "studentCount": 45,
      "examCount": 3,
      "status": "ACTIVE",
      "createdAt": "..."
    }
  ]
}
```

#### GET /api/v1/courses/my

当前用户的已选课程 (学生)

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "courseId": 1,
      "courseName": "人工智能导论",
      "teacherName": "李教授",
      "studentCount": 45,
      "status": "ACTIVE"
    }
  ]
}
```

#### POST /api/v1/courses/:id/enroll

加入课程

**请求体:** (无, 从 token 获取 studentId)

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

如果已加入: `{ "code": 200, "message": "already enrolled" }`

#### DELETE /api/v1/courses/:id/enroll

退出课程 (逻辑删除, status=DROPPED)

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### POST /api/v1/courses/:courseId/announcements

发布课程公告 (当在 courses 路由上下文时, 创建公告无需独立路由)

**请求体:**
```json
{
  "title": "期中考试安排通知",
  "content": "<p>期中考试定于...</p>",
  "scope": "ALL",
  "isPinned": true
}
```

**响应 201:**
```json
{
  "code": 201,
  "data": { "announcementId": 501 }
}
```

### 5.3 考试接口

#### GET /api/v1/exams

考试分页列表

**查询参数:** `page=1&size=20&courseId=1&status=PUBLISHED`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "examId": 1,
        "courseId": 1,
        "courseName": "人工智能导论",
        "title": "第一次月考",
        "duration": 60,
        "totalScore": 100,
        "status": "PUBLISHED",
        "questionCount": 10,
        "participantCount": 45,
        "startTime": "2026-05-01T08:00:00.000Z",
        "endTime": "2026-05-01T10:00:00.000Z",
        "createdAt": "2026-04-20T08:00:00.000Z"
      }
    ],
    "totalElements": 15,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/exams/course/:courseId

课程下的所有考试

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "examId": 1,
      "title": "第一次月考",
      "status": "PUBLISHED",
      "questionCount": 10,
      "duration": 60,
      "totalScore": 100,
      "startTime": "...",
      "endTime": "..."
    }
  ]
}
```

#### GET /api/v1/exams/:examId

考试详情 (含题目)

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "examId": 1,
    "courseId": 1,
    "courseName": "人工智能导论",
    "title": "第一次月考",
    "duration": 60,
    "totalScore": 100,
    "status": "PUBLISHED",
    "description": "考试说明",
    "startTime": "2026-05-01T08:00:00.000Z",
    "endTime": "2026-05-01T10:00:00.000Z",
    "questions": [
      {
        "questionId": 101,
        "type": "CHOICE",
        "content": "以下哪项属于监督学习算法？",
        "options": "[{\"label\":\"A\",\"text\":\"K-Means\"},{\"label\":\"B\",\"text\":\"决策树\"},{\"label\":\"C\",\"text\":\"PCA\"},{\"label\":\"D\",\"text\":\"Apriori\"}]",
        "score": 10,
        "sortOrder": 1
      }
    ]
  }
}
```

> **注意:** 返回的 questions 中**不包含** correctAnswer 字段 (学生端不可见, 通过独立接口控制公布).

#### POST /api/v1/exams

创建考试

**请求体:**
```json
{
  "courseId": 1,
  "title": "第一次月考",
  "description": "考察前3章内容",
  "duration": 60,
  "totalScore": 100,
  "startTime": "2026-05-01T08:00:00.000Z",
  "endTime": "2026-05-01T10:00:00.000Z",
  "questions": [
    { "type": "CHOICE", "content": "题目内容", "options": "[...]", "correctAnswer": "B", "score": 10, "sortOrder": 1 },
    { "type": "JUDGE", "content": "题目内容", "correctAnswer": "true", "score": 5, "sortOrder": 2 },
    { "type": "ESSAY", "content": "题目内容", "correctAnswer": "参考答案", "score": 20, "sortOrder": 3 }
  ]
}
```

**响应 201:**
```json
{
  "code": 201,
  "data": { "examId": 1 }
}
```

#### PUT /api/v1/exams/:examId

更新考试 (状态为 DRAFT 时可修改)

**请求体:** (同 POST 部分字段)

**响应 200:**
```json
{
  "code": 200,
  "data": { "examId": 1 }
}
```

#### POST /api/v1/exams/:examId/publish

发布考试

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### POST /api/v1/exams/:examId/submit

提交考试答卷

**请求体:**
```json
{
  "answers": {
    "101": "B",
    "102": "false",
    "103": "反向传播是一种...",
    "104": "答案内容..."
  }
}
```

> answers 的 key 是 questionId (string), value 是答案内容.

**响应 200 (仅客观题自动批改，主观题等待 AI 异步批改):**
```json
{
  "code": 200,
  "data": {
    "recordId": 501,
    "objectiveScore": 65,
    "subjectiveTotal": 35,
    "status": "SUBMITTED",
    "pendingSubjective": true
  }
}
```
> ⚠️ 客观题 (CHOICE/JUDGE) 提交时实时算出得分。主观题 (ESSAY) 等待 AI 批改，批改完成后通过 `POST /api/v1/teachers/grading/:examId/auto-grade` 更新总分。前端应显示 `客观题: 65分`，`主观题: 待批改`。

#### POST /api/v1/exams/:examId/save-progress

保存考试进度 (不提交, 每 30 秒自动调用)

**请求体:**
```json
{
  "answers": { "101": "B", "102": "false" }
}
```

**响应 200:**
```json
{ "code": 200, "message": "saved" }
```

#### GET /api/v1/exams/:examId/progress

获取考试保存进度

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "answers": { "101": "B", "102": "false" },
    "savedAt": "2026-05-01T08:30:00.000Z"
  }
}
```

#### GET /api/v1/exams/records

当前用户的考试记录

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "recordId": 501,
      "examId": 1,
      "examTitle": "第一次月考",
      "courseName": "人工智能导论",
      "status": "GRADED",
      "totalScoreEarned": 85,
      "totalScore": 100,
      "startedAt": "2026-05-01T08:00:00.000Z",
      "submittedAt": "2026-05-01T09:30:00.000Z"
    }
  ]
}
```

#### GET /api/v1/exams/records/:recordId

考试记录详情 (含每题得分)

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "recordId": 501,
    "examId": 1,
    "examTitle": "第一次月考",
    "courseName": "人工智能导论",
    "status": "GRADED",
    "totalScoreEarned": 85,
    "totalScore": 100,
    "startedAt": "...",
    "submittedAt": "...",
    "isTimeout": false,
    "answerDetails": [
      {
        "questionId": 101,
        "questionType": "CHOICE",
        "content": "题目内容",
        "options": "[...]",
        "myAnswer": "B",
        "correctAnswer": "C",
        "isCorrect": false,
        "scoreEarned": 0,
        "score": 10,
        "aiAnalysis": "你选择了B, 正确答案是C. B选项描述的是..."
      }
    ]
  }
}
```

> **权限控制:** correctAnswer 字段仅在教师设置了答案公布后对学生可见.

### 5.4 学生端接口

#### GET /api/v1/students/:studentId/dashboard

学生仪表盘

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "courseCount": 5,
    "totalExams": 12,
    "pendingExams": 2,
    "avgScore": 82.5,
    "recentCourses": [
      {
        "courseId": 1,
        "courseName": "人工智能导论",
        "teacherName": "李教授",
        "examCount": 3,
        "lastAccessTime": "2026-05-25T10:00:00.000Z"
      }
    ],
    "gradeDistribution": {
      "excellent": 3,
      "good": 5,
      "needsImprovement": 2
    },
    "recentAnnouncements": [
      {
        "announcementId": 1,
        "title": "考试通知",
        "createdAt": "2026-05-24T08:00:00.000Z"
      }
    ],
    "pendingTodos": [
      { "examId": 2, "examTitle": "第二次月考", "endTime": "2026-05-30T10:00:00.000Z" }
    ]
  }
}
```

#### GET /api/v1/students/:studentId/courses

已选课程

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "courseId": 1,
      "courseName": "人工智能导论",
      "teacherName": "李教授",
      "studentCount": 45,
      "progress": { "completedDocs": 3, "totalDocs": 10 },
      "lastAccessTime": "2026-05-25T10:00:00.000Z"
    }
  ]
}
```

#### GET /api/v1/students/:studentId/grades

成绩列表

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "recordId": 501,
      "examId": 1,
      "examTitle": "第一次月考",
      "courseName": "人工智能导论",
      "score": 85,
      "totalScore": 100,
      "submittedAt": "2026-05-01T09:30:00.000Z",
      "status": "GRADED"
    }
  ]
}
```

#### GET /api/v1/students/:studentId/exams

可用考试 (已发布且学生已选课程)

**查询参数:** `page=1&size=20`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "examId": 1,
        "examTitle": "第一次月考",
        "courseName": "人工智能导论",
        "duration": 60,
        "totalScore": 100,
        "startTime": "2026-05-01T08:00:00.000Z",
        "endTime": "2026-05-01T10:00:00.000Z",
        "status": "PUBLISHED",
        "submitted": false,
        "recordId": null
      }
    ],
    "totalElements": 3,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/students/:studentId/grade-analysis

成绩分析 (按课程分组)

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "courseId": 1,
      "courseName": "人工智能导论",
      "examCount": 3,
      "avgScore": 85,
      "maxScore": 95,
      "minScore": 72,
      "gradeLevel": "良好",
      "examRecords": [
        { "examTitle": "第一次月考", "score": 85, "totalScore": 100, "submittedAt": "..." },
        { "examTitle": "期中考试", "score": 92, "totalScore": 100, "submittedAt": "..." }
      ]
    }
  ]
}
```

#### GET /api/v1/students/:studentId/wrong-questions

错题本

**查询参数:** `courseId=1&page=1&size=20&questionType=CHOICE`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "questionId": 101,
        "examTitle": "第一次月考",
        "examId": 1,
        "courseId": 1,
        "questionType": "CHOICE",
        "content": "以下哪项属于...？",
        "options": "[{\"label\":\"A\",\"text\":\"...\"}]",
        "myAnswer": "B",
        "correctAnswer": "C",
        "score": 10,
        "masteryStatus": "NEED_REINFORCE",
        "errorCount": 2,
        "lastErrorTime": "2026-04-15T14:30:00.000Z"
      }
    ],
    "totalElements": 5,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

### 5.5 教师端接口

#### GET /api/v1/teachers/dashboard?teacherId=1

教师仪表盘

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "courseCount": 3,
    "activeStudentCount": 120,
    "avgScore": 78.5,
    "pendingGradingCount": 5,
    "recentCourses": [
      {
        "courseId": 1,
        "courseName": "人工智能导论",
        "studentCount": 45,
        "completionRate": 0.85,
        "lastUpdatedAt": "2026-05-25T10:00:00.000Z"
      }
    ],
    "knowledgeMastery": {
      "excellent": 0.4,
      "good": 0.35,
      "needsReinforce": 0.25
    },
    "recentAnnouncements": [],
    "pendingTodos": [
      { "type": "grading", "examId": 1, "examTitle": "第一次月考", "pendingCount": 5 },
      { "type": "publish", "examId": 3, "examTitle": "期末考试" }
    ]
  }
}
```

#### GET /api/v1/teachers/courses?teacherId=1

教授的课程

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "courseId": 1,
      "courseName": "人工智能导论",
      "studentCount": 45,
      "examCount": 3,
      "status": "ACTIVE"
    }
  ]
}
```

#### GET /api/v1/teachers/students?courseId=1&page=1&size=20

课程的学生列表

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "studentId": 2,
        "studentName": "张三",
        "username": "student01",
        "email": "zhangsan@example.com",
        "avgScore": 85,
        "examCount": 3,
        "joinedAt": "2026-03-01T08:00:00.000Z"
      }
    ],
    "totalElements": 45,
    "totalPages": 3,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/teachers/analytics/course/:courseId

课程学情分析

**查询参数:** `examId=1` (可选, 指定考试分析)

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "courseId": 1,
    "courseName": "人工智能导论",
    "overallStats": {
      "participantCount": 45,
      "avgScore": 78.5,
      "maxScore": 100,
      "minScore": 35,
      "passRate": 0.82,
      "stdDeviation": 12.3
    },
    "scoreDistribution": {
      "90-100": { "count": 5, "percentage": 11.1 },
      "80-89": { "count": 12, "percentage": 26.7 },
      "70-79": { "count": 15, "percentage": 33.3 },
      "60-69": { "count": 8, "percentage": 17.8 },
      "0-59": { "count": 5, "percentage": 11.1 }
    },
    "errorRateAnalysis": [
      {
        "questionId": 101,
        "questionType": "CHOICE",
        "content": "题目内容",
        "correctRate": 0.45,
        "errorCount": 25,
        "typicalErrors": [
          { "answer": "A", "count": 15, "percentage": 33.3 },
          { "answer": "B", "count": 8, "percentage": 17.8 }
        ]
      }
    ],
    "abilityRadar": {
      "dimensions": ["协议分析能力", "编程能力", "算法理解", "系统设计"],
      "scores": [78, 65, 82, 70]
    },
    "knowledgeHeatmap": {
      "knowledgePoints": ["神经网络", "决策树", "SVM", "聚类"],
      "exams": ["第一次月考", "期中考试"],
      "data": [
        [85, 72],
        [90, 88],
        [65, 70],
        [78, 82]
      ]
    },
    "scoreTrend": [
      { "examTitle": "第一次月考", "avgScore": 72, "examDate": "2026-04-01" },
      { "examTitle": "期中考试", "avgScore": 78, "examDate": "2026-05-01" }
    ]
  }
}
```

#### POST /api/v1/teachers/analytics/course/:courseId/teaching-advice

生成教学改进建议

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "taskId": "task-advice-1703011200000",
    "status": "PENDING"
  }
}
```

> 这是异步任务, 通过 GET /api/v1/tasks/:taskId 轮询结果.

#### POST /api/v1/teachers/grading/:examId/auto-grade

对某考试所有主观题进行 AI 智能批改

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "taskId": "task-grading-1703011200000",
    "status": "PENDING"
  }
}
```

> 异步任务. 完成后更新 AnswerDetail 中的 aiScore 和 aiAnalysis.

#### PUT /api/v1/teachers/grading/:examRecordId/questions/:questionId

对某道题进行教师手动复核（修改 AI 给出的分数和评语）

**请求体:**
```json
{
  "teacherScore": 8,
  "teacherComment": "回答基本正确，但缺少对拥塞控制的说明，扣2分"
}
```

**响应 200:**
```json
{
  "code": 200,
  "message": "success"
}
```

> 更新 AnswerDetail 表中对应记录的 teacherScore 和 teacherComment 字段。
> 教师手动评分后，该题的最终得分以 teacherScore 为准，取代 aiScore。

### 5.6 公告接口

#### GET /api/v1/announcements

全局公告列表

**查询参数:** `page=1&size=20&courseId=1`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "announcementId": 501,
        "courseId": 1,
        "courseName": "人工智能导论",
        "title": "期中考试安排通知",
        "content": "<p>期中考试定于...</p>",
        "scope": "ALL",
        "isPinned": true,
        "createdBy": 1,
        "authorName": "李教授",
        "readCount": 30,
        "totalCount": 45,
        "createdAt": "2026-05-24T08:00:00.000Z"
      }
    ],
    "totalElements": 10,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/announcements/course/:courseId

课程下的公告

**响应 200:** 同上 (content 过滤)

#### POST /api/v1/announcements

发布公告 (已在 course 路由中提供)

**请求体:**
```json
{
  "courseId": 1,
  "title": "通知标题",
  "content": "<p>通知内容</p>",
  "scope": "ALL",
  "isPinned": false
}
```

**响应 201:**
```json
{
  "code": 201,
  "data": { "announcementId": 501 }
}
```

#### PUT /api/v1/announcements/:id

编辑公告

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### DELETE /api/v1/announcements/:id

删除公告 (逻辑删除)

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### POST /api/v1/announcements/:id/read

标记公告已读

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

### 5.7 消息接口

#### GET /api/v1/messages

当前用户消息列表

**查询参数:** `page=1&size=20`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "messageId": 1,
        "senderId": 2,
        "senderName": "张三",
        "receiverId": 1,
        "content": "老师, 请问今天的作业...",
        "courseId": 1,
        "isRead": 0,
        "createdAt": "2026-05-26T10:00:00.000Z"
      }
    ],
    "totalElements": 50,
    "totalPages": 3,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/messages/conversation/:userId

与某用户的对话历史

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "messageId": 1,
      "senderId": 1,
      "receiverId": 2,
      "content": "你好",
      "createdAt": "..."
    },
    {
      "messageId": 2,
      "senderId": 2,
      "receiverId": 1,
      "content": "老师好",
      "createdAt": "..."
    }
  ]
}
```

#### POST /api/v1/messages/send

发送消息

**请求体:**
```json
{
  "receiverId": 2,
  "content": "请按时提交作业",
  "courseId": 1
}
```

**响应 200:**
```json
{
  "code": 200,
  "data": { "messageId": 3 }
}
```

#### GET /api/v1/messages/unread-count

未读消息数

**响应 200:**
```json
{
  "code": 200,
  "data": { "unreadCount": 5 }
}
```

#### POST /api/v1/messages/:id/read

标记消息已读

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

### 5.8 知识库接口

#### GET /api/v1/knowledge/courses/:courseId/documents

课程文档列表

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "fileName": "ch1_intro.pdf",
      "fileType": "application/pdf",
      "fileSize": 2048000,
      "fileUrl": "/uploads/course_1/ch1_intro.pdf",
      "uploadBy": 1,
      "uploaderName": "李教授",
      "downloadCount": 15,
      "createdAt": "2026-03-01T08:00:00.000Z"
    }
  ]
}
```

#### POST /api/v1/knowledge/courses/:courseId/documents

上传课程文档

**Content-Type:** `multipart/form-data`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | Y | PDF/DOCX/TXT/HTML 文件 |

**响应 201:**
```json
{
  "code": 201,
  "data": {
    "documentId": 1,
    "fileName": "ch1_intro.pdf",
    "fileSize": 2048000,
    "fileUrl": "/uploads/course_1/ch1_intro.pdf"
  }
}
```

#### DELETE /api/v1/knowledge/documents/:id

删除文档

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### POST /api/v1/knowledge/courses/:courseId/build

触发生成课程知识库 (异步任务)

**响应 202:**
```json
{
  "code": 202,
  "data": {
    "taskId": "task-kb-build-1703011200000",
    "status": "PENDING"
  }
}
```

#### GET /api/v1/knowledge/courses/:courseId/status

课程知识库状态

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "status": "COMPLETED",
    "chunkCount": 150,
    "documentCount": 5,
    "lastBuildTime": "2026-05-25T10:00:00.000Z"
  }
}
```

### 5.9 AI 接口

#### POST /api/v1/ai/syllabus/generate

教学大纲生成 (异步)

**请求体:**
```json
{
  "courseId": 1,
  "requirements": "重点讲解机器学习算法，兼顾伦理教育",
  "hours": 48
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | number | Y | 目标课程 ID |
| requirements | string | Y | 教学要求描述 |
| hours | number | Y | 总学时数, 1学时=45分钟 |

**响应 202:**
```json
{
  "code": 202,
  "data": {
    "taskId": "task-syllabus-1703011200000",
    "status": "PENDING",
    "estimatedTime": 25
  }
}
```

#### POST /api/v1/ai/exam/generate

考试自动生成 (异步)

**请求体:**
```json
{
  "courseId": 1,
  "title": "第一次月考",
  "totalScore": 100,
  "duration": 60,
  "questionTypes": {
    "CHOICE": { "count": 10, "scorePerQuestion": 5 },
    "JUDGE": { "count": 5, "scorePerQuestion": 4 },
    "FILL": { "count": 3, "scorePerQuestion": 5 },
    "ESSAY": { "count": 2, "scorePerQuestion": 10 }
  },
  "difficultyDistribution": {
    "easy": 0.3,
    "medium": 0.5,
    "hard": 0.2
  },
  "specialRequirements": "重点考察第3-5章内容"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | number | Y | 课程 ID |
| title | string | Y | 考试名称 |
| totalScore | number | Y | 总分, 需等于各题型分值之和 |
| duration | number | Y | 考试时长 (分钟) |
| questionTypes | object | Y | 题型配置 |
| difficultyDistribution | object | Y | 难度分布, 百分比之和=100% |
| specialRequirements | string | N | 特殊要求 |

**响应 202:**
```json
{
  "code": 202,
  "data": {
    "taskId": "task-exam-gen-1703011200000",
    "status": "PENDING",
    "estimatedTime": 30
  }
}
```

#### GET /api/v1/ai/assistant/stream

AI 学习助手流式问答 (SSE)

**查询参数:**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | number | Y | 课程 ID |
| question | string | Y | 问题内容 |
| sessionId | string | N | 对话 Session ID (续传对话) |

**请求头:**
```
Accept: text/event-stream
Last-Event-ID: evt-00042           (断连重连时携带)
```

**响应 (SSE 流):**
```
event: message
id: evt-00040
data: {"type":"text","content":"反向"}

event: message
id: evt-00041
data: {"type":"text","content":"传播是"}

event: message
id: evt-00042
data: {"type":"text","content":"一种..."}

event: done
id: evt-00043
data: {"type":"complete","fullText":"反向传播是一种...","timestamp":"2026-05-26T10:00:05Z"}
```

**SSE 断连重试规范:**
1. 客户端检测到 SSE 断开后, 必须携带 `Last-Event-ID` 重连
2. 服务端维护 5 分钟内的事件的缓冲队列（v1.0 为简单透传模式，缓冲队列为后续优化项）
3. 心跳间隔 10 秒
4. 乱序消息客户端缓存等待, 按 event_id 顺序拼接
5. 超过 5 秒未收到消息, 显示 "网络较差，正在努力加载..."

#### POST /api/v1/ai/practice-assistant

实训助手 (针对具体题目)

**请求体:**
```json
{
  "questionId": 101,
  "examId": 2001,
  "studentId": 1002
}
```

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "analysis": "您的答案在第二部推导中出现了混淆...",
    "guidance": "建议复习3.2节中关于梯度下降的步骤...",
    "similarTopics": [
      {"title": "梯度下降变体", "content": "..."}
    ]
  }
}
```

#### POST /api/v1/ai/grading/:examRecordId

对某学生的考试进行 AI 批改

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "taskId": "task-grading-record-1703011200000",
    "status": "PENDING"
  }
}
```

### 5.10 异步任务接口

#### GET /api/v1/tasks/:taskId

查询异步任务状态

**请求头:**
```
If-Modified-Since: 2026-05-26T10:00:00.000Z
```

**响应 200 (任务状态变化):**
```json
{
  "code": 200,
  "data": {
    "taskId": "task-syllabus-1703011200000",
    "type": "SYLLABUS_GENERATION",
    "status": "COMPLETED",
    "progress": 100,
    "result": {
      "syllabusHtml": "<html>...</html>",
      "syllabusId": 1
    },
    "message": "生成完成",
    "createdAt": "2026-05-26T10:00:00.000Z",
    "updatedAt": "2026-05-26T10:00:30.000Z"
  }
}
```

**响应 304 (任务状态未变化):**
```
(空响应体, HTTP 304)
```

**响应 202 (任务进行中):**
```json
{
  "code": 202,
  "data": {
    "taskId": "task-syllabus-1703011200000",
    "type": "SYLLABUS_GENERATION",
    "status": "PROCESSING",
    "progress": 65,
    "message": "AI生成中...",
    "createdAt": "2026-05-26T10:00:00.000Z",
    "updatedAt": "2026-05-26T10:00:15.000Z"
  }
}
```

**任务类型枚举:**

| type | 说明 |
|------|------|
| SYLLABUS_GENERATION | 教学大纲生成 |
| EXAM_GENERATION | 考试生成 |
| KNOWLEDGE_BUILD | 知识库构建 |
| AUTO_GRADING | 智能批改 |
| TEACHING_ADVICE | 教学建议生成 |
| POLICY_EXTRACT | 政策文档解析 |

**任务状态枚举:**

| status | 说明 |
|--------|------|
| PENDING | 等待处理 |
| PROCESSING | 处理中 |
| COMPLETED | 已完成 |
| FAILED | 失败 |

### 5.11 管理端接口

所有管理端接口需要 `ADMIN` 角色.

#### GET /api/v1/admin/dashboard

管理端大屏核心指标

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "totalUsers": 1000,
    "teacherCount": 50,
    "studentCount": 950,
    "todayActiveUsers": 200,
    "todayNewUsers": 10,
    "totalCourses": 30,
    "todayNewCourses": 2,
    "avgStudentsPerCourse": 33,
    "totalDocuments": 150,
    "totalChunks": 5000,
    "todayNewDocuments": 3,
    "aiCallCount": 125678,
    "aiCallByType": {
      "syllabus": 1200,
      "examGen": 800,
      "grading": 5000,
      "qa": 118678
    },
    "avgResponseTime": 1.35,
    "errorRate": 0.023,
    "aiAvgConfidence": 0.87,
    "knowledgeQueryP99Latency": 85,
    "cpuUsage": 0.45,
    "memoryUsage": 0.62,
    "diskUsage": 0.35,
    "milvusStorageUsage": "2.5GB",
    "milvusQueryQps": 150
  }
}
```

#### GET /api/v1/admin/users

用户管理列表

**查询参数:** `page=1&size=20&role=TEACHER&status=1&keyword=张`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "userId": 1,
        "username": "teacher01",
        "name": "张老师",
        "role": "TEACHER",
        "email": "zhang@example.com",
        "status": 1,
        "createdAt": "2026-01-01T08:00:00.000Z",
        "lastLoginAt": "2026-05-26T08:00:00.000Z",
        "courseCount": 3
      }
    ],
    "totalElements": 50,
    "totalPages": 3,
    "page": 1,
    "size": 20
  }
}
```

#### POST /api/v1/admin/users

新增用户

**请求体:**
```json
{
  "username": "newteacher",
  "password": "Teacher123!",
  "name": "新老师",
  "role": "TEACHER",
  "email": "new@example.com"
}
```

**响应 201:**
```json
{
  "code": 201,
  "data": { "userId": 1003 }
}
```

#### PUT /api/v1/admin/users/:id

更新用户

**请求体:**
```json
{
  "name": "新名字",
  "email": "new@example.com",
  "status": 1
}
```

> 注意: username 和 role 不可修改.

#### PUT /api/v1/admin/users/:id/status

启用/禁用用户

**请求体:**
```json
{ "status": 0 }
```

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### POST /api/v1/admin/users/import

批量导入用户

**Content-Type:** `multipart/form-data`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | Y | CSV 或 Excel 文件 |
| fieldMapping | string | N | JSON 字段映射配置 |

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "totalCount": 100,
    "successCount": 95,
    "failCount": 5,
    "errors": [
      { "row": 3, "reason": "学号已存在" },
      { "row": 5, "reason": "角色无效" }
    ],
    "errorReportUrl": "/downloads/import_errors_20260526.csv"
  }
}
```

#### GET /api/v1/admin/resources

课件资源列表

**查询参数:** `page=1&size=20&status=PENDING_REVIEW&subject=计算机`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "resourceId": 1,
        "title": "神经网络PPT",
        "author": "李教授",
        "subject": "计算机",
        "resourceType": "PPT",
        "fileUrl": "/uploads/resources/ppt1.pptx",
        "fileSize": 5120000,
        "keywords": "神经网络,深度学习",
        "grade": "大三",
        "status": "PENDING_REVIEW",
        "uploadBy": 1,
        "uploaderName": "李教授",
        "downloadCount": 0,
        "createdAt": "2026-05-25T08:00:00.000Z"
      }
    ],
    "totalElements": 20,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### POST /api/v1/admin/resources

上传课件资源

**Content-Type:** `multipart/form-data`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | Y | 文件 |
| title | string | Y | 资源标题 |
| author | string | N | 作者 |
| subject | string | N | 学科 |
| resourceType | string | Y | 教案/PPT/视频/文档 |
| keywords | string | N | 关键词, 逗号分隔 |
| grade | string | N | 适用年级 |

**响应 201:**
```json
{
  "code": 201,
  "data": { "resourceId": 1 }
}
```

#### PUT /api/v1/admin/resources/:id/review

审核资源

**请求体:**
```json
{
  "status": "APPROVED",
  "reviewComment": "内容合规, 通过"
}
```

**响应 200:**
```json
{ "code": 200, "message": "success" }
```

#### GET /api/v1/admin/prompt-templates

提示词模板列表

**查询参数:** `page=1&size=20&sceneCode=SYLLABUS_GEN`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "templateId": 1,
        "sceneCode": "SYLLABUS_GEN",
        "sceneName": "教学大纲生成",
        "version": "v2.1",
        "content": "你是教育专家...",
        "compatibleModelVersions": "[\"deepseek-chat-1.0\",\"deepseek-coder\"]",
        "changeNote": "优化了思政点提取",
        "createdBy": 1,
        "createdAt": "2026-05-01T08:00:00.000Z",
        "updatedAt": "2026-05-25T08:00:00.000Z"
      }
    ],
    "totalElements": 6,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### POST /api/v1/admin/prompt-templates

创建/更新模板

**请求体:**
```json
{
  "sceneCode": "SYLLABUS_GEN",
  "content": "你是教育专家, 请按照以下要求生成教学大纲...",
  "changeNote": "初始版本",
  "compatibleModelVersions": "[\"deepseek-chat-1.0\"]"
}
```

> 每次保存自动自增版本号 (v1.0, v1.1, ...)

**响应 201:**
```json
{
  "code": 201,
  "data": { "templateId": 1, "version": "v1.0" }
}
```

#### POST /api/v1/admin/prompt-templates/:templateId/rollback

回滚模板 (校验兼容性)

**请求体:**
```json
{
  "targetVersion": "v2.1",
  "forceConfirm": true
}
```

**响应 200 (兼容):**
```json
{
  "code": 200,
  "data": {
    "templateId": 5,
    "version": "v2.1",
    "compatibilityStatus": "COMPATIBLE"
  }
}
```

**响应 200 (不兼容, 需要二次确认):**
```json
{
  "code": 200,
  "data": {
    "templateId": 5,
    "version": "v2.1",
    "compatibilityStatus": "INCOMPATIBLE",
    "warning": "该模板未经当前模型版本(deepseek-chat-2.0)验证，生成效果可能异常",
    "requiresConfirmation": true
  }
}
```

#### GET /api/v1/admin/compliance/ai-content

AI 内容审核列表

**查询参数:** `page=1&size=20&reviewStatus=PENDING`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "logId": 9001,
        "contentPreview": "生成的答案中包含了...",
        "source": "AI_ASSISTANT",
        "sourceLabel": "AI学习助手",
        "triggeredAt": "2026-05-26T09:15:22.000Z",
        "confidence": 0.25,
        "reviewStatus": "PENDING",
        "reviewedBy": null,
        "reviewComment": null,
        "reviewedAt": null
      }
    ],
    "totalElements": 15,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### POST /api/v1/admin/compliance/ai-content/:id/review

审核 AI 内容

**请求体:**
```json
{
  "reviewStatus": "APPROVED",
  "reviewComment": "内容正常"
}
```

#### GET /api/v1/admin/compliance/anomaly-reports

异常行为报告

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "reportId": 1,
        "userId": 1002,
        "eventType": "API_HIGH_FREQUENCY",
        "riskScore": 85,
        "riskLevel": "HIGH",
        "detail": "5分钟内API调用超限",
        "factors": {
          "behaviorFrequency": { "value": 0.9, "weight": 0.4, "contribution": 0.36 },
          "ipReputation": { "value": 1.0, "weight": 0.3, "contribution": 0.3 },
          "timeAnomaly": { "value": 0.5, "weight": 0.2, "contribution": 0.1 },
          "deviceFingerprint": { "value": 0.9, "weight": 0.1, "contribution": 0.09 }
        },
        "isHandled": false,
        "timestamp": "2026-05-26T09:15:22.000Z"
      }
    ],
    "totalElements": 5,
    "totalPages": 1,
    "page": 1,
    "size": 20
  }
}
```

#### GET /api/v1/admin/compliance/bias-reports

偏见检测报告

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "dimension": "gender",
      "groups": [
        { "groupName": "男", "groupSize": 200, "meanScore": 78.5 },
        { "groupName": "女", "groupSize": 180, "meanScore": 82.3 }
      ],
      "dMean": 3.8,
      "fStatistic": 4.5,
      "pValue": 0.034,
      "isSignificant": true,
      "requiresReview": true
    }
  ]
}
```

#### GET /api/v1/admin/compliance/policy-documents

政策文档列表

**响应 200:**
```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "title": "教育强国建设规划纲要",
      "fileType": "pdf",
      "fileSize": 2048000,
      "status": "COMPLETED",
      "tripleCount": 25,
      "uploadBy": 1,
      "uploaderName": "管理员",
      "createdAt": "2026-05-01T08:00:00.000Z"
    }
  ]
}
```

#### POST /api/v1/admin/compliance/policy-documents

上传政策文档

**Content-Type:** `multipart/form-data`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | Y | 政策文档 |
| title | string | Y | 文档标题 |

**响应 201:**
```json
{
  "code": 201,
  "data": {
    "documentId": 1,
    "taskId": "task-policy-extract-1703011200000",
    "status": "PENDING"
  }
}
```

### 5.12 监控 & 审计

#### GET /api/v1/monitor/metrics

监控指标

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "apiCallCount": 125678,
    "avgResponseTime": 1.35,
    "errorRate": 0.023,
    "aiAvgConfidence": 0.87,
    "knowledgeQueryP99Latency": 85,
    "activeUsersLast24h": 350,
    "totalErrors24h": 25
  }
}
```

#### GET /api/v1/audit/logs

审计日志查询

**查询参数:** `page=1&size=50&type=RISK_WARNING&startDate=2026-05-01&endDate=2026-05-26`

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "content": [
      {
        "logId": 9001,
        "traceId": "uuid-a3b4c5d6",
        "userId": 1002,
        "username": "student01",
        "type": "RISK_WARNING",
        "riskScore": 85,
        "detail": "5分钟内API调用超限",
        "timestamp": "2026-05-26T09:15:22.000Z"
      }
    ],
    "totalElements": 320,
    "totalPages": 7,
    "page": 1,
    "size": 50
  }
}
```

#### POST /api/v1/audit/logs/export

导出审计日志

**请求体:**
```json
{
  "format": "CSV",
  "type": "RISK_WARNING",
  "startDate": "2026-05-01",
  "endDate": "2026-05-26"
}
```

**响应 200:** (文件流下载)

### 5.13 系统接口

#### GET /api/v1/system/model/version

当前模型版本

**响应 200:**
```json
{
  "code": 200,
  "data": {
    "version": "1.0.0",
    "model": "deepseek-chat",
    "status": "active",
    "compatibleTemplates": ["v1.0", "v2.0", "v2.1"]
  }
}
```

#### GET /actuator/health

健康检查

**响应 200:**
```json
{
  "status": "UP",
  "database": "connected",
  "aiService": "available",
  "milvus": "connected"
}
```

### 5.14 文件下载

#### GET /uploads/:path

静态文件下载 (由 express.static 提供)

**响应:** 文件流

---

## 6. 认证流程

### 6.1 JWT 令牌

**算法:** HS256
**Secret:** 环境变量 `JWT_SECRET`, 默认 `smart-edu-dev-secret-key-2026`
**过期时间:** 2 小时 (7200 秒)
**Payload:**
```json
{
  "id": 1,
  "role": "TEACHER",
  "username": "teacher01",
  "iat": 1700000000,
  "exp": 1700007200
}
```

### 6.2 Token 生成

在 `src/middleware/auth.js` 中的 `generateToken(user)`:
```javascript
jwt.sign(
  { id: user.id, role: user.role, username: user.username },
  JWT_SECRET,
  { expiresIn: '2h' }
);
```

### 6.3 Token 验证

`authMiddleware` 中间件:
1. 从 `Authorization: Bearer <token>` 提取 token
2. 验证签名和过期时间
3. 将解码后的 payload 存入 `req.user`
4. 如果无 token 或无效, 返回 401

### 6.4 角色控制

`roleMiddleware('TEACHER', 'ADMIN')` 中间件:
- 检查 `req.user.role` 是否在允许的角色列表中
- 如果不在, 返回 403

### 6.5 权限矩阵

| 端点 | 认证 | 角色 | 说明 |
|------|------|------|------|
| POST /api/v1/auth/register | N | - | 公开 |
| POST /api/v1/auth/login | N | - | 公开 |
| GET /api/v1/courses | N | - | 公开浏览 |
| GET /api/v1/courses/:id | N | - | 公开浏览 |
| POST /api/v1/courses | Y | TEACHER/ADMIN | 创建课程 |
| PUT/DELETE /api/v1/courses/:id | Y | TEACHER/ADMIN | 修改课程 |
| POST /api/v1/courses/:id/enroll | Y | STUDENT | 选课 |
| GET /api/v1/students/* | Y | STUDENT | 学生端 |
| GET /api/v1/teachers/* | Y | TEACHER | 教师端 |
| GET/POST /api/v1/admin/* | Y | ADMIN | 管理端 |
| POST /api/v1/ai/* | Y | TEACHER/STUDENT | AI 功能 |
| POST /api/v1/ai/syllabus/generate | Y | TEACHER | 大纲生成 |
| POST /api/v1/ai/exam/generate | Y | TEACHER | 考试生成 |
| GET /api/v1/ai/assistant/stream | Y | STUDENT | AI 助手 (SSE) |

### 6.6 安全规则

1. 密码使用 bcrypt (10 rounds), 不在数据库存储明文
2. Token 过期后需重新登录
3. 账号被禁用后 (status=0), 登录返回 403
4. 教师只能操作自己创建的课程的数据
5. 学生只能查看已加入课程的数据
6. 管理员拥有全部权限

---

## 7. 前端路由

| 路径 | 组件文件 | 开发者 | 说明 |
|------|---------|--------|------|
| `/login` | `pages/auth/LoginPage.jsx` | 已有 | 登录页 |
| `/register` | `pages/auth/RegisterPage.jsx` | 已有 | 注册页 |
| `/` | `App.jsx` RootRedirect | 已有 | 按角色跳转 |
| `/teacher` | `pages/teacher/Dashboard.jsx` | A | 教师仪表盘 |
| `/teacher/courses` | `pages/teacher/TeacherCourses.jsx` | A | 教师课程管理 |
| `/teacher/knowledge-base` | `pages/teacher/KnowledgeBase.jsx` | A | 知识库管理 |
| `/teacher/syllabus` | `pages/teacher/SyllabusGeneration.jsx` | A | 教学大纲生成 |
| `/teacher/exams` | `pages/teacher/ExamGeneration.jsx` | A | 考试生成与管理 |
| `/teacher/grading` | `pages/teacher/Grading.jsx` | A | 智能批改 |
| `/teacher/analytics` | `pages/teacher/LearningAnalytics.jsx` | A | 学情分析 |
| `/teacher/announcements` | `pages/teacher/Announcements.jsx` | A | 公告管理 |
| `/teacher/messages` | `pages/teacher/Messages.jsx` | A | 师生互动 |
| `/student` | `pages/student/Dashboard.jsx` | B | 学习仪表盘 |
| `/student/courses` | `pages/student/CourseCenter.jsx` | B | 课程中心 |
| `/student/courses/:courseId` | `pages/student/CourseDetail.jsx` | B | 课程详情 |
| `/student/courses/:courseId/knowledge-graph` | `pages/student/KnowledgeGraph.jsx` | B | 知识图谱 |
| `/student/ai-assistant` | `pages/student/AIAssistant.jsx` | B | AI 学习助手 |
| `/student/practice-assistant` | `pages/student/PracticeAssistant.jsx` | B | 实训助手 |
| `/student/exams` | `pages/student/ExamHall.jsx` | B | 考试中心 |
| `/student/exams/:examId/take` | `pages/student/ExamTaking.jsx` | B | 答题页面 |
| `/student/grades` | `pages/student/Grades.jsx` | B | 成绩中心 |
| `/student/grades/:examId` | `pages/student/GradeDetail.jsx` | B | 成绩详情 |
| `/student/wrong-questions` | `pages/student/WrongQuestions.jsx` | B | 错题本 |
| `/student/messages` | `pages/student/Messages.jsx` | B | 消息中心 |
| `/admin` | `pages/admin/Dashboard.jsx` | C | 管理仪表盘 |
| `/admin/users` | `pages/admin/UserManagement.jsx` | C | 用户管理 |
| `/admin/compliance` | `pages/admin/ComplianceMonitor.jsx` | C | 合规监控 |
| `/admin/resources` | `pages/admin/ResourceManagement.jsx` | C | 课件资源 |
| `/admin/dashboard` | `pages/admin/SystemDashboard.jsx` | C | 系统大屏 |
| `/admin/prompts` | `pages/admin/PromptTemplates.jsx` | C | 提示词模板 |

---

## 8. 错误处理

### 8.1 统一错误响应格式

```json
{
  "code": 400,
  "message": "人类可读的错误描述",
  "details": {
    "fieldName": "字段级错误描述",
    "anotherField": "另一个错误"
  }
}
```

### 8.2 HTTP 状态码速查

| 状态码 | 含义 | 使用场景 |
|--------|------|---------|
| 200 | OK | 请求成功 |
| 201 | Created | 资源创建成功 |
| 202 | Accepted | 异步任务已接受 |
| 304 | Not Modified | 条件查询命中缓存 |
| 400 | Bad Request | 参数校验失败 |
| 401 | Unauthorized | 未登录/Token无效/过期 |
| 403 | Forbidden | 权限不足/账号禁用 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突 (如用户名已存在) |
| 429 | Too Many Requests | 请求频率超限 |
| 500 | Internal Server Error | 服务器内部错误 |
| 503 | Service Unavailable | AI服务不可用 |

### 8.3 错误处理中间件

`src/middleware/errorHandler.js` 应捕获所有未处理的异常并返回:
```javascript
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    code: status,
    message: err.message || '服务器内部错误',
    details: err.details || undefined
  });
});
```

### 8.4 前端 API 错误处理

在 `src/api/client.js` 的 axios 拦截器中统一处理:
```javascript
// 响应拦截
response => {
  if (response.data.code >= 400) {
    // 显示错误通知
    message.error(response.data.message);
    return Promise.reject(response.data);
  }
  return response.data;
}
```

---

## 9. AI 集成

### 9.1 架构总览

```
┌─────────────────────┐      HTTP/REST      ┌──────────────────────┐
│                     │ ◄────────────────── │                      │
│  Express.js 后端    │                     │  Python FastAPI      │
│  (端口 8080)        │ ──────────────────► │  (端口 5000)         │
│                     │    SSE 流式响应      │                      │
│  src/services/      │                     │  /api/deepseek/chat  │
│    aiService.js     │                     │  /api/deepseek/chat/stream
│                     │                     │  /api/policy/extract │
└─────────────────────┘                     │  /api/industry/extract
        │                                   │  /api/security/detect
        │ (异步任务管理)                     └──────────────────────┘
        ▼                                              │
┌─────────────────────┐                                │ (pymilvus)
│  Database-Backed     │                                ▼
│  Task Queue (Prisma Task model)              │                     ┌──────────────────────┐
│                     │                     │  Milvus 向量数据库   │
│  taskService.js     │                     │  (端口 19530)        │
└─────────────────────┘                     │                      │
                                            │  policy_knowledge    │
                                            │  industry_knowledge  │
                                            │  course_{id}_knowl.  │
                                            └──────────────────────┘
```

### 9.2 Express 调用 Python 服务

所有 AI 调用通过 `src/services/aiService.js` 代理, 不直接调用 DeepSeek API.

```javascript
// aiService.js
import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';

export async function callDeepSeek(messages, stream = false) {
  if (stream) {
    return `${AI_SERVICE_URL}/api/deepseek/chat/stream`;
  }
  const res = await axios.post(`${AI_SERVICE_URL}/api/deepseek/chat`, {
    messages, temperature: 0.7, max_tokens: 4096, stream: false
  });
  return res.data.content;
}

export async function callPolicyExtract(content, fileType = 'txt') {
  const res = await axios.post(`${AI_SERVICE_URL}/api/policy/extract`, {
    content, file_type: fileType
  });
  return res.data;
}

export async function callIndustryExtract(content) {
  const res = await axios.post(`${AI_SERVICE_URL}/api/industry/extract`, {
    content
  });
  return res.data;
}

export async function callSecurityDetect(type, data) {
  const res = await axios.post(`${AI_SERVICE_URL}/api/security/detect`, {
    type, data
  });
  return res.data;
}
```

### 9.3 SSE (Server-Sent Events) 流程

**AI 学习助手 SSE 流 (GET /api/v1/ai/assistant/stream):**

1. Express 收到请求, 验证权限和课程访问权
2. Express 向 Python `/api/deepseek/chat/stream` 发送请求
3. Express 将 Python 返回的 SSE 流透传给前端
4. 前端按 event_id 顺序拼接文本块

```javascript
// Express SSE 透传 + 心跳保活
router.get('/assistant/stream', authMiddleware, async (req, res) => {
  const { courseId, question } = req.query;
  // 验证权限...
  
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  
  // 心跳保活：每10秒发送注释行，防止代理超时断开
  const heartbeat = setInterval(() => {
    res.write(':heartbeat\n\n');
  }, 10000);
  
  // 客户端断开时清理资源
  req.on('close', () => {
    clearInterval(heartbeat);
  });
  
  try {
    const pythonUrl = `${AI_SERVICE_URL}/api/deepseek/chat/stream`;
    const response = await fetch(pythonUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: promptTemplate },
          { role: 'user', content: question }
        ],
        stream: true
      })
    });
    
    const reader = response.body.getReader();
    let eventId = 0;
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = new TextDecoder().decode(value);
      const paddedId = String(++eventId).padStart(5, '0');
      res.write(`event: message\nid: evt-${paddedId}\ndata: ${chunk}\n\n`);
    }
    
    const doneId = String(++eventId).padStart(5, '0');
    res.write(`event: done\nid: evt-${doneId}\ndata: {"type":"complete","fullText":"...","timestamp":"${new Date().toISOString()}"}\n\n`);
  } catch (err) {
    res.write(`event: error\ndata: {"type":"error","message":"${err.message}"}\n\n`);
  } finally {
    clearInterval(heartbeat);
    res.end();
  }
});

```

### 9.4 异步任务流程

**大纲生成 / 考试生成:**

1. 教师提交生成请求
2. Express 创建任务 (taskService.createTask), 返回 taskId
3. Express 异步调用 Python AI 服务
4. 前端轮询 `GET /api/v1/tasks/:taskId` (每 2 秒, 带 If-Modified-Since)
5. Python 返回结果后, Express 更新任务状态为 COMPLETED
6. 前端下一次轮询时获取到完成数据

```javascript
// taskService.js (数据库持久化任务管理器)
// 任务存储在 SQLite 中，进程重启不会丢失
import { prisma } from '../db.js';

export async function createTask(type, estimatedTime = 30) {
  const task = await prisma.task.create({
    data: {
      id: `task-${type.toLowerCase()}-${Date.now()}`,
      type,
      status: 'PENDING',
      estimatedTime
    }
  });
  // 异步执行（不等待）
  executeTask(task.id);
  return task.id;
}

export async function getTask(taskId) {
  return await prisma.task.findUnique({ where: { id: taskId } });
}

async function executeTask(taskId) {
  try {
    await prisma.task.update({ where: { id: taskId }, data: { status: 'PROCESSING', progress: 10 } });
    
    // 实际业务逻辑由各模块注入，此处仅做状态流转 demo
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return;
    
    // 模拟进度
    await prisma.task.update({ where: { id: taskId }, data: { progress: 50, message: '处理中...' } });
    // ... 具体业务逻辑由调起方实现
    
    await prisma.task.update({ where: { id: taskId }, data: { status: 'COMPLETED', progress: 100, message: '完成' } });
  } catch (err) {
    await prisma.task.update({ where: { id: taskId }, data: { status: 'FAILED', message: err.message } });
  }
}

export async function recoverPendingTasks() {
  // 应用启动时，恢复所有 PENDING/PROCESSING 任务为 FAILED
  await prisma.task.updateMany({
    where: { status: { in: ['PENDING', 'PROCESSING'] } },
    data: { status: 'FAILED', message: '服务重启，任务已终止' }
  });
}
```

> ⚠️ 应用启动时必须调用 recoverPendingTasks()，防止重启后悬空任务。

### 9.5 DeepSeek API 调用

Python 服务通过 `openai` SDK (兼容模式) 调用 DeepSeek API:

```python
# agents/deepseek_client.py
from openai import AsyncOpenAI

client = AsyncOpenAI(
    api_key=os.getenv("DEEPSEEK_API_KEY"),
    base_url=os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
)

async def chat(messages, temperature=0.7, max_tokens=4096):
    response = await client.chat.completions.create(
        model="deepseek-chat",
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
        stream=False
    )
    return response.choices[0].message.content

async def chat_stream(messages, temperature=0.7, max_tokens=4096):
    stream = await client.chat.completions.create(
        model="deepseek-chat",
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
        stream=True
    )
    async for chunk in stream:
        if chunk.choices[0].delta.content:
            yield chunk.choices[0].delta.content
```

### 9.6 限流

分布式限流 (生产环境需要 Redis):
- 键: `ratelimit:api:{userId}:{endpoint}`
- 限制: 50 次 / 5 分钟
- 策略: Redis INCR + EXPIRE
- 超限时返回 429

开发环境使用简单内存计数限流.

---

## 10. Milvus 集成

### 10.1 架构

Express.js 后端**不直接**调用 Milvus. 所有向量数据库操作通过 Python FastAPI 服务代理.

### 10.2 Milvus Collection 设计

| Collection 名 | 用途 | 向量维度 | 索引类型 | 距离度量 |
|--------------|------|---------|---------|---------|
| policy_knowledge | 政策标准与培养方案知识库 | 512 | IVF_FLAT | COSINE |
| industry_knowledge | 产业信息与热点事件知识库 | 512 | IVF_FLAT | COSINE |
| course_{courseId} | 课程专属知识库 (每课程独立) | 512 | IVF_FLAT | COSINE |

### 10.3 Schema

```python
# utils/milvus_client.py
from pymilvus import Collection, CollectionSchema, FieldSchema, DataType

schema = CollectionSchema([
    FieldSchema(name="id", dtype=DataType.INT64, is_primary=True, auto_id=True),
    FieldSchema(name="embedding", dtype=DataType.FLOAT_VECTOR, dim=512),
    FieldSchema(name="text_chunk", dtype=DataType.VARCHAR, max_length=65535),
    FieldSchema(name="source_doc_id", dtype=DataType.VARCHAR, max_length=255),
    FieldSchema(name="chunk_index", dtype=DataType.INT32),
    FieldSchema(name="metadata", dtype=DataType.JSON),
])
```

### 10.4 BGE 向量化

```python
# utils/bge_embedding.py
from sentence_transformers import SentenceTransformer

class BGEEmbedding:
    def __init__(self, model_name="BAAI/bge-small-zh-v1.5"):
        self.model = SentenceTransformer(model_name)
    
    def embed(self, text: str) -> list:
        return self.model.encode(text).tolist()
    
    def embed_batch(self, texts: list) -> list:
        return self.model.encode(texts, normalize_embeddings=True).tolist()
```

### 10.5 知识库构建流程

1. 教师上传文档 → Express 存储文件, 创建 Document 记录
2. Express 调用 Python `POST /api/policy/extract` 或内部构建逻辑
3. Python 服务: Tika 提取文本 → 分块 (默认 500 字符, 重叠 50) → BGE 向量化 → 存入 Milvus
4. 更新 KnowledgeBaseItem 状态为 COMPLETED

### 10.6 RAG 检索流程 (AI 学习助手)

1. 学生提问 → Express 接收
2. Express 询问 Python: `POST /api/deepseek/chat` 附带问题 + courseId
3. Python 服务内部:
   a. BGE 向量化问题
   b. Milvus 检索 course_{courseId} 集合 Top-10 知识块
   c. 组装 Prompt: System prompt + 知识块 + 历史对话 + 问题
   d. 调用 DeepSeek API
4. 返回结果 (流式或非流式)

### 10.7 Python FastAPI 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| /api/policy/extract | POST | 政策文档解析, 存入 policy_knowledge |
| /api/policy/analyze | POST | 政策文档分析 (细粒度) |
| /api/policy/search | POST | 政策知识库搜索 |
| /api/industry/extract | POST | 产业信息解析, 存入 industry_knowledge |
| /api/industry/analyze/recruitment | POST | 招聘信息分析 |
| /api/industry/analyze/news | POST | 热点事件分析 |
| /api/industry/search | POST | 产业知识库搜索 |
| /api/security/detect | POST | 安全检测 (风险/异常/偏见/内容) |
| /api/security/risk/score | POST | 多因子风险评分 |
| /api/security/anomaly/arima | POST | ARIMA 时序异常检测 |
| /api/security/monitor/api-metric | POST | API 指标记录 |
| /api/security/bias/detect | POST | 偏见检测 |
| /api/deepseek/chat | POST | DeepSeek 对话 (非流式) |
| /api/deepseek/chat/stream | POST | DeepSeek 对话 (SSE 流式) |
| /health | GET | 健康检查 |

---

## 11. 开发工作流

### 11.1 环境变量 (.env)

```
# backend/.env
PORT=8080
JWT_SECRET=smart-edu-dev-secret-key-2026
AI_SERVICE_URL=http://localhost:5000
UPLOAD_DIR=./uploads
NODE_ENV=development
```

### 11.2 启动命令

```bash
# 1. 安装后端依赖
cd backend && npm install

# 2. 初始化数据库
cd backend && npm run db:push    # 推送 schema 到 SQLite
cd backend && npm run db:seed    # 填充种子数据

# 3. 启动后端 (热重载)
cd backend && npm run dev        # nodemon src/index.js

# 4. 安装前端依赖
cd frontend && npm install

# 5. 启动前端 (热重载)
cd frontend && npm run dev       # vite dev server

# 6. 启动 Python AI 服务
cd python_services && pip install -r requirements.txt
cd python_services && uvicorn main:app --host 0.0.0.0 --port 5000

# 7. 启动 Milvus (需要 Docker)
docker-compose up -d
```

### 11.3 NPM Scripts (backend)

| 脚本 | 命令 | 说明 |
|------|------|------|
| `npm run dev` | nodemon src/index.js | 开发热重载 |
| `npm start` | node src/index.js | 生产启动 |
| `npm run db:push` | npx prisma db push | 同步 Schema 到数据库 |
| `npm run db:seed` | node prisma/seed.js | 填充种子数据 |
| `npm run db:reset` | rm -f prisma/dev.db && npm run db:push && npm run db:seed | 重置数据库 |

### 11.4 数据库重置

```bash
# 完整重置 (删除 SQLite 文件, 重建, 填充种子数据)
npm run db:reset

# 仅同步 Schema 变更
npm run db:push

# 仅重填种子数据
npm run db:seed
```

### 11.5 种子数据

`prisma/seed.js` 应创建以下默认用户:

| 用户名 | 密码 | 角色 | 显示名 |
|--------|------|------|--------|
| admin | admin123 | ADMIN | 管理员 |
| teacher | admin123 | TEACHER | 张老师 |
| student | admin123 | STUDENT | 李同学 |

### 11.6 开发注意事项

1. **独立工作**: 每位开发者只修改自己目录下的文件
2. **API 契约**: 前后端通过本文件定义的 API 契约通信, 任何变更必须同步更新本文件
3. **数据库 Schema**: 修改 schema.prisma 后执行 `npm run db:push` 同步
4. **前端 API 调用**: 统一通过 `src/api/*.js` 封装, 不直接发 fetch
5. **AI 服务**: 本地开发时 Python 服务运行在端口 5000, 可通过 `DEEPSEEK_MODE=mock` 开启 mock 模式
6. **文件上传**: 文件存储在 `backend/uploads/` 目录, 通过 `/uploads/` 路径访问
7. **代码规范**: 使用 ESLint, 全项目 camelCase

### 11.7 Mock 模式

Python AI 服务支持 mock 模式 (无需真实 DeepSeek API key):

```bash
# python_services/.env
DEEPSEEK_MODE=mock
```

Mock 模式下, AI 服务返回预设的模拟数据, 便于前端开发和测试.
