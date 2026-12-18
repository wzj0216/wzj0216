# wzj0216 的个人项目集合

这里汇总了我在学期间完成的 4 个网页 / 全栈项目，包含英语学习、AI 内容创作、网络流量仿真和经典小游戏。

## 目录结构

```
.
├── english-learning-assistant/   # 英语学习助手（PWA 网页应用）
├── prism-creative-studio/         # PRISM 棱镜 · AI 内容创作中枢（全栈工程）
├── network-traffic-simulation/   # 专业网络流量仿真平台（单页应用）
└── minesweeper/                   # 经典扫雷小游戏（单页应用）
```

## 项目说明

### 1. 英语学习助手 · english-learning-assistant

- **简介**：面向英语学习的网页应用，已配置 PWA，支持安装到桌面并通过 Service Worker 离线访问。
- **技术**：前端构建产物（Vite 打包），含 `manifest.webmanifest`、`sw.js` 与应用图标。
- **运行**：用静态服务器打开 `index.html`（直接双击也可，离线 / 安装能力建议通过本地服务器体验）。

```powershell
npx serve .
```

### 2. PRISM 棱镜 · AI 内容创作中枢 · prism-creative-studio

- **简介**：一站式 AI 内容创作工坊，包含图像、音乐、视频、配音工作室，以及小说、漫画、项目管理和素材库。
- **技术**：NestJS（后端）+ React 19 + Vite（前端）+ TypeScript + Tailwind CSS，Drizzle ORM。
- **环境要求**：Node.js >= 22.18，npm >= 10。
- **本地运行**：

```powershell
npm install
npm run dev:server   # 启动后端（NestJS，监听并热更新）
npm run dev:client   # 启动前端（Vite 开发服务器）
```

- **密钥配置**：第三方密钥（如飞书 `LARK_APP_ID`、`LARK_APP_SECRET`）均通过环境变量读取，请放入本地 `.env.local`（该文件已被 `.gitignore` 忽略，不会上传）。

### 3. 专业网络流量仿真平台 · network-traffic-simulation

- **简介**：共享通信链路的带宽与流量仿真，提供多方案队列积压对比、量化对比表与可视化图表。
- **运行**：纯单文件页面，浏览器直接打开 `index.html` 即可，无需安装依赖。

### 4. 经典扫雷 · minesweeper

- **简介**：经典扫雷小游戏，完整实现布雷、翻格、插旗、胜负判定等玩法。
- **运行**：纯单文件页面，浏览器直接打开 `index.html` 即可。
