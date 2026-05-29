# SmartEDU v2 — 智能教育平台

> **版本**: 2.0.0 | **协议**: MIT  
> **前端**: React 18 + Vite 6 + Ant Design 5 + ECharts 5  
> **后端**: Node.js + Express + Prisma + SQLite  
> **测试**: Playwright 1.60+

---

## 🚀 5 秒开发体验保证

任何人改完代码，整个项目在 **5 秒内**完全可用：

| 改了什么 | 生效时间 | 原理 |
|----------|---------|------|
| 前端 JSX/CSS/JS | **即时（< 1s）** | Vite HMR 热替换 |
| 后端 API/逻辑 | **~1s** | nodemon 自动重启 |
| Prisma Schema | **~2s** | `db push --skip-generate` |
| 数据库 | **0s（不重启）** | 独立进程，不受代码改动影响 |

---

## ⚡ 快速开始

```bash
# 1. 安装依赖
cd backend && npm install
cd ../frontend && npm install
cd ..

# 2. 初始化数据库
npm run setup

# 3. 一键启动前后端（热重载）
npm run dev
```

打开 **http://localhost:3022**，改代码即生效。

---

## 📋 命令手册

| 命令 | 作用 |
|------|------|
| `npm run dev` | 同时启动前后端（热重载） |
| `npm run dev:backend` | 仅启动后端（nodemon, :8022） |
| `npm run dev:frontend` | 仅启动前端（Vite, :3022） |
| `npm run dev:stop` | 停掉 8022 和 3022 端口 |
| `npm run dev:restart` | 停掉 → 重启 |
| `npm run setup` | 初始化/同步数据库 |
| `npm test` | 运行管理端 Playwright 测试 |

---

## 🧪 测试

三端全量 Playwright 测试（共 193 条）：

```bash
# 管理端（64条）
npm run test:admin

# 教师端（71条）— 需先启动 test-teacher 服务
npm run test:teacher

# 学生端（58条）— 需先启动 test-student 服务
npm run test:student
```

---

## 🏗 项目结构

```
smart-edu-v2/
├── frontend/              # React + Vite 前端
│   ├── src/
│   │   ├── pages/         # 28 个页面
│   │   │   ├── student/   # 12 页
│   │   │   ├── teacher/   # 9 页
│   │   │   ├── admin/     # 5 页
│   │   │   └── auth/      # 2 页
│   │   ├── api/           # 14 个 API 模块
│   │   └── components/    # 通用组件
│   └── tests/             # 管理端 Playwright 测试
├── backend/               # Node.js + Express 后端
│   ├── src/routes/        # 14 个路由文件
│   └── prisma/            # 19 张表 + 种子数据
├── original-v1-design/    # 原始 PRD 设计文档
└── test-reports/          # 测试报告
```

---

## 🔌 端口说明

| 服务 | 端口 | 说明 |
|------|------|------|
| 前端开发服务器 | **3022** | Vite HMR |
| 后端 API 服务器 | **8022** | nodemon 热重载 |
| 管理端测试 | 3013→8083 | 独立测试实例 |
| 教师端测试 | 3011→8081 | 独立测试实例 |
| 学生端测试 | 3012→8082 | 独立测试实例 |

---

## 📊 数据统计

- **28** 个前端页面
- **19** 张数据库表
- **31** 道预置题目
- **10** 个预置用户（1 管理员 + 3 教师 + 6 学生）
- **193** 条全量 Playwright 测试
