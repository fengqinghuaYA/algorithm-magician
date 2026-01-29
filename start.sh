#!/bin/bash

# 算法魔术师快速启动脚本

echo "🎩 算法魔术师 - Algorithm Magician"
echo ""

# 检查 node_modules 是否存在
if [ ! -d "node_modules" ]; then
    echo "📦 检测到依赖未安装，正在安装..."
    npm install
    echo ""
fi

# 默认监控 examples 文件夹
WATCH_PATH="${1:-./examples}"

echo "🚀 启动算法魔术师..."
echo "📁 监控路径: $WATCH_PATH"
echo ""
echo "💡 提示: 按 Ctrl+C 可以退出"
echo ""

# 启动工具
node index.js --watch "$WATCH_PATH"

