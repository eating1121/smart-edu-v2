#!/bin/bash
# SmartEdu v2 一键启动脚本
# 用法: bash scripts/dev.sh          # 仅启动服务
#       bash scripts/dev.sh --reset  # 重置数据库后启动

set -e

export PATH="/home/lusen/.local/share/fnm/aliases/default/bin:$PATH"
export LD_LIBRARY_PATH="/home/lusen/.local/share/chromium-libs:$LD_LIBRARY_PATH"

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
FRONTEND_PORT="${FRONTEND_PORT:-3001}"
BACKEND_PORT="${BACKEND_PORT:-8080}"

echo "🚀 SmartEdu v2 启动脚本"
echo "========================"

# 1. 杀掉已占用的端口
echo "📌 清理端口..."
kill $(lsof -t -i:${BACKEND_PORT} 2>/dev/null) 2>/dev/null || true
kill $(lsof -t -i:${FRONTEND_PORT} 2>/dev/null) 2>/dev/null || true
sleep 1

# 2. 数据库
if [ "$1" = "--reset" ] || [ ! -f "$PROJECT_DIR/backend/prisma/dev.db" ]; then
    echo "📦 初始化数据库..."
    cd "$PROJECT_DIR/backend"
    rm -f prisma/dev.db
    npx prisma db push --accept-data-loss 2>&1 | tail -1
    node prisma/seed.js 2>&1 | tail -1
    node src/seed-initial-data.js 2>&1 | tail -1
    cd "$PROJECT_DIR"
else
    echo "📦 数据库已存在，跳过初始化"
fi

# 3. 启动后端
echo "🔧 启动后端 (端口 ${BACKEND_PORT})..."
cd "$PROJECT_DIR/backend"
nohup npm run dev > /tmp/smartedu-backend.log 2>&1 &
BACKEND_PID=$!
echo "   PID: $BACKEND_PID"

# 4. 启动前端
echo "🎨 启动前端 (端口 ${FRONTEND_PORT})..."
cd "$PROJECT_DIR/frontend"
nohup npx vite --port ${FRONTEND_PORT} --host > /tmp/smartedu-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   PID: $FRONTEND_PID"

# 5. 等待就绪
echo "⏳ 等待服务就绪..."
sleep 3

# 6. 验证
BACKEND_OK=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:${BACKEND_PORT}/api/v1/monitor/health 2>/dev/null || echo "000")
FRONTEND_OK=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:${FRONTEND_PORT}/login 2>/dev/null || echo "000")

echo "========================"
if [ "$BACKEND_OK" = "200" ]; then
    echo "✅ 后端运行正常 → http://localhost:${BACKEND_PORT}"
else
    echo "❌ 后端启动异常 (HTTP ${BACKEND_OK})，查看日志: cat /tmp/smartedu-backend.log"
fi

if [ "$FRONTEND_OK" = "200" ]; then
    echo "✅ 前端运行正常 → http://localhost:${FRONTEND_PORT}"
else
    echo "❌ 前端启动异常 (HTTP ${FRONTEND_OK})，查看日志: cat /tmp/smartedu-frontend.log"
fi
echo ""
echo "📖 登录账号:"
echo "   管理员: admin / admin123"
echo "   教师:   teacher / teacher123"
echo "   学生:   student / student123"
echo ""
echo "🛑 停止服务: kill $BACKEND_PID $FRONTEND_PID"
