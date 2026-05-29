# SmartEdu 智能教育平台

> 接手项目请先读这个文件

---

## 快速启动

### 方式一：WSL2/Linux 环境
```bash
cd ~/smartedu
bash start.sh
# 脚本自动检测端口，前端 3000 或 3001
# 打开脚本提示的地址
```

### 方式二：Windows 11 (原生，无 WSL)
**前提：安装 JDK 17 + Node.js 18+**
```cmd
cd smartedu
双击 start.bat
# 或命令行运行 start.bat
```

### 方式三：Docker Compose（任意环境）
```bash
cd smartedu
cp .env.example .env
docker compose up -d
```

### 默认账号
| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 教师 | teacher | teacher123 |
| 学生 | student | student123 |

---

## 项目结构

```
smartedu/
├── start.sh               # 一键启动脚本
├── docker-compose.yml      # Docker 编排 (6服务)
├── PROJECT_README.md       # 本文件
├── FRONTEND_FUNCTIONS.md   # 前端功能清单
│
├── backend/                # Spring Boot 后端 (Java 17)
│   ├── pom.xml             # Maven 构建
│   ├── Dockerfile          # 容器构建
│   └── src/main/java/com/smartedu/
│       ├── SmartEduApplication.java
│       ├── config/         # RedisConfig, WebConfig
│       ├── controller/     # 17 个 Controller
│       ├── service/        # 业务逻辑层
│       ├── repository/     # 数据访问层
│       ├── entity/         # JPA 实体 (18张表)
│       ├── security/       # JWT 认证
│       ├── dto/            # 数据传输对象
│       ├── enums/          # 枚举
│       └── exception/      # 异常处理
│
├── frontend/               # React 18 + Vite + Ant Design
│   ├── package.json        # npm 依赖
│   ├── vite.config.js      # 构建配置 (含API代理)
│   └── src/
│       ├── App.jsx         # 路由 (28条)
│       ├── api/            # 13个 API 模块
│       ├── pages/          # 28个页面
│       │   ├── admin/      # 6个管理端页面
│       │   ├── teacher/    # 9个教师端页面
│       │   └── student/    # 12个学生端页面
│       ├── components/     # 共享组件
│       ├── hooks/          # 自定义 Hook
│       └── utils/          # 工具函数
│
├── python_services/        # FastAPI AI 服务
│   ├── main.py             # 29条路由
│   ├── agents/             # 4个 AI 代理
│   ├── models/             # 数据模型
│   └── utils/              # 工具类
│
├── database/               # SQL 脚本
├── e2e-tests/              # Playwright 自动化测试
│   └── run.js              # 测试脚本 (22场景)
│
├── PRD 文档 (*.md)         # 产品需求说明书
└── .env                    # 环境变量配置
```

---

## 技术栈

| 层 | 技术 | 版本 |
|----|------|------|
| 后端框架 | Spring Boot | 3.2.5 |
| 数据库 | H2 (文件模式) | 2.2.224 |
| 缓存 | Redis | 7.2 (可选) |
| 认证 | JWT (jjwt 0.12.5) | — |
| 前端框架 | React | 18 |
| 构建工具 | Vite | 6.4 |
| UI 库 | Ant Design | 5 |
| 图表 | ECharts | 5.5 |
| AI 服务 | FastAPI + DeepSeek | — |
| 向量库 | Milvus | 2.4 |
| 测试 | Playwright | 1.60 |

---

## 测试

```bash
# 后端集成测试
cd backend && mvn test -Dtest=SmarteduIntegrationTest

# 前端 E2E 测试
cd e2e-tests && LD_LIBRARY_PATH=~/tools/chromium-libs node run.js
```

---

## 注意事项

1. **健康检查显示 DOWN** — 因为没有 Redis，但不影响业务功能
2. **端口 3000 可能被占用** — Vite 自动切到 3001，start.sh 会检测并显示正确端口
3. **H2 数据库** — 数据文件在 `backend/data/`，删掉可重置
4. **DeepSeek API Key** — 编辑 `.env`，不配置时走 mock 模式
5. **Docker Desktop** — 需确保正在运行，start.sh 会自动检查

---

## 已知问题

| # | 问题 | 状态 |
|---|------|------|
| 1 | Redis 不可用时健康检查 DOWN | 非阻塞 |
| 2 | 消息功能已对接真实 API | 已修复 |
| 3 | 所有前端修复完成 | 已修复 |
| 4 | Docker 桌面需手动启动 | 已知限制 |
