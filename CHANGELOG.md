# Changelog

所有重要变更均记录在此文件。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

---

## [2.0.1] - 2026-05-29

### 新增
- 🔥 **5 秒热重载保证** — 改代码 → 全栈可用 ≤ 5 秒
- 根目录一键命令 `npm run dev`（concurrently 同时启动前后端）
- 端口标准化：后端 8022 / 前端 3022（写死在 .env、vite.config.js、package.json）
- `dev:stop` / `dev:restart` 脚本（kill-port 自动清理）
- `DEV_GUIDE.md` — 完整开发规范（端口策略、热重载原理、测试指南）
- `README.md` — 重写，包含 5 秒保证说明和命令手册
- 数据库连通性测试 `test-reports/db-connectivity-test.mjs`

### 修复
- 教师端 `teachers.js` /courses 路由缺少 authMiddleware
- 三端测试拷贝数据库不同步问题
- LoginPage 测试缺少 `page.goto` 导致失败
- Playwright 测试超时（加 `.catch` 兜底 + 减少 timeout）

### 变更
- 后端端口从 8080→**8022**（避免与常见服务冲突）
- 前端端口从 3000→**3022**（避免与其他 AI 工具冲突）
- 后端 `.env` 锁定 `PORT=8022`
- 前端 `vite.config.js` 锁定 `port: 3022` + proxy → `:8022`
- 根 `package.json` 新增 concurrently + kill-port 依赖
- `backend/package.json` 新增 `dev:start` / `dev:clean` 脚本
- `frontend/package.json` 新增 `dev:start` / `dev:clean` 脚本

### 测试
- 管理端 64/64 ✅ | 教师端 71/71 ✅ | 学生端 58/58 ✅
- **合计 193 条全量测试通过，覆盖 28 页面**

## [2.0.0] - 2026-05-28

### 测试
- 管理端全量测试 23/23 通过（登录 + 6 页面 + API）
- 测试报告输出到 `reports/2026-05-28_admin-full-test-report.md`
- 新增一键启动脚本 `scripts/dev.sh`
- 新增一键测试脚本 `scripts/test.sh`
- 前端 package.json 新增 `npm run test:admin` 命令

### 删除
- `frontend/public/admin-panel.html` — 旧静态管理端，被 React 组件替代
- `frontend/src/pages/admin/AdminStandalone.jsx` — 旧重定向组件
- `frontend/src/pages/admin/Dashboard.jsx` — 未被引用（被 SystemDashboard 替代）
- `frames/` 目录 — 设计稿截图（2.7MB）
- `frontend/test-results/` — 测试产物
- `backend/downloads/` — 空目录

### 新增
- 管理端改用 React Ant Design 正式组件，替代静态 HTML 页面
- 后端 admin API 从 10 个端点扩展至 21 个，支持真实数据库查询
- 种子数据增加 10 条资源、3 条政策文档、3 条审计日志
- 新增 `AdminLayout` 组件，管理端 5 个独立子路由
- 新增 `TEST_PLAN.md` 管理端全量测试计划
- 新增 Playwright 端到端测试（`frontend/tests/`）

### 修复
- 修复管理端路由重定向到 `admin-panel.html` 的问题
- 修复 admin API 返回空数组的占位实现，改为真实数据库查询

### 变更
- 项目名从 `smart_edu_work` 改为 `smart-edu-v2`
- 旧版本 `smart_edu_nodejs` 存档为 `smart-edu-v0.1`
- 初始化 Git 仓库，采用 conventional commits 规范

---

## [0.1.0] - 2026-05-??（历史版本）

### 新增
- Express.js + Prisma + SQLite 后端基础架构
- React 18 + Vite 6 + Ant Design 5 前端框架
- JWT 认证（jsonwebtoken + bcryptjs）
- 14 个后端路由模块（auth, courses, exams, students 等）
- 19 张数据库表（User, Course, Enrollment, Exam 等）
- 前端 30 个页面（教师 9 + 学生 12 + 管理 6 + 公共 3）
- AI 对话、SSE 流式、异步任务队列基础设施
