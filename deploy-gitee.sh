#!/usr/bin/env bash

# ============================================
# Gitee Pages 自动部署脚本
# 使用方法：./deploy-gitee.sh
# ============================================

set -e

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  HeartTree 拾心 - Gitee Pages 部署${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# 检查 Node 版本
echo -e "${YELLOW}[1/5] 检查环境...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}错误：未找到 npm，请先安装 Node.js${NC}"
    exit 1
fi

echo -e "Node 版本: $(node --version)"
echo -e "npm 版本: $(npm --version)"
echo ""

# 安装依赖（如果 node_modules 不存在）
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}[2/5] 安装依赖...${NC}"
    npm install
else
    echo -e "${YELLOW}[2/5] 依赖已安装，跳过${NC}"
fi
echo ""

# 构建项目
echo -e "${YELLOW}[3/5] 构建项目...${NC}"
npm run build
echo -e "${GREEN}构建完成！${NC}"
echo ""

# 进入 dist 目录并创建 git 仓库
echo -e "${YELLOW}[4/5] 准备部署文件...${NC}"
cd dist

# 复制 index.html 到 404.html（解决 SPA 路由刷新 404 问题）
cp index.html 404.html

# 初始化 git 仓库
git init
git add -A
git commit -m "deploy: $(date '+%Y-%m-%d %H:%M:%S')"

echo -e "${GREEN}部署文件已准备好！${NC}"
echo ""

cd ..

echo -e "${YELLOW}[5/5] 推送到 Gitee${NC}"
echo ""
echo -e "请执行以下命令推送到 Gitee Pages:"
echo ""
echo -e "  cd dist"
echo -e "  git remote add origin <你的-gitee-仓库地址>.git"
echo -e "  git push -f origin master:pages"
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  部署完成后访问地址：${NC}"
echo -e "  https://<用户名>.gitee.io/<仓库名>/"
echo -e "${GREEN}========================================${NC}"
echo ""
