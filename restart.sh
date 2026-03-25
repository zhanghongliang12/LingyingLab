#!/bin/bash

# Waoowaoo 项目快速重启脚本
# 同时启动 Vue 前端和 Python 后端

echo "=========================================="
echo "  Waoowaoo 服务重启脚本"
echo "=========================================="

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend-python"
FRONTEND_DIR="$PROJECT_ROOT/frontend-vue"

echo ""
echo "[1/4] 停止现有服务..."
lsof -ti :5173 | xargs kill 2>/dev/null
lsof -ti :8000 | xargs kill 2>/dev/null
sleep 1
echo "     已停止端口 5173 和 8000 上的服务"

echo ""
echo "[2/4] 激活 Conda 环境..."
source /opt/anaconda3/etc/profile.d/conda.sh
conda activate waoowaoo
if [ $? -ne 0 ]; then
    echo "     错误：无法激活 waoowaoo 环境，请先创建该环境"
    echo "     运行: conda create -n waoowaoo python=3.11"
    exit 1
fi
echo "     已激活 waoowaoo 环境"

echo ""
echo "[3/4] 启动后端服务 (端口 8000)..."
PYTHONPATH="$BACKEND_DIR" nohup uvicorn app.main:app \
    --host 0.0.0.0 \
    --port 8000 \
    --app-dir "$BACKEND_DIR" \
    > /tmp/python-backend.log 2>&1 &
BACKEND_PID=$!
echo "     后端 PID: $BACKEND_PID"
sleep 2

echo ""
echo "[4/4] 启动前端服务 (端口 5173)..."
nohup npm run dev --prefix "$FRONTEND_DIR" > /tmp/vue-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "     前端 PID: $FRONTEND_PID"
sleep 3

echo ""
echo "=========================================="
echo "  服务状态检查"
echo "=========================================="

# 检查后端
if curl -s http://localhost:8000/docs > /dev/null 2>&1; then
    echo "  [OK] 后端服务: http://localhost:8000"
else
    echo "  [WARN] 后端服务可能未就绪，请检查日志:"
    echo "        tail -f /tmp/python-backend.log"
fi

# 检查前端
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo "  [OK] 前端服务: http://localhost:5173"
else
    echo "  [WARN] 前端服务可能未就绪，请检查日志:"
    echo "        tail -f /tmp/vue-frontend.log"
fi

echo ""
echo "=========================================="
echo "  访问地址"
echo "=========================================="
echo "  前端 (中文): http://localhost:5173/zh"
echo "  前端 (英文): http://localhost:5173/en"
echo "  API 文档:    http://localhost:8000/docs"
echo ""
echo "  日志文件:"
echo "    后端: /tmp/python-backend.log"
echo "    前端: /tmp/vue-frontend.log"
echo "=========================================="
