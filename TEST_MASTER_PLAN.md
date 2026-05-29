# SmartEDU v2 全量自动化测试总计划

> **版本**: 1.0  
> **日期**: 2026-05-28  
> **项目**: `/home/lusen/smart-edu-v2`  
> **协议**: 本文件是总指挥文档。执行者（AI）读取本文档后，按 Phase 顺序执行，可并行派生子代理。  

---

## 目录

1. [项目全景](#1-项目全景)
2. [测试范围总览](#2-测试范围总览)
3. [Phase 0 — 灌种子数据](#3-phase-0--灌种子数据)
4. [Phase 1 — 三份拷贝 + 端口配置](#4-phase-1--三份拷贝--端口配置)
5. [Phase 2 — 三端 Playwright 测试生成](#5-phase-2--三端-playwright-测试生成)
6. [Phase 3 — 执行测试 + 生成报告](#6-phase-3--执行测试--生成报告)
7. [Phase 4 — 修复 + 第二轮回归](#7-phase-4--修复--第二轮回归)
8. [子代理提示词模板](#8-子代理提示词模板)
9. [报告格式模板](#9-报告格式模板)
10. [附录：三端完整页面清单](#10-附录三端完整页面清单)

---

## 1. 项目全景

### 目录结构

```
/home/lusen/smart-edu-v2/
├── frontend/          # React + Vite + Ant Design 5 + ECharts 5
│   ├── src/
│   │   ├── pages/     # 28 个页面组件
│   │   │   ├── student/     (12 页)
│   │   │   ├── teacher/     (9 页)
│   │   │   ├── admin/       (5 页)
│   │   │   └── auth/        (2 页)
│   │   ├── api/       # 14 个 API 模块
│   │   ├── components/ # 布局+通用组件
│   │   └── App.jsx    # 路由定义（28 条路由）
│   └── package.json
├── backend/           # Node.js + Express + Prisma + SQLite
│   ├── src/routes/    # 14 个路由文件
│   ├── prisma/
│   │   ├── schema.prisma  # 19 张表
│   │   └── seed.js        # 种子数据（目前极不完整）
│   └── package.json
└── original-v1-design/   # 原始 PRD 文档
```

### 技术栈
- **前端**: React 18, Vite 6, Ant Design 5, ECharts 5, React Router 6
- **后端**: Express, Prisma, SQLite, SSE
- **测试**: Playwright 1.60

### 端口规划

| 实例 | 前端端口 | 后端端口 | 数据库 |
|------|---------|---------|--------|
| 教师端测试 | **3011** | **8081** | `prisma/dev-teacher.db` |
| 学生端测试 | **3012** | **8082** | `prisma/dev-student.db` |
| 管理端测试 | **3013** | **8083** | `prisma/dev-admin.db` |

> 使用 301x/808x 避开常见的 3000/8080 端口，防止与其他 AI 工具冲突。

---

## 2. 测试范围总览

### 三端页面 + 交互统计

| 端 | 页面数 | 页面列表 | 交互元素数 | 文字节点数 |
|----|--------|---------|-----------|-----------|
| **学生端** | 12 | Dashboard, CourseCenter, CourseDetail, KnowledgeGraph, AIAssistant, PracticeAssistant, ExamHall, ExamTaking, Grades, GradeDetail, WrongQuestions, Messages | ~180 | ~400+ |
| **教师端** | 9 | Dashboard, TeacherCourses, KnowledgeBase, SyllabusGeneration, ExamGeneration, Grading, LearningAnalytics, Announcements, Messages | ~150 | ~350+ |
| **管理端** | 5 | UserManagement, ResourceManagement, SystemDashboard, ComplianceMonitor, PromptTemplates | ~120 | ~300+ |
| **登录/注册** | 2 | LoginPage, RegisterPage | ~20 | ~40 |
| **合计** | **28** | — | **~470** | **~1090+** |

### 测试原则

1. **全量覆盖**: 每个页面的每段文字、每个按钮、每个输入框、每个弹窗都要测
2. **状态覆盖**: 每个页面需测 Loading → Empty → Error → Content 四种状态
3. **交互覆盖**: 每个 onClick/onChange/onSubmit 都要触发
4. **不做修复**: 测试阶段只出报告，不修代码（Phase 4 才修）
5. **报告精确到秒**: 每次测试产出 `{timestamp}_report.md`，按时间排序

---

## 3. Phase 0 — 灌种子数据

### 3.1 现状

**当前有数据的表**: User(3条), Resource(10条), PolicyDocument(3条), AuditLog(3条), SysConfig(2条)  
**完全空的表(14张)**: Course, Enrollment, Exam, Question, ExamRecord, AnswerDetail, Document, Announcement, AnnouncementRead, Message, KnowledgeBaseItem, Task, StatCourseExam, PromptTemplate

### 3.2 种子数据需求

后端每个 API 接口都需要返回真实数据。以下是每个接口返回形状所需的最小数据集：

#### 用户数据（至少 10 个）

```
管理员 × 1: admin / admin123
教师   × 3: teacher1~3 各带 2-3 门课
学生   × 6: student1~6 各选 2-4 门课
```

#### 课程数据（至少 6 门课）

| 课程 | 教师 | 学生数 |
|------|------|--------|
| 高等数学（上） | teacher1 | 4 |
| 大学物理 | teacher1 | 3 |
| 数据结构 | teacher2 | 5 |
| 程序设计基础 | teacher2 | 4 |
| 线性代数 | teacher3 | 3 |
| 软件工程 | teacher3 | 2 |

#### 选课记录（至少 15 条）

每个学生选 2-4 门课，覆盖所有课程。

#### 考试数据（至少 6 场）

每门课 1 场考试，其中：
- 2 场状态为 IN_PROGRESS（可测试"开始考试"）
- 2 场状态为 COMPLETED（可测试"查看成绩"）
- 1 场状态为 GRADED + 带分数（可测试"成绩详情"）
- 1 场状态为 UPCOMING（可测试"等待开始"）

#### 题目数据（至少 30 道）

每种题型至少 5 道：
- 选择题（CHOICE）：4 选项，单选，带 correctAnswer
- 判断题（JUDGE）：true/false
- 填空题（FILL_BLANK）：文本答案
- 解答题（ESSAY）：长文本，由教师批改
- 多选题（MULTIPLE_CHOICE）：多选，选项用 `|` 分隔

每场考试 5-6 道题，分布在不同题型。

#### 考试记录 + 答题详情（至少 10 条）

- 5 条已批改（GRADED），带具体分数和 AI 批注
- 3 条已提交待批改（COMPLETED）
- 2 条进行中（IN_PROGRESS）
- 每条记录对应 5-6 条 AnswerDetail

#### 公告（至少 6 条）

- 2 条全平台公告
- 2 条指定课程公告
- 1 条置顶公告
- 1 条普通公告

#### 消息（至少 10 条）

- 教师 → 学生 的私信
- 部分已读，部分未读

#### 知识库条目（至少 6 条）

- 每门课 1 条知识点
- 覆盖不同状态（PENDING/READY）

#### 其他

- PromptTemplate：至少 6 条，覆盖教案生成/试题生成/作业批改/智能问答/内容总结/其他
- AuditLog：至少 10 条，覆盖不同 riskScore（含异常）
- StatCourseExam：每场考试 1 条统计数据

### 3.3 执行方式

**子代理任务**: 重写 `backend/prisma/seed.js`，包含以上所有数据。  
**种子数据脚本内嵌所有数据**（不用外部文件），用 `upsert` 保证幂等。

```bash
cd /home/lusen/smart-edu-v2/backend
npx prisma db push --force-reset   # 重建表结构
node prisma/seed.js                # 灌数据
```

### 3.4 每个页面依赖的 API 数据清单

#### 学生端

| 页面 | 依赖接口 | 需要的数据 |
|------|---------|-----------|
| Dashboard | `GET /students/{id}/dashboard` + `grade-analysis` | 课程数>0, 考试数>0, 有成绩趋势, 有待办 |
| CourseCenter | `GET /courses` + `GET /students/{id}/courses` | 至少4门可浏览课程, 至少2门已加入 |
| CourseDetail | `GET /courses/{id}` + `GET /courses/{id}/materials` | 章节进度、课件资料 |
| KnowledgeGraph | `GET /students/{id}/courses` + `GET /courses/{id}/knowledge-graph` | 选中课程后返回图谱节点边 |
| AIAssistant | `GET /students/{id}/courses` + SSE `/ai/assistant/stream` | 有可选课程, SSE能返回流 |
| PracticeAssistant | 同上 + `GET /students/{id}/exams` + `GET /exams/{id}/paper` | 有可选课程/考试/题目 |
| ExamHall | `GET /students/{id}/exams` | 至少1场各状态的考试 |
| ExamTaking | `GET /exams/{id}/paper` + `POST /exams/{id}/save/submit` | 有可参加的考试 |
| Grades | `GET /students/{id}/grades` | 至少2场已批改的成绩 |
| GradeDetail | `GET /students/{id}/grades/{examId}` | 有成绩详情可查 |
| WrongQuestions | `GET /students/{id}/wrong-questions` | 至少3道错题, 覆盖不同状态 |
| Messages | `GET /announcements` | 至少3条不同类型消息 |

#### 教师端

| 页面 | 依赖接口 | 需要的数据 |
|------|---------|-----------|
| Dashboard | `GET /teachers/dashboard` | stats>0, recentCourses>0, 有知识点掌握度, 有通知待办 |
| TeacherCourses | `GET /teachers/courses` | 至少3门课, 覆盖不同状态 |
| KnowledgeBase | `GET /courses/{id}/knowledge-base/*` | 有课程可选, 有文档可列 |
| SyllabusGeneration | `GET /teachers/courses` + `POST /ai/syllabus/generate` + task polling | 有课程可选, AI能返回大纲 |
| ExamGeneration | 同上模式 | 有课程可选, AI能生成试卷 |
| Grading | 多层三级联动 (exam→submissions→grading) | 有课程→有考试→有学生提交→可评分 |
| LearningAnalytics | `GET /courses/{id}/exam-analysis` | 有课程可选, 有分析数据返回 |
| Announcements | `GET /announcements` + CRUD | 已有公告, 可新增/编辑/删除 |
| Messages | `GET /teachers/courses` + `GET /courses/{id}` + `POST /messages/send` | 有学生列表, 可发消息 |

#### 管理端

| 页面 | 依赖接口 | 需要的数据 |
|------|---------|-----------|
| UserManagement | `GET /admin/dashboard` + `GET /users` | 用户数>3, 覆盖3种角色 |
| ResourceManagement | `GET /admin/dashboard` + `GET /admin/resources/categories` + `GET /admin/resources` | 资源数>0, 分类数>0 |
| SystemDashboard | `GET /admin/dashboard` | 有统计数据(MOCK走通即可) |
| ComplianceMonitor | 4个子Tab各自接口 | 有AI审核内容/异常报告/偏见报告/政策文档 |
| PromptTemplates | `GET /admin/prompt-templates` + CRUD + 版本历史 | 模板数>0, 有版本可回滚 |

---

## 4. Phase 1 — 三份拷贝 + 端口配置

### 4.1 目录结构

```
smart-edu-v2/
├── frontend/                    ← 代码本体（不动）
├── backend/                     ← 代码本体（不动）
├── test-teacher/                ← 教师端测试
│   ├── frontend/ → soft link or copy only src+config
│   ├── backend/  → soft link or copy only src+prisma
│   ├── .env       → PORT=3011, BACKEND_PORT=8081
│   └── playwright.config.js
├── test-student/                ← 学生端测试
│   ├── ...
│   └── .env       → PORT=3012, BACKEND_PORT=8082
└── test-admin/                  ← 管理端测试
    ├── ...
    └── .env       → PORT=3013, BACKEND_PORT=8083
```

### 4.2 轻量拷贝方案

不要完整复制 `node_modules`（每个超 200MB）。改为：

```bash
# 对 test-teacher:
cp -r frontend/src test-teacher/frontend/src
cp frontend/vite.config.js test-teacher/frontend/
cp frontend/package.json test-teacher/frontend/
cp frontend/index.html test-teacher/frontend/
ln -s ../../frontend/node_modules test-teacher/frontend/node_modules

# 后端同理
cp -r backend/src test-teacher/backend/src
cp -r backend/prisma test-teacher/backend/prisma
cp backend/package.json test-teacher/backend/
ln -s ../../backend/node_modules test-teacher/backend/node_modules
```

### 4.3 端口配置

每个拷贝的 `frontend/vite.config.js` 改 server.port：
- test-teacher: 3011
- test-student: 3012
- test-admin: 3013

每个拷贝的 `backend/.env` 改：
- test-teacher: `PORT=8081`, `DATABASE_URL="file:./dev-teacher.db"`
- test-student: `PORT=8082`, `DATABASE_URL="file:./dev-student.db"`
- test-admin: `PORT=8083`, `DATABASE_URL="file:./dev-admin.db"`

> 三份拷贝用同一个 seed.js 灌一样的初始化数据。

---

## 5. Phase 2 — 三端 Playwright 测试生成

### 5.1 教师端测试范围（9 页）

每个页面需要测试的内容（以 TeacherCourses.jsx 为例）：

```
### TeacherCourses.jsx — 课程管理

#### 文字断言
- PageHeader: "课程管理" / "管理您所教授的课程"
- 按钮: "刷新" / "创建课程"
- 表头: 课程名称, 科目, 学生数, 状态, 创建时间, 操作
- 状态 Tag: "进行中" / "待开始" / "已结束"
- 空状态: "暂无课程，点击上方按钮创建"
- Modal: "创建课程", 表单标签, 表单 placeholder
- Popconfirm: "确定删除该课程？"
- 消息 Toast: "课程创建成功" / "删除成功"

#### 交互测试
1. [点击] "创建课程" → Modal 弹出
2. [输入] 课程名称 → "测试课程-{timestamp}"
3. [选择] 科目 → 下拉选第一项
4. [输入] 课程描述 → "自动测试创建的课程描述"
5. [点击] Modal OK → 等待创建成功 → 验证表格新增行
6. [点击] 课程名链接 → 导航到课程详情
7. [点击] "删除" → Popconfirm 弹出
8. [点击] Popconfirm OK → 验证行被移除
9. [选择] 分页 → 切换 pageSize
10. [点击] "刷新" → 表格重新加载

#### 状态测试
- loading: 确认 Spin 在表格中出现
- empty: 如果课程为0, 显示 EmptyState
- error: 模拟网络错误, 验证 catch 处理
```

每个页面都按这个模板生成。以下是每个页面的关键测试点：

#### 教师端各页面重点

| 页面 | 核心交互 | 特殊注意事项 |
|------|---------|-------------|
| Dashboard | 4 个 StatCard 数值, 最近课程表, 知识点图表, 通知/待办列表 | ECharts 图表用 canvas, 需用 `page.evaluate` 验证 |
| TeacherCourses | 创建/编辑/删除课程, 分页 | Modal 表单验证, Popconfirm |
| KnowledgeBase | 选课程 → 看文档列表, 上传文件, 构建知识库 | Upload.Dragger + poll 循环 |
| SyllabusGeneration | 表单填写 → 生成 → 轮询 → 预览 | async task polling, 5 步引导 |
| ExamGeneration | 动态表单(新增题型行+难度行), 验证规则, 发布 | form.list 动态增删行 |
| Grading | 三级 drill-down: exam→submissions→grading | 4 维度评分 InputNumber, 保存 |
| LearningAnalytics | 课程选择 → 4 Tab 切换 → 图表渲染 | ECharts × 4 |
| Announcements | CRUD + 置顶/取消置顶 + 课程筛选 | scope 条件表单 |
| Messages | 选课程→选学生→发消息 | 聊天界面, Enter 发送 |

### 5.2 学生端测试范围（12 页）

| 页面 | 核心交互 | 特殊注意事项 |
|------|---------|-------------|
| Dashboard | 4 个 StatCard, 最近课程, 成绩分布图表, 待办考试 | 同教师端, ECharts |
| CourseCenter | Tab 切换(浏览/我的), 搜索/筛选, 加入/退出课程 | 2 个独立 Table, filter cascade |
| CourseDetail | 课程信息 Descriptions, 章节进度, 课件下载 | 下载按钮 loading 状态 |
| KnowledgeGraph | 课程选择 → ECharts 力导向图渲染 | 纯 canvas, 用 evaluate |
| AIAssistant | 课程选择 → 发送问题 → SSE 流式回复 → 清空 | SSE 流式, 停止按钮, 不能超时 |
| PracticeAssistant | 三级 Select 联动, AI 分析, 结果展示 | Select cascade chain |
| ExamHall | 筛选 Tab, 状态 Tag, 开始考试/查看详情 | 操作按钮条件渲染 |
| ExamTaking | 倒计时, 4 种题型输入, 题目导航, 自动保存, 提交弹窗 | 双 Modal 流程, localStorage, beforeunload |
| Grades | 4 个 StatCard, 成绩表, 详情链接 | Progress 条正确率颜色 |
| GradeDetail | 分数环形图, Descriptions, 题目可展开详情 | expandable Table |
| WrongQuestions | 三级筛选, 重做弹窗(4种题型), 对错判定, AI分析 | Retry modal 内嵌答题 |
| Messages | 分类 Tab, 列表点选, 标为已读, 附件链接 | 双栏布局 |

### 5.3 管理端测试范围（5 页）

| 页面 | 核心交互 | 特殊注意事项 |
|------|---------|-------------|
| UserManagement | 搜索/筛选, CRUD, 批量删除/改角色, 发布通知, 导出CSV | 批量操作 Modal, 角色验证 |
| ResourceManagement | 学科卡片点选, 搜索/筛选, 查看预览, 导出/删除 | 预览 Modal 内嵌试题 |
| SystemDashboard | 4 StatCard, 4 ECharts, 优化建议表 | mock 数据 |
| ComplianceMonitor | 4 Tab 切换, 审核操作, 异常处理, 偏见详情, 政策上传 | 多子组件, 各自独立 loading |
| PromptTemplates | 分类 Tab, CRUD, 版本历史, 回滚兼容性检查, 评估 | 多 Modal 流程 |

---

## 6. Phase 3 — 执行测试 + 生成报告

### 6.1 启动顺序

```bash
# 终端 1: 教师端
cd smart-edu-v2/test-teacher/backend && PORT=8081 npx nodemon src/index.js &
cd smart-edu-v2/test-teacher/frontend && PORT=3011 npx vite --port 3011 &

# 终端 2: 学生端
cd smart-edu-v2/test-student/backend && PORT=8082 npx nodemon src/index.js &
cd smart-edu-v2/test-student/frontend && PORT=3012 npx vite --port 3012 &

# 终端 3: 管理端
cd smart-edu-v2/test-admin/backend && PORT=8083 npx nodemon src/index.js &
cd smart-edu-v2/test-admin/frontend && PORT=3013 npx vite --port 3013 &
```

### 6.2 执行测试

```bash
# 每个测试目录下：
cd test-teacher/frontend
npx playwright test tests/teacher-full-test.spec.js --reporter=json 2>&1 | tee ../../test-reports/teacher/2026-05-28_23-30-00_report.json
```

### 6.3 报告输出

所有报告汇总到 `smart-edu-v2/test-reports/`：

```
smart-edu-v2/test-reports/
├── teacher/
│   ├── 2026-05-28_23-30-00_report.json     ← 原始 JSON（Playwright 输出）
│   ├── 2026-05-28_23-30-00_report.md       ← 可读 Markdown 版本
│   └── 2026-05-28_23-45-22_report.md
├── student/
│   └── ...
└── admin/
    └── ...
```

---

## 7. Phase 4 — 修复 + 第二轮回归

### 7.1 流程

```
三份报告都出来后
       │
       ▼
汇总到一份 overall_report.md
       │
       ▼
第四个 AI（或人）读取三份报告
  → 识别失败的测试用例
  → 分析失败原因（前端 bug / 后端 bug / 种子数据不足 / 测试脚本问题）
  → 修复代码
       │
       ▼
打平修复到三个测试目录
  → 重新跑 Playwright（第二轮）
       │
       ▼
对比两轮结果
  → 如果仍有失败 → 继续修 → 第三轮
  → 全部通过 → 完成 ✅
```

### 7.2 最少轮次

**至少 2 轮**。第一轮大概率会有大量失败（种子数据问题 + 后端接口缺失 + 前端加载异常），修复后第二轮验证。

---

## 8. 子代理提示词模板

### 8.1 种子数据子代理

```markdown
你的任务: 重写 /home/lusen/smart-edu-v2/backend/prisma/seed.js

要求:
1. 包含以下数据:
   - 1 个管理员 (admin/admin123)
   - 3 个教师 (teacher1~3 / teacher123)
   - 6 个学生 (student1~6 / student123)
   - 6 门课程 (高等数学, 大学物理, 数据结构, 程序设计, 线性代数, 软件工程)
   - 15+ 条选课记录
   - 6 场考试 (覆盖 UPCOMING/IN_PROGRESS/COMPLETED/GRADED)
   - 30+ 道题目 (覆盖 CHOICE/JUDGE/FILL_BLANK/ESSAY/MULTIPLE_CHOICE)
   - 10+ 条考试记录 + 50+ 条答题详情
   - 6 条公告 (含置顶)
   - 10 条消息
   - 6 条知识库条目
   - 6 条 PromptTemplate
   - 10 条 AuditLog (含 >80 riskScore 的异常)
   - 6 条 StatCourseExam

2. 数据必须真实合理:
   - 题目内容符合学科内容（如高数考微积分）
   - 分数计算正确
   - 日期在合理范围

3. 使用 prisma upsert 保证幂等

4. 输出完整 seed.js 文件
```

### 8.2 教师端测试子代理

```markdown
你的任务: 为教师端 9 个页面编写 Playwright 测试脚本

端口: 前端 http://localhost:3011, 后端 http://localhost:8081
登录: teacher1 / teacher123

每个页面测试内容清单见 TEST_MASTER_PLAN.md 第 5.1 节

测试脚本要求:
- 使用 @playwright/test
- 每个页面一个 describe 块
- 每条用例一个 test 块
- 覆盖: 文字断言 | 交互点击 | 表单填写 | 弹窗验证 | 表格数据验证
- 时间戳命名: test("should display page title")
- 测试文件名: tests/teacher-full-test.spec.js
- 超时: 每个 test 30s

特殊注意事项:
- ECharts 图表使用 page.evaluate 验证
- Upload.Dragger 用 setInputFiles
- Form.List 动态行用 locator 定位第 n 行
- AI 生成类页面需要 mock 轮询返回
```

### 8.3 学生端测试子代理

```markdown
你的任务: 为学生端 12 个页面编写 Playwright 测试脚本

端口: 前端 http://localhost:3012, 后端 http://localhost:8082
登录: student1 / student123

每个页面测试内容清单见 TEST_MASTER_PLAN.md 第 5.2 节

测试脚本要求:
- 使用 @playwright/test
- 每个页面一个 describe 块
- 覆盖: 文字断言 | 全部交互 | 空状态 | 错误状态
- 测试文件名: tests/student-full-test.spec.js
- 超时: 每个 test 30s

特殊注意事项:
- SSE 流式: 用 page.route 拦截 SSE 事件流
- ExamTaking 双 Modal 流程: 先点"提交答卷"→ 弹"未作答警告"→确认→弹"确认提交"→确认
- beforeunload 页面离开确认: 用 page.on('dialog') 处理
- 倒计时: 用 page.clock 加速时间
- localStorage: 用 page.evaluate 检查存储
```

### 8.4 管理端测试子代理

```markdown
你的任务: 为管理端 5 个页面编写 Playwright 测试脚本

端口: 前端 http://localhost:3013, 后端 http://localhost:8083
登录: admin / admin123

每个页面测试内容清单见 TEST_MASTER_PLAN.md 第 5.3 节

测试脚本要求:
- 使用 @playwright/test
- 每个页面一个 describe 块
- 覆盖: 文字断言 | 全部交互 | 所有 Modal 流程 | 表格数据
- 测试文件名: tests/admin-full-test.spec.js
- 超时: 每个 test 30s

特殊注意事项:
- ComplianceMonitor 4 个子 Tab, 每个独立 loading
- UserManagement 批量操作 (check 多行 → Modal 确认)
- PromptTemplates 版本历史/回滚/评估 多 Modal 嵌套
- 导出 CSV: 用 page.on('download') 捕获
```

---

## 9. 报告格式模板

### 9.1 Markdown 报告格式

每次测试产出的 markdown 报告格式如下：

```markdown
# 测试报告 - 教师端 - 2026-05-28 23:30:00

## 概况
- 总用例: 85
- 通过: 72
- 失败: 13
- 通过率: 84.7%
- 耗时: 3m 42s

## 失败详情

### 1. TeacherCourses - 创建课程
- 失败原因: Modal OK 按钮点击后无响应
- 期望: 课程创建成功后表格新增一行
- 实际: Modal 关闭但表格未刷新
- 可能原因: 后端 8081 POST /api/v1/courses 返回空

### 2. Dashboard - 知识点图表渲染
- 失败原因: ECharts canvas 未渲染
- 期望: 图表出现在页面中
- 实际: canvas width=0
- 可能原因: 容器未初始化

## 通过的测试（列表）
- Dashboard - 显示 4 个 StatCard
- Dashboard - StatCard 数值显示正确
- ...
```

### 9.2 JSON 报告

Playwright JSON reporter 输出保存为 `.json` 文件，用于自动化分析。

---

## 10. 附录：三端完整页面清单

### 10.1 学生端页面路由 + 交互摘要

| # | 路由 | 文件 | 核心显示 | 核心交互 |
|---|------|------|---------|---------|
| 1 | `/student` | Dashboard.jsx | 4 StatCard, 课程表, ECharts, 通知 | 课程名链接, 开始考试 |
| 2 | `/student/courses` | CourseCenter.jsx | 双 Tab 表格 | Tab切换, 搜索/筛选, 加入/退出 |
| 3 | `/student/courses/:id` | CourseDetail.jsx | Descriptions, 章节进度, 课件表 | 返回, 下载文件 |
| 4 | `/student/courses/:id/knowledge-graph` | KnowledgeGraph.jsx | ECharts 力导向图 | 课程选择 |
| 5 | `/student/ai-assistant` | AIAssistant.jsx | 聊天消息流 | 课程选择, 发送/停止/清空 |
| 6 | `/student/practice-assistant` | PracticeAssistant.jsx | 三级联动+分析结果 | 三级 Select, AI分析按钮 |
| 7 | `/student/exams` | ExamHall.jsx | 考试表格+筛选 | 状态筛选, 开始考试/查看详情 |
| 8 | `/student/exams/:id/take` | ExamTaking.jsx | 倒计时, 4题型, 导航 | 答题, 导航, 自动保存, 提交 |
| 9 | `/student/grades` | Grades.jsx | 4 StatCard, 成绩表 | 详情链接 |
| 10 | `/student/grades/:id` | GradeDetail.jsx | 环形图, Descriptions, 展开表 | 展开详情, 练习链接 |
| 11 | `/student/wrong-questions` | WrongQuestions.jsx | 筛选+表格 | 三级筛选, 重做弹窗, AI分析 |
| 12 | `/student/messages` | Messages.jsx | 双栏: 列表+详情 | Tab分类, 点选, 标为已读 |

### 10.2 教师端页面路由 + 交互摘要

| # | 路由 | 文件 | 核心显示 | 核心交互 |
|---|------|------|---------|---------|
| 1 | `/teacher` | Dashboard.jsx | 4 StatCard, 课程表, ECharts | 课程名链接, 查看全部 |
| 2 | `/teacher/courses` | TeacherCourses.jsx | 课程表格 | 创建/编辑/删除 |
| 3 | `/teacher/knowledge-base` | KnowledgeBase.jsx | 状态Alert, 文档表 | 选课程, 上传, 构建, 删除 |
| 4 | `/teacher/syllabus` | SyllabusGeneration.jsx | 表单+进度+结果 | 表单提交, 轮询, 预览 |
| 5 | `/teacher/exams` | ExamGeneration.jsx | 动态表单+进度+结果 | 动态增删行, 提交, 发布 |
| 6 | `/teacher/grading` | Grading.jsx | 三级钻取, 4维评分 | 选考试→选学生→评分保存 |
| 7 | `/teacher/analytics` | LearningAnalytics.jsx | 4 Tab 图表 | 选课程, Tab切换 |
| 8 | `/teacher/announcements` | Announcements.jsx | 公告表格 | CRUD, 置顶, 课程筛选 |
| 9 | `/teacher/messages` | Messages.jsx | 学生列表+聊天窗 | 选课程, 选学生, 发消息 |

### 10.3 管理端页面路由 + 交互摘要

| # | 路由 | 文件 | 核心显示 | 核心交互 |
|---|------|------|---------|---------|
| 1 | `/admin/users` | UserManagement.jsx | StatCard+用户表 | 搜索/筛选, CRUD, 批量, 导出, 发布通知 |
| 2 | `/admin/resources` | ResourceManagement.jsx | StatCard+学科卡片+资源表 | 选学科, 搜索/筛选, 预览/导出/删除 |
| 3 | `/admin/dashboard` | SystemDashboard.jsx | StatCard+4图表+优化表 | 刷新 |
| 4 | `/admin/compliance` | ComplianceMonitor.jsx | 4 Tab 各带表格 | Tab切换, 审核/处理/详情/上传 |
| 5 | `/admin/prompts` | PromptTemplates.jsx | 分类Tab+模板表 | CRUD, 版本历史, 回滚, 评估 |

### 10.4 公共页面

| # | 路由 | 文件 | 核心交互 |
|---|------|------|---------|
| 1 | `/login` | LoginPage.jsx | 用户名/密码输入 + 登录按钮 |
| 2 | `/register` | RegisterPage.jsx | 多字段表单验证 + 注册按钮 |

---

## 附：执行顺序总结

```
┌──────────────────────────────────────────────────────────────────┐
│                    Phase 0: 灌种子数据                           │
│  重写 seed.js → 包含 10+ 用户, 6+ 课程, 6+ 考试, 30+ 题目 等    │
│  db push --force-reset → node seed.js                           │
└────────────────────────────────┬─────────────────────────────────┘
                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│           Phase 1: 三份拷贝 + 端口配置                           │
│  test-teacher/:3011:8081   test-student/:3012:8082              │
│  test-admin/:3013:8083                                          │
└────────────────────────────────┬─────────────────────────────────┘
                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│    Phase 2: 三端 Playwright 测试生成（可并行）                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                       │
│  │ 教师端   │  │ 学生端   │  │ 管理端   │                       │
│  │ 9页~150  │  │ 12页~180 │  │ 5页~120  │                       │
│  │ 交互     │  │ 交互     │  │ 交互     │                       │
│  └──────────┘  └──────────┘  └──────────┘                       │
└────────────────────────────────┬─────────────────────────────────┘
                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│  Phase 3: 执行测试（三端可并行） → 出 Markdown 报告精确到秒       │
│  报告 → test-reports/{端}/{timestamp}_report.md                  │
└────────────────────────────────┬─────────────────────────────────┘
                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│  Phase 4: 汇总三份报告 → 分析失败 → 修代码 → 打平到三份拷贝       │
│  → 第二轮回归 → 全绿即完成                                       │
└──────────────────────────────────────────────────────────────────┘
```
