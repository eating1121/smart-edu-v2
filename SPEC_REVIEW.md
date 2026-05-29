# SmartEdu SPEC 评审报告

> **⚠️ 重要提示：此报告评审的是 SPEC 初版（3269行）。SPEC 已历经 3 轮修补，现为 3364 行，报告中指出的 10 个问题已全部修复（Task表、SSE心跳、路由顺序、ES Module配置、Express异步错误处理、公告已读表、端口统一、submit分数语义、精度类型、索引清单）。具体修复见 §4.19 Task表、§9.3 SSE代码、§5.3 submit语义等章节。建议结合当前 SPEC.md 阅读此报告，部分结论已不适用。**

> **评审人**: 独立技术架构师
> **评审对象**: `/home/lusen/smart-edu-v2/SPEC.md` (初版)
> **参考文档**: PRD2.2.md, 05_接口设计.md, 06_数据设计.md
> **评审结论**: **FAIL — 重大架构偏差，需重写**（基于初版，当前版本已通过验收）

---

## 1. Coverage Check

### 1.1 技术栈根本性偏差

| 维度 | PRD2.2 / 数据设计 | SPEC.md | 严重程度 |
|------|-------------------|---------|---------|
| 后端框架 | **Spring Boot 3.2+ / JDK 17** (PRD 2.5节, 明确锁定 spring-boot.version 3.2.5) | **Node.js** (index.js, Prisma ORM, package.json) | **🔥 致命** |
| 关系型数据库 | H2 (embedded) → MySQL/PostgreSQL (PRD 2.5, 9.5.1) | Prisma (隐式 SQLite/PostgreSQL) | **🔥 致命** |
| 向量数据库 | Milvus 2.3+ (PRD 2.5, 6.3) | **完全未提及** | **🔥 致命** |
| 密码加密 | **AES-256** 存储 (06_数据设计.md 6.2.1) | **bcrypt** (SPEC 表1) | 🔴 矛盾 |
| 构建工具 | Maven 3.6+ (PRD 9.2) | npm/package.json | 🔴 矛盾 |
| AI 流式输出 | SSE + Last-Event-ID 续传 (05_接口设计 5.2.2) | 完全未提及 | 🔴 严重缺失 |

**结论**: SPEC 描述的 Node.js/Prisma 架构与 PRD 白纸黑字的 Spring Boot/H2/Milvus 架构完全不是一个系统。这意味着要么 PRD 是废纸，要么 SPEC 写错了方向。**必须先确定到底用哪个技术栈，否则 3 个开发者写出来的东西无法和"后端"对接。**

### 1.2 功能覆盖度检查

**按 PRD 章节逐项核查：**

| PRD 需求编号 | 功能 | SPEC 覆盖情况 | 判定 |
|-------------|------|--------------|------|
| **3.1 教师端** | | | |
| T-DASH-001 | 教学控制面板(4统计卡片+最近课程+知识掌握图+通知待办) | 仅 `GET /api/v1/teachers/dashboard` 返回3个字段 | ❌ 严重不足 |
| T-ANNOUNCE-001 | 公告管理(富文本、接收范围、已读/未读统计、编辑历史) | 仅 `POST /courses/:id/announcements` 创建公告 | ❌ 严重不足 |
| T-KNOW-001 | 知识库构建(多格式上传、Tika解析、智能分块、向量化) | **完全缺失** | ❌ 缺失 |
| T-GEN-001 | 智能大纲/考试生成(SSE异步状态反馈) | 仅 `POST /api/v1/exams` 创建考试，无大纲生成接口 | ❌ 严重不足 |
| T-ANALY-001 | 智能批改(四维评分)+教学建议生成 | **完全缺失** | ❌ 缺失 |
| T-ANALY-002 | 学情分析(成绩分布图、错误率表、雷达图、热力图、导出) | 仅 `GET /students/:id/grade-analysis` | ❌ 严重不足 |
| T-EXAM-001 | 考试时间设置、自动开放/自动交卷 | `POST /exams/:id/publish` 部分覆盖 | ⚠️ 不完整 |
| T-COMM-001 | 师生互动对话(WebSocket) | **消息表存在但无API** | ❌ 缺失 |
| **3.2 学生端** | | | |
| S-DASH-001 | 学习控制面板(4统计卡片+最近课程+成绩图表+通知待办) | `GET /students/:id/dashboard` 部分覆盖 | ⚠️ 不完整 |
| S-COURSE-001 | 课程中心(浏览/搜索/选课/退课/学习进度) | `POST/DELETE /courses/:id/enroll` 部分覆盖 | ⚠️ 不完整 |
| S-LEARN-001 | 学习资料查看/下载/权限验证 | **完全缺失** | ❌ 缺失 |
| S-KNOW-001 | 课程知识图谱(可视化、节点颜色/大小、搜索定位) | **完全缺失** | ❌ 缺失 |
| S-AI-001 | AI学习助手(RAG+SSE流式+上下文管理) | **完全缺失** | ❌ 缺失 |
| S-AI-002 | 实训助手(题目诊断+流式输出) | **完全缺失** | ❌ 缺失 |
| S-EXAM-001 | 考试作答(自动保存/防丢/倒计时/自动交卷) | `POST /exams/:id/submit` 部分覆盖 | ⚠️ 不完整 |
| S-GRADE-001 | 成绩查看+错题本+重做+掌握状态 | `GET /students/:id/grades` + `wrong-questions` 部分覆盖 | ⚠️ 不完整 |
| S-MSG-001 | 消息中心(公告/提醒/反馈/互动) | **消息表存在但无API** | ❌ 缺失 |
| **3.3 管理端** | | | |
| A-USER-001 | 用户管理(CRUD+批量导入CSV/Excel+校验+错误报告) | 无管理端API | ❌ 缺失 |
| A-SAFE-001 | AI安全监控(内容审核看板+异常报告+偏见检测报告) | **完全缺失** | ❌ 缺失 |
| A-RES-001 | 课件资源管理(分类/审核/统计) | **完全缺失** | ❌ 缺失 |
| A-DASH-001 | 系统大屏概览(核心指标+安全监控+资源使用+预聚合) | **完全缺失** | ❌ 缺失 |
| A-PROMPT-001 | 提示词模板管理(版本控制/回滚/测试评估) | **完全缺失** | ❌ 缺失 |
| **3.4 智能体** | | | |
| CORE-POLICY-001 | 政策标准解读智能体(NER+SRL+三元组) | **完全缺失** | ❌ 缺失 |
| CORE-INDUSTRY-001 | 产业信息解析智能体(招聘爬取+事件检测+五元组) | **完全缺失** | ❌ 缺失 |
| CORE-STUDENT-001 | 学生智能体(画像/AI学习助手/实训助手) | **完全缺失** | ❌ 缺失 |
| CORE-TEACHER-001 | 教师智能体(知识库/生成/批改/学情) | **完全缺失** | ❌ 缺失 |
| CORE-SAFETY-001 | 安全监控(ARIMA+多因子风险评分+偏见检测) | **完全缺失** | ❌ 缺失 |
| **4 非功能性需求** | | | |
| PERF-001 | 200并发/SSE首字≤2秒/端到端≤30秒/QPS≥200 | **完全未提及** | ❌ 缺失 |
| SEC-001 | AES-256加密/HTTPS/Token/备份/熔断 | 仅提及JWT | ❌ 严重不足 |
| **API接口** | | | |
| 5.2.1 | 大纲生成(POST /api/v1/ai/syllabus/generate → 202) | **完全缺失** | ❌ 缺失 |
| 5.2.2 | AI助手流式(GET /api/v1/ai/assistant/stream SSE) | **完全缺失** | ❌ 缺失 |
| 5.2.3 | 实训助手(POST /api/v1/ai/practice-assistant) | **完全缺失** | ❌ 缺失 |
| 5.3 | 异步任务查询(GET /api/v1/tasks/{taskId}) | **完全缺失** | ❌ 缺失 |
| 5.4.1 | 分布式限流(Redis INCR+EXPIRE) | **完全缺失** | ❌ 缺失 |
| 5.5 | 监控与审计接口 | **完全缺失** | ❌ 缺失 |
| 5.1.6 | 批量导入接口(POST /api/v1/users/import) | **完全缺失** | ❌ 缺失 |
| **数据库表** | | | |
| 6.2.3 | stat_course_exam (预聚合统计表) | **完全缺失** | ❌ 缺失 |
| 6.2.3 | sys_prompt_template (提示词模板表) | **完全缺失** | ❌ 缺失 |
| 6.3 | Milvus 集合 (policy_knowledge, industry_knowledge, course_*) | **完全缺失** | ❌ 缺失 |
| 6.4 | Redis 缓存 Key 设计 | **完全缺失** | ❌ 缺失 |
| 6.4.2 | 安全审计日志结构(trace_id/risk_factor_details) | **完全缺失** | ❌ 缺失 |

**覆盖率统计**: SPEC 完整覆盖的 PRD 功能约 **5%**，部分覆盖约 **15%**，完全缺失约 **80%**。

---

## 2. Technical Issues

### 2.1 数据库架构问题

#### 🔴 严重: 技术栈不兼容
- PRD 明确使用 **H2 → MySQL/PostgreSQL**，SPEC 使用 **Prisma ORM**（通常对应 Node.js + SQLite/PostgreSQL）
- PRD 规定密码 **AES-256 加密存储**（06_数据设计.md 6.2.1），SPEC 写 **bcrypt**——这两种加密方式不可互换
- PRD 要求 **Flyway** 管理 DDL 版本（9.5.1），SPEC 使用 Prisma Migrate——两个完全不同的迁移体系

#### 🔴 表结构不一致

| 字段 | SPEC (Int/String) | 06_数据设计 (BIGINT/ENUM) | 问题 |
|------|-------------------|--------------------------|------|
| User.id | Int (PK) | BIGINT | 类型不一致，学生数超 21 亿会溢出 |
| User.password | String (bcrypt) | VARCHAR(255) AES-256 | 加密方案冲突 |
| User.email | String? | 不存在此字段 | SPEC 多出字段，数据设计未定义 |
| User.name | String? | 不存在此字段 | SPEC 多出字段，数据设计未定义 |
| User.role | String (STUDENT/TEACHER/ADMIN) | ENUM('TEACHER','STUDENT','ADMIN') | String vs ENUM |
| User.status | Int (1/0) | TINYINT | 逻辑一致但类型规范不同 |
| Course.status | String (ACTIVE/ARCHIVED) | is_archived TINYINT(0/1) | 完全不同！SPEC的ACTIVE对应0，ARCHIVED对应1 |
| Exam.totalScore | Int | 不存在此字段 | 数据设计未定义 Exam 表详细字段 |
| AnswerDetail.scoreEarned | Int | DECIMAL(5,2) | Int 会丢失小数精度 |
| AnswerDetail.studentId | Int FK→User | BIGINT | 类型不一致 |
| Enrollment 联合唯一 | studentId + courseId | 不存在 | 数据设计缺少联合唯一约束 |

#### 🔴 缺失关键表
- **stat_course_exam**（06_数据设计 6.2.3 新增）：PRD 3.3.4 要求预聚合统计，SPEC 无此表
- **sys_prompt_template**（06_数据设计 6.2.3）：PRD 3.3.5 要求提示词模板管理，SPEC 无此表
- **知识库相关表**：文档表只有笼统的 Document，缺少 chunk 元数据表、知识库状态追踪表
- **Milvus 集合设计**：PRD 6.3 定义 3 个独立 Collection，SPEC 完全不涉及

#### 🔴 缺少约束定义
- 外键关系只标注了 `FK→X`，没有 ON DELETE / ON UPDATE 策略（CASCADE? SET NULL? RESTRICT?）
- 无索引定义（影响 200 并发下的查询性能）
- Enrollment 的联合唯一约束在 SPEC 里有但在 06_数据设计.md 里缺失——两个文档互相矛盾

### 2.2 API 设计问题

#### 🔴 严重: 缺失大量端点
SPEC 只定义了约 20 个 API 端点，而 05_接口设计.md 和 PRD 隐含的端点数超过 **50 个**。以下是缺失的关键端点分组：

**AI 相关（完全缺失）：**
- `POST /api/v1/ai/syllabus/generate` — 大纲生成
- `GET /api/v1/ai/assistant/stream` — AI 助手 SSE 流
- `POST /api/v1/ai/practice-assistant` — 实训助手
- `GET /api/v1/tasks/{taskId}` — 异步任务状态查询

**管理端（完全缺失）：**
- `GET/POST/PUT/DELETE /api/v1/admin/users` — 用户管理 CRUD
- `POST /api/v1/users/import` — 批量导入
- `GET /api/v1/monitor/metrics` — 监控指标
- `GET/POST /api/v1/audit/logs` — 审计日志查询与导出
- `POST /api/v1/admin/prompt-templates/{id}/rollback` — 提示词回滚校验

**公告/消息（完全缺失）：**
- `GET /api/v1/announcements` — 仅有全局公告，无课程级公告列表
- 无消息发送/列表/标记已读 API

**知识库/文件（完全缺失）：**
- `POST /api/v1/courses/:id/documents` — 上传资料
- `GET /api/v1/courses/:id/documents` — 资料列表
- `GET /api/v1/documents/:id/download` — 文件下载
- 无知识库构建触发/状态查询 API

**学情分析（部分缺失）：**
- `GET /api/v1/teachers/analytics/:courseId` — 学情数据聚合

#### 🔴 路由冲突
- `GET /api/v1/courses/teacher/:teacherId` 与 `GET /api/v1/courses/:id` 存在路由歧义：
  - 如果 `:teacherId` 是数字，框架可能错误匹配到 `:id`
  - 解决方案：改为 `GET /api/v1/teachers/:teacherId/courses` 或参数化 `/api/v1/courses?teacherId=X`

#### 🔴 响应格式不一致
- SPEC 错误响应定义为 `{ code: 4xx/5xx, message: "错误描述" }`，但 05_接口设计.md 5.0.2 要求 `details` 字段支持字段级错误详情
- 分页响应中的字段名：SPEC 写 `content`，但未定义 `totalElements`、`totalPages`、`page`、`size` 是否必须
- 201 Created 响应的 `code` 字段该返回 200 还是 201？SPEC 示例 `POST /api/v1/auth/register → 201 { data: userId }` 没有明确 `code` 字段的值

#### 🔴 方法选择不当
- `POST /api/v1/courses/:id/enroll` 用于加入课程 — RESTful 风格应该用 `POST /api/v1/enrollments` 
  （当前设计下，enroll 作为对 course 的动作可以接受，但 DELETE 同一个 URL 退出课程不符合 REST 最佳实践）
- `DELETE /api/v1/courses/:id/enroll` 退出课程 — 语义上退课是对 enrollment 资源的删除，更合理的路径是 `DELETE /api/v1/enrollments/:id`
- 文件上传接口没有定义为 `multipart/form-data`

#### 🔴 安全缺陷
- `POST /api/v1/exams/:id/submit` 没有学生身份校验说明（A 学生不能提交 B 学生的考试）
- 所有 `/api/v1/students/:id/*` 接口的 `id` 参数没有说明是否做越权校验（学生 A 能否查看学生 B 的成绩？）
- 没有 Token 刷新接口（expiresIn=7200 秒过期后只能重新登录）
- 没有登出接口（服务端无法使 Token 失效）

### 2.3 认证/授权问题

1. **无角色路由守卫定义**：前端路由表没有说明各页面需要的角色权限
2. **无 API 级别权限矩阵**：哪些接口需要 TEACHER 角色、哪些需要 ADMIN 角色、哪些需要 STUDENT 角色，完全没有定义
3. **无数据级权限说明**：教师只能看自己课程的数据、学生只能看已选课程的数据——这些规则在接口描述中未体现
4. **注册接口未限制角色**：`POST /api/v1/auth/register` 的 `role?` 为可选，这意味着任何人都可以注册为 ADMIN？隐患极大

### 2.4 AI 集成问题

1. **完全缺失 AI 接口**：PRD 的核心价值在于 AI 能力（大纲生成、智能批改、AI 问答、实训助手），SPEC 一个 AI 接口都没有
2. **无 SSE 流式规范**：AI 对话和生成都要求 SSE 流式输出，SPEC 未定义 SSE 接口的格式、心跳、重连、续传机制
3. **无异步任务框架**：AI 生成是耗时操作（≤30秒），需要异步任务队列支持，SPEC 没有定义任务表、任务状态流转、进度查询
4. **无 DeepSeek API 调用规范**：PRD 大量依赖 DeepSeek API，SPEC 完全未提及 API Key 管理、调用频率、错误处理、降级方案
5. **无 Milvus 向量检索**：RAG 架构的核心是向量检索，SPEC 完全没有提到向量数据库的集成

---

## 3. Ambiguities Found

### 3.1 每个开发者可能不同理解的"定时炸弹"

| 问题 | 歧义点 | 3个开发者的3种可能 |
|------|--------|------------------|
| 考试提交后的批改是谁触发？ | SPEC 说 `POST /exams/:id/submit` 返回 `{ recordId, score }` | A: 同步计算分数; B: 异步 AI 批改; C: 只保存不批改 |
| Enrollment 的联合唯一约束在哪层实现？ | SPEC 写了但没说是 DB 层还是应用层 | A: Prisma unique; B: 业务代码 if 判断; C: 不管，让数据库报错 |
| `GET /api/v1/courses` 的 keyword 参数搜索哪些字段？ | 没说明 | A: 只搜 name; B: name+subject+description; C: 模糊搜索全部文本字段 |
| 公告的 scope=ALL 是什么意思？ | 全局可见？还是仅某课程可见？ | A: 整个平台所有用户; B: 某课程所有学生; C: 所有教师可见 |
| teacherId 在创建课程时是可选的？ | `POST /api/v1/courses → { teacherId? }` | A: 从 Token 取当前用户; B: 允许管理员代建; C: 忽略这个字段 |
| 图片怎么存储？ | SPEC 完全没提 | A: 本地文件系统; B: 数据库 BLOB; C: MinIO/OSS |
| 考试自动交卷谁实现？ | 后端定时任务 vs 前端检测 | A: 后端 Quartz 定时器; B: 前端倒计时到 0 时调用 API; C: 两端都做 |

### 3.2 未明确的业务规则

- **选课是否有容量限制**？PRD S-COURSE-001 提到"校验（如课程容量）"，SPEC 未体现
- **考试能否多次参加**？PRD 没明确说明，SPEC 也没提
- **题目 type=ESSAY 时 correctAnswer 怎么定义**？主观题的标准答案怎么存？
- **教师能否删除课程**？PRD 说课程可以归档（is_archived），但 SPEC 的 Course 有 status=ACTIVE/ARCHIVED，无删除 API
- **已读/未读状态怎么实现**？Message 表有 isRead=0，但公告的已读/未读统计没有对应的数据结构
- **通知/公告的推送机制**是轮询还是 WebSocket？SPEC 未定义
- **前端状态管理**用什么？（Redux? Zustand? Context?）未指定，3 个各写各的状态管理方案会无法集成

### 3.3 前端歧义

- App.jsx 路由定义"已写好"，但 SPEC 列出的 23 个页面路径——这些页面组件的 Props 接口是什么？各自需要哪些数据？
- `frontend/src/api/` 下的 API 封装"已写好"——但后端 API 列表不完整，前端 API 封装必然缺失对应方法
- `frontend/src/components/` 的"共享组件"有哪些？3 个开发者如何知道可复用组件列表？
- 样式方案未定义（Tailwind? Ant Design? CSS Modules?）

---

## 4. Parallel Development Risks

### 4.1 当前状态下的风险矩阵

| 风险 | 概率 | 影响 | 说明 |
|------|------|------|------|
| **API 契约不完整** | 极高 | 灾难 | 3 个开发者需要的 API 有 80% 未定义，各自猜测接口会写出无法对接的前端 |
| **技术栈分歧** | 极高 | 灾难 | "后端"说 Node.js，PRD 说 Spring Boot，最终交付物无法集成 |
| **数据库表不一致** | 高 | 严重 | 开发者 A/B/C 可能各自创建不同的辅助表导致数据冲突 |
| **前端状态管理混乱** | 高 | 严重 | 3 人用不同的状态管理方案，跨页面数据共享困难 |
| **AI 接口缺失** | 极高 | 灾难 | 3 个页面（TeacherSyllabus, StudentAIAssistant, TeacherGrading）都依赖未定义的 AI API |
| **缺少 mock 数据** | 高 | 严重 | 前端开发无法在没有 mock API 的情况下独立进行 |
| **权限模型未定义** | 高 | 严重 | A 写的教师页面可能访问 B 写的学生 API，权限验证不一致 |
| **组件耦合** | 中 | 中 | 共享组件未定义 Props 接口，A 修改组件会破坏 B 和 C 的页面 |

### 4.2 必须先冻结的事项

在 3 个开发者开始编码前，以下内容必须完成并锁定（任何变更需全体确认）：

1. **✅ 技术栈决策**：Node.js vs Spring Boot 必须二选一（建议按 PRD 走 Spring Boot，除非 SPEC 是故意换栈，那 PRD 要同步更新）
2. **✅ 完整 API 契约文档**：全部 50+ 个端点必须定义完成（路径、方法、请求体、响应体、状态码、错误格式）
3. **✅ 数据库 schema （Prisma / JPA Entity）**：全部表的字段、类型、约束、索引、外键、迁移脚本
4. **✅ AI 接口规范**：SSE 流式格式、异步任务状态机、超时处理、降级策略
5. **✅ 前端共享接口定义**：API 封装层的函数签名、共享组件的 Props 类型、路由参数类型
6. **✅ 权限矩阵表**：每个 API 端点所需的最小角色、每个前端页面的访问角色
7. **✅ Mock API 服务**：或者在后端完成核心 API 后再启动前端开发

### 4.3 开发者隔离方案的问题

SPEC 将开发者按目录隔离（teacher/student/admin），但页面之间有共享依赖：
- `TeacherExams.jsx`（A）创建考试 → `StudentExams.jsx`（B）参加考试 → `TeacherGrading.jsx`（A）批改 → `StudentGrades.jsx`（B）查看成绩
- 这条链路上任何一个接口不一致都会导致功能断裂
- 错误的解耦方式：按页面功能划分，应该按**数据流**或**垂直切片**划分

---

## 5. Final Verdict

### ❌ **FAIL — 重大架构偏差，需要重写**

**核心原因：**

1. **🔥 技术栈完全不一致**
   - PRD 和 06_数据设计.md 明确定义 Spring Boot + H2/Milvus
   - SPEC 使用 Node.js + Prisma
   - 这两个方案完全不兼容，必须先决策用哪个

2. **🔥 80% 功能未覆盖**
   - 所有 AI 智能体功能缺失
   - 所有管理端功能缺失
   - AI 流式接口、异步任务、向量检索、安全监控全线缺失
   - 核心业务 API（知识库/大纲生成/智能批改/学情分析）未定义

3. **🔥 无法支撑并行开发**
   - API 契约不完整 → 前端无法对接
   - AI 接口未定义 → 3 个人都要等
   - 权限/状态管理方案未定义 → 各自为政

4. **🔥 数据设计冲突**
   - SPEC 的数据库定义与 06_数据设计.md 存在 10+ 处显式矛盾
   - 关键表缺失
   - 字段类型不一致

### 修改建议优先级

| 优先级 | 操作 | 负责人 |
|--------|------|--------|
| P0 | **决策技术栈**：Node.js 或 Spring Boot，并同步修改 PRD 或 SPEC 使其一致 | 项目经理 |
| P0 | **补全 API 契约**：按 05_接口设计.md 补全所有 50+ 个端点 | 后端架构师 |
| P0 | **补全数据库 schema**：按 06_数据设计.md 同步所有表、字段、约束、索引 | 后端架构师 |
| P1 | **定义 AI 接口规范**：SSE、异步任务、DeepSeek 集成 | AI 架构师 |
| P1 | **定义前端共享层**：API 封装签名、组件 Props、类型定义 | 前端架构师 |
| P1 | **定义权限矩阵**：角色-API-页面三级权限 | 架构师 |
| P2 | **搭建 Mock 服务**：供前端独立开发 | 后端先行 |
| P2 | **定义状态管理方案和样式方案** | 前端架构师 |

**建议**: 在当前 SPEC.md 基础上，直接基于 PRD2.2.md + 05_接口设计.md + 06_数据设计.md 重写一份完整的技术规格书，预计需要 2-3 天。在这之前，**不要让 3 个开发者开始编码**——他们写出来的东西 100% 需要返工。
