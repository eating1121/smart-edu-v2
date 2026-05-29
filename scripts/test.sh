#!/bin/bash
# SmartEdu v2 一键测试脚本
# 用法: bash scripts/test.sh                    # 启动服务 + 跑测试
#       bash scripts/test.sh --skip-start       # 仅跑测试（服务已运行时）
#       bash scripts/test.sh --scope=admin      # 指定测试范围

set -e

export PATH="/home/lusen/.local/share/fnm/aliases/default/bin:$PATH"
export LD_LIBRARY_PATH="/home/lusen/.local/share/chromium-libs:$LD_LIBRARY_PATH"

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SCOPE="${SCOPE:-admin}"

echo "🧪 SmartEdu v2 测试脚本"
echo "========================"

# 启动服务（除非指定 --skip-start）
if [ "$1" != "--skip-start" ]; then
    echo "📌 启动服务..."
    bash "$PROJECT_DIR/scripts/dev.sh"
    sleep 2
fi

# 运行 Playwright 测试
echo ""
echo "🧪 运行测试 (scope=${SCOPE})..."
cd "$PROJECT_DIR/frontend"

case "$SCOPE" in
    admin)
        node tests/admin-full-test.spec.js
        ;;
    *)
        echo "未知测试范围: $SCOPE"
        exit 1
        ;;
esac

echo ""
echo "✅ 测试完成"
echo "📄 查看报告: reports/"
