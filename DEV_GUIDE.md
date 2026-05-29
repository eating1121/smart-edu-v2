# SmartEDU v2 开发指南

## 📐 架构决策

### 5 秒热重载保证（硬性规定）

本项目所有配置围绕一个核心指标设计：**任何人改完代码 → 全栈可验证 ≤ 5 秒**。

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  改前端代码   │ →  │ Vite HMR     │ →  │ 浏览器即时刷新 │  < 1s
└──────────────┘    └──────────────┘    └──────────────┘
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  改后端代码   │ →  │ nodemon 重启  │ →  │ API 恢复响应  │  ~1s
└──────────────┘    └──────────────┘    └──────────────┘
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  改 Prisma   │ →  │ db push + gen │ →  │ 服务自动重启  │  ~2s
└──────────────┘    └──────────────┘    └──────────────┘
```

### 端口策略（写死，不冲突）

| 服务 | 端口 | 启动方式 |
|------|------|---------|
| 后端 API | **8022** | `nodemon src/index.js` |
| 前端 Dev Server | **3022** | `vite --port 3022` |
| 管理端测试 | 3013→8083 | 独立实例 |
| 教师端测试 | 3011→8081 | 独立实例 |
| 学生端测试 | 3012→8082 | 独立实例 |

端口已在以下位置写死：

| 文件 | 内容 |
|------|------|
| `backend/.env` | `PORT=8022` |
| `frontend/vite.config.js` | `server.port: 3022`, `proxy.target: :8022` |
| `backend/package.json` | `dev:start` 含 `kill-port 8022` |
| `frontend/package.json` | `dev:start` 含 `kill-port 3022` |
| 根 `package.json` | `dev:stop` → `kill-port 8022 3022` |

**禁止**在以下端口启动任何服务：8021, 8080, 3000, 3001（有历史残留风险）。

---

## 🛠 开发工作流

### 日常开发

```bash
# 终端 1：启动全部（前端 + 后端）
npm run dev

# 然后直接改代码：
# - 改 frontend/src/ → 浏览器立刻刷新（Vite HMR）
# - 改 backend/src/ → nodemon 自动重启（~1s）
# - 改 backend/prisma/schema.prisma → 手动执行 npm run setup
```

### 改数据库 Schema

```bash
npm run setup
# 等价于:
#   cd backend
#   npx prisma db push --skip-generate   # 同步表结构（0.85s）
#   npx prisma generate                  # 生成客户端（1.26s）
# 服务自动重启（nodemon）
```

### 重置数据库

```bash
cd backend
npm run db:reset
# 删除 dev.db → prisma db push → 重新灌种子数据
```

---

## 🧪 测试

### 单端测试

```bash
# 管理端（需先启动 admin 测试实例）
cd test-admin/frontend
npx playwright test tests/admin-full-test.spec.js

# 教师端
cd test-teacher/frontend
npx playwright test tests/teacher-full-test.spec.js

# 学生端
cd test-student/frontend
npx playwright test tests/student-full-test.spec.js
```

### 测试覆盖

| 端 | 用例数 | 覆盖页数 |
|----|--------|---------|
| 管理端 | 64 | 5 管理页 + 1 登录页 |
| 教师端 | 71 | 9 页面 |
| 学生端 | 58 | 12 页面 |
| **合计** | **193** | **28 页面** |

---

## 📁 关键文件索引

| 文件 | 说明 |
|------|------|
| `backend/.env` | 后端端口等配置 |
| `frontend/vite.config.js` | Vite 端口 + API 代理 |
| `backend/prisma/schema.prisma` | 数据库 19 张表定义 |
| `backend/prisma/seed.js` | 种子数据（545行） |
| `backend/src/middleware/auth.js` | JWT 认证中间件 |
| `frontend/src/api/client.js` | Axios 统一请求客户端 |
| `frontend/src/App.jsx` | 28 条路由定义 |
| `test-reports/` | 测试报告 + 快照 |

---

## ⚠️ 已知约束

1. **端口 8022/3022 被占** → `npm run dev:stop` 杀掉再试
2. **改了 schema 后** → 必须执行 `npm run setup`，nodemon 不会自动检测 Prisma 文件
3. **生产构建** → `cd frontend && npm run build`，产物在 `frontend/dist/`
4. **测试三端** → 测试拷贝与主项目代码不同步时，手动 `cp backend/prisma/dev.db test-*/backend/prisma/`
