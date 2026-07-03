<div align="center">

![HeartTree 拾心](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=minimal%20logo%20of%20a%20glowing%20heart%20shape%20tree%20with%20stars%20in%20deep%20space%20dark%20background%20warm%20amber%20glow%20elegant%20minimal&image_size=square)

# 💗 HeartTree 拾心

**基于「空间与时间维度」的情绪表达与共鸣 App**

[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06b6d4?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-latest-ff4081?style=flat-square)](https://www.framer.com/motion/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](#许可证)

[在线体验（部署后替换）](#部署) · [产品亮点](#-产品亮点) · [快速开始](#-快速开始) · [部署指南](#-部署指南)

</div>

---

## 🌌 项目介绍

### 产品理念

HeartTree 拾心是一款基于「空间与时间维度」的情绪表达与共鸣 App。

**核心隐喻**：情绪不是被"发射"或"丢弃"的树洞/漂流瓶，而是像放入河流中的一盏灯，会自然流动，最终遇见同频的陌生人，产生"共鸣回响"。

### 目标用户

- 18-35 岁城市年轻人（职场人、大学生、自由职业者）
- 心理健康从业者
- 深夜独处想倾诉又不想打扰朋友的人
- 情绪低落时想被看见而非被解决的人

### 产品差异化

用 **空间美学 + 正向匿名共鸣**，替代"熟人社交的人设压力"和"匿名社区的情绪垃圾场"。

---

## ✨ 产品亮点

### 六大核心模块

| 模块 | 描述 | 亮点 |
|------|------|------|
| **🌊 放流** | 选择情绪，写下心绪，放流到心之河流 | 三段式仪式感动画（涟漪扩散 → 光球汇聚 → 共鸣回传） |
| **💫 共鸣波** | 浏览来自陌生人的情绪卡片 | 呼吸光环动效 + 一键共鸣/回应/收藏 |
| **🏙️ 城市心情** | 感受一座城市的情绪温度 | 网格热力图 + 情绪分布榜进度条动画 |
| **👣 情绪足迹** | 记录每一颗心走过的痕迹 | 竖向时间轴 + 情绪色圆点 + 历史卡片 |
| **💌 时空信件** | 把心事交给时间 | 写给未来的自己/特定的人/陌生人，定时启封 |
| **💗 拾心者** | AI 心灵伴侣，温柔倾听 | 打字机动画 + 关键词智能回复 + 共情式回应 |

### 设计特色

- **深空 + 温暖光晕**：克制、高级、带仪式感的视觉风格
- **星空粒子背景**：Canvas 实现的缓慢漂浮星点，营造空间感
- **8 种情绪主题色**：每种情绪对应专属色彩 + 柔光光晕
- **衬线体标题**：Noto Serif SC 营造仪式感
- **呼吸感动效**：所有过渡都有"呼吸感"，而非生硬切换
- **移动端优先**：桌面端手机壳居中展示，移动端全屏自适应

---

## 🛠️ 技术栈

### 前端框架

- **React 19** - UI 框架
- **TypeScript 6.x** - 类型安全
- **Vite 8** - 构建工具（极速热更新）

### 样式与动效

- **Tailwind CSS 3** - 原子化 CSS
- **Framer Motion** - 流畅的声明式动画
- **Lucide React** - 线性图标库

### 设计资源

- **字体**：Noto Serif SC（标题衬线）+ Noto Sans SC（正文）
- **色彩系统**：自定义 CSS 变量 + 8 种情绪主题色

### 项目特性

- ✅ 移动端优先响应式设计
- ✅ 桌面端 iPhone 手机壳模拟
- ✅ 全量前端 Mock 数据（无需后端）
- ✅ TypeScript 全类型覆盖
- ✅ 零配置部署到 Vercel / Netlify

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装与运行

```bash
# 1. 进入项目目录
cd hearttree-demo

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
```

启动后访问 **http://localhost:5173** 即可体验。

### 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（默认端口 5173） |
| `npm run build` | 构建生产版本到 `dist/` 目录 |
| `npm run preview` | 预览生产构建（默认端口 4173） |
| `npm run lint` | 代码检查（oxlint） |

---

## 📁 项目结构

```
├── src/
│   ├── components/           # 通用组件
│   │   ├── PhoneFrame.tsx       # 手机壳容器（桌面居中/移动全屏）
│   │   ├── TabBar.tsx           # 底部 Tab 导航栏
│   │   ├── StarryBg.tsx         # 星空粒子背景（Canvas）
│   │   ├── EmotionPill.tsx      # 情绪标签药丸按钮
│   │   └── Modal.tsx            # 通用弹层组件
│   ├── pages/                # 六大模块页面
│   │   ├── ReleasePage.tsx      # 放流（首页，核心体验）
│   │   ├── ResonancePage.tsx    # 共鸣波（信息流）
│   │   ├── CityPage.tsx         # 城市心情（热力图+分布榜）
│   │   ├── FootprintPage.tsx    # 情绪足迹（时间轴）
│   │   ├── LetterPage.tsx       # 时空信件（写信+列表）
│   │   └── CompanionPage.tsx    # 拾心者（AI 伴侣）
│   ├── mock/                 # Mock 数据
│   │   ├── emotions.ts          # 8 种情绪定义
│   │   ├── resonance.ts         # 共鸣回传文案池 + 信息流
│   │   ├── timeline.ts          # 情绪足迹历史
│   │   ├── letters.ts           # 时空信件数据
│   │   ├── city.ts              # 城市心情统计 + 热力点
│   │   └── companion.ts         # AI 回复语料 + 关键词规则
│   ├── types/                # TypeScript 类型定义
│   │   └── index.ts
│   ├── App.tsx               # 应用入口（Tab 切换 + 路由）
│   ├── main.tsx              # React 渲染入口
│   └── index.css             # Tailwind + 全局样式 + CSS 变量
├── public/                   # 静态资源
├── index.html                # HTML 模板
├── tailwind.config.js        # Tailwind 配置
├── postcss.config.js         # PostCSS 配置
├── tsconfig.json             # TypeScript 配置
├── vite.config.ts            # Vite 配置
└── package.json              # 项目依赖
```

---

## 🎨 设计系统

### 色彩系统

#### 背景色阶（深色系）

| 变量名 | 色值 | 用途 |
|--------|------|------|
| `--void` | `#06080F` | 最深背景（页面底色） |
| `--deep` | `#0B0D14` | 次级背景 |
| `--surface` | `#121520` | 卡片背景 |
| `--elevate` | `#1A1D2B` | 悬浮层/输入框 |
| `--border` | `#252A3D` | 边框线 |

#### 文字色阶

| 变量名 | 色值 | 用途 |
|--------|------|------|
| `--ink` | `#F0EDE8` | 主文字（米白） |
| `--ink-soft` | `#B8BCC8` | 次文字 |
| `--ink-muted` | `#6A6F80` | 辅助/时间戳 |

#### 情绪主题色（8 种）

| 情绪 | Emoji | 主色 | 软色调（15%） |
|------|-------|------|--------------|
| 喜悦 | ✨ | `#E8C87A` (gold) | `rgba(232, 200, 122, 0.15)` |
| 兴奋 | 🎆 | `#F0B86E` (amber) | `rgba(240, 184, 110, 0.15)` |
| 爱意 | 🌸 | `#D4859A` (rose) | `rgba(212, 133, 154, 0.15)` |
| 宁静 | 🌿 | `#6ECFB8` (teal) | `rgba(110, 207, 184, 0.15)` |
| 好奇 | 🔮 | `#9B8EC4` (lavender) | `rgba(155, 142, 196, 0.15)` |
| 惊叹 | 🌌 | `#7AB8E8` (sky) | `rgba(122, 184, 232, 0.15)` |
| 沉思 | 🌙 | `#9B8EC4` (lavender) | `rgba(155, 142, 196, 0.15)` |
| 热忱 | 🔥 | `#E8917A` (coral) | `rgba(232, 145, 122, 0.15)` |

### 字体

- **标题**：Noto Serif SC（思源宋体，衬线体），字间距 2-4px，营造仪式感
- **正文**：Noto Sans SC（思源黑体），清晰易读

### 动效原则

- **呼吸感**：所有过渡使用 easeOut / spring，避免生硬
- **微反馈**：按钮点击缩放、Tab 切换位移、情绪选择高亮
- **仪式感**：放流动画分三阶段，总时长约 3.5 秒
- **性能优先**：优先使用 CSS transform / opacity，Canvas 粒子控制数量

---

## 🌐 部署指南

### 方式一：Vercel 一键部署（推荐）

Vercel 对 Vite 项目有完美的原生支持，零配置即可部署。

#### 方法 A：网页端导入（最简单）

1. 打开 [vercel.com/new](https://vercel.com/new)
2. 使用 GitHub / Email 登录 Vercel
3. 点击 **Add New...** → **Project**
4. 选择 **Import Third-Party Git Repository** 或直接 **Upload**
   - 如果代码在 GitHub，选择对应仓库
   - 如果是本地项目，选择 **Other** → **Upload**，上传整个项目文件夹
5. Vercel 会自动识别为 Vite 项目，保持默认配置
6. 点击 **Deploy**，等待约 1-2 分钟
7. 部署成功后获得 `https://xxx.vercel.app` 格式的公网链接

#### 方法 B：CLI 命令行部署

```bash
# 1. 全局安装 Vercel CLI
npm install -g vercel

# 2. 登录 Vercel 账号
vercel login

# 3. 在项目根目录执行
cd hearttree-demo
vercel

# 4. 按提示操作：
#    ? Set up and deploy "hearttree-demo"? → Y
#    ? Which scope do you want to deploy to? → 选择你的账号
#    ? Link to existing project? → N
#    ? What's your project's name? → hearttree-demo (自定义)
#    ? In which directory is your code located? → ./
#    ? Want to modify these settings? → N

# 5. 首次部署完成后（预览环境），部署到生产环境
vercel --prod
```

#### 更新部署

```bash
# 修改代码后，重新部署到生产环境
vercel --prod
```

### 方式二：Netlify 部署

#### 方法 A：网页端拖拽部署

1. 打开 [app.netlify.com/drop](https://app.netlify.com/drop)
2. 执行 `npm run build` 生成 `dist/` 目录
3. 将 `dist/` 文件夹拖拽到网页中
4. 几秒后获得公网链接

#### 方法 B：CLI 部署

```bash
# 1. 安装 Netlify CLI
npm install -g netlify-cli

# 2. 登录
netlify login

# 3. 构建并部署
npm run build
netlify deploy --prod --dir=dist
```

### 方式三：任意静态文件托管

本项目是纯静态站点，`dist/` 目录可以部署到任何支持静态文件托管的平台：

- GitHub Pages
- Cloudflare Pages
- 阿里云 OSS / 腾讯云 COS
- 自己的 Nginx 服务器

---

## 📱 响应式适配

### 桌面端（≥ 768px）

- iPhone 14 尺寸手机壳（390 × 844px）居中展示
- 灵动岛刘海 + 安全区留白
- 模拟真实 App 观感

### 移动端（< 768px）

- 全屏自适应，隐藏手机壳
- 支持安全区适配（刘海屏 / 灵动岛）
- 触摸优化，移除点击高亮

---

## 🧩 核心交互流程

### 放流仪式（核心体验）

```
选择情绪 → 输入心绪 → 点击放流
    ↓
【阶段1】涟漪扩散（~2.2s）
    中心光点 + 多层同心圆向外扩散
    文案："情绪正在放流中..."
    ↓
【阶段2】光球汇聚（~1.4s）
    4 个不同颜色光球从四周向中心汇聚
    文案："此刻，有人与你共鸣"
    副标题："一条相似频率的心绪正在回传..."
    ↓
【阶段3】共鸣回传卡片
    陌生人头像 + 昵称 + 距离 + 心绪预览
    按钮：「查看心绪」/「稍后再看」
    ↓
点击「查看心绪」→ 详情弹层 → 「收下这份共鸣」→ 回到首页
点击「稍后再看」→ 直接回到首页
```

### 拾心者 AI 对话

```
用户发送消息
    ↓
AI 思考中（三个跳动圆点，~800-1500ms）
    ↓
AI 回复（基于关键词规则随机选取）
    ├── 检测到「累/压力/辛苦」→ 安慰语
    ├── 检测到「开心/高兴/快乐」→ 共情祝福语
    ├── 检测到「难过/伤心/失落」→ 陪伴语
    ├── 检测到「焦虑/担心/害怕」→ 安抚语
    ├── 检测到「孤独/寂寞/一个人」→ 陪伴语
    ├── 检测到「迷茫/不知道/未来」→ 引导语
    └── 其他 → 通用倾听式回复
```

---

## 📝 开发说明

### Mock 数据说明

所有数据均为前端 Mock，位于 `src/mock/` 目录下：

- **无真实后端**：纯前端静态演示
- **无登录鉴权**：打开即可使用
- **随机共鸣**：每次放流随机从 6 组文案中抽取
- **AI 回复**：基于关键词匹配 + 随机语料，共 6+ 类回复规则
- **信件新增**：写信后即时插入列表，仅内存态，刷新丢失

### 自定义配置

- 修改情绪：编辑 `src/mock/emotions.ts`
- 添加共鸣文案：编辑 `src/mock/resonance.ts`
- 修改足迹历史：编辑 `src/mock/timeline.ts`
- 调整 AI 语料：编辑 `src/mock/companion.ts`
- 修改主题色：编辑 `tailwind.config.js` 和 `src/index.css`

---

## 📄 许可证

MIT License

---

## 🌟 致谢

- 字体：[Google Fonts - Noto Serif SC / Noto Sans SC](https://fonts.google.com/)
- 图标：[Lucide Icons](https://lucide.dev/)
- 动效：[Framer Motion](https://www.framer.com/motion/)

---

<div align="center">

**如果这个项目对你有帮助，欢迎给个 Star ⭐**

Made with 💗 by HeartTree Team

</div>
