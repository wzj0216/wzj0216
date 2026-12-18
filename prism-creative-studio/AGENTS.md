# PRISM 棱镜 — 集成式 AI 多模态创作平台

## 应用概览

单人使用的 AI 多模态创作工作台（仅创建者本人，登录态即准入）。所有创作资产集中保存、可回溯重编辑；模型能力全部通过平台内置 PluginInstance 在本应用内完成，不跳转外部站点。

- 技术栈：React 19 + Vite + Tailwind 4 + shadcn/ui；NestJS 10 + Drizzle + 应用 PG。
- 数据：`prism_project`（项目）、`prism_work`（作品/资产，`payload` jsonb 存结构化参数）、`prism_upload`（上传素材）、`prism_chapter`（小说章节）。
- 生成能力（服务端 `server/modules/prism/generation.service.ts`）：
  - `prism_text_to_image_1` / `textToImage`（unary）→ `{ images: string[] }`
  - `prism_image_to_image_1` / `imageToImage`（unary，`reference_images` 为签名 URL 数组）→ `{ images: string[] }`
  - `prism_voiceover_1` / `speechSynthesis`（unary）→ `{ audioUrl }`
  - `prism_text_generation_1` / `textGenerate`（stream，chunk.content 累加）
  - `prism_script_structure_1` / `textToJson`（unary）→ 剧本/角色/场景/分镜结构
- 平台**没有**视频生成模型与音乐生成模型：视频由「AI 关键帧 + Canvas 运镜合成（MediaRecorder → WebM）」在浏览器端渲染成片；音乐由「Web Audio 离线算法作曲 → WAV」生成。均产出可播放、可下载的真实文件，不是占位。

## 目录与模块

```
server/modules/prism/       项目/作品/上传/生成/漫剧/章节 控制器与服务
shared/api.interface.ts     前后端共享类型（唯一定义处）
client/src/api/prism/       前端请求封装（每域一个文件）
client/src/components/prism/ 玻璃卡、页头、状态标签、作品卡、空态、光标、AudioWaveform 等共享件
client/src/pages/           概览 / 图片 / 视频 / 漫剧 / 音乐 / 有声书 / 小说 / 模板库 / 素材库 / 资产库 / 项目
client/src/data/templates.ts 内置创作模板（结构化提示词 + 参数预设）
client/src/lib/palette.ts   视觉常量（状态色、类型色、图标映射）
client/src/lib/render-video.ts Canvas 运镜合成 WebM
client/src/lib/synth-music.ts  Web Audio 算法作曲导出 WAV
```

## 设计规范

### 场景约束
- 产品定位：创作者一个人在这个工作台里把文字、图像、影像、声音一次做完，像一间暗房里同时开着放大机、剪辑台和调音台，而不是又一个把参数丢给外部站点再等结果的「中转页」。
- 应用类型：个人工具（单人使用、重创作手感与结果展示）；判定理由：仅创建者本人，无协作与批量审批。
- 使用者与场合：唯一创作者，长时间在桌面端沉浸创作，偶尔窄屏查看；信息密度中等，创作面板与结果画面并列。
- 视觉主角：生成结果本身（图片/视频/音频/文稿）与其参数脉络。
- 页面结构：全局左侧栏（模块切换频繁）+ 主工作区；理由：六个创作域与资产库需要持续切换。
- 工作面板：素材/参考图选择器、生成参数面板；初始态默认收起在右列或空选提示。
- 用户风格原话：深色虹彩（近黑/深紫蓝底、青蓝品红虹彩渐变、玻璃拟态卡片、自定义光标、流畅动效与微交互、高级感与视觉冲击力）。
- 应用身份：展示；位置仅左侧栏顶部品牌区，使用 `useAppInfo()` 的 `appName`/`appLogo`，并配「PRISM」字标作为产品名（与任务标题不重复）。

### 视觉方向：棱镜暗房
（内部代号，不得出现在界面文案）
| 项 | 取值 | 用途 | 出处 |
|---|---|---|---|
| 背景 | hsl(242 36% 5%) | 页面底色 | 用户要求近黑深紫蓝 |
| 正文 | hsl(220 32% 96%) | 文字 | |
| 主色 | hsl(188 94% 62%) 青蓝 | 主操作、选中、进度 | 虹彩渐变第一色 |
| 强调色 | hsl(246 88% 70%) 靛 / hsl(300 82% 70%) 品红 | 渐变端点、少量标签、图表 | 棱镜分光 |
| 边框 | hsl(246 24% 19%) | 分隔线、输入框 | |
| 语义色 | 生成中 hsl(188 90% 60%) / 已完成 hsl(164 70% 52%) / 失败 hsl(336 80% 62%) / 草稿 hsl(228 12% 58%) / 归档 hsl(268 30% 58%) | 状态标签（`--status-*`） | |
| 字体 | 标题 Space Grotesk + Noto Sans SC / 正文 Noto Sans SC / 数字 JetBrains Mono | | |
| 圆角 | 14px（卡片、输入），标签/头像 full | | 创作型偏柔和 |
| 阴影 | 卡片轻阴影 + 光晕，浮层深阴影 | | |
| 图标线宽 | 1.6px | | |
| 字号阶梯 | 11 / 12 / 13 / 14 / 18 / 24 / 34px | 辅助 / 表格 / 正文 / 小标题 / 区块 / 页面 / 首屏展示 | |
| 点睛样式 | `.prism-glass` 玻璃卡 + `.prism-edge` 虹彩描边 + `.prism-gradient-text` 渐变标题；鼠标自定义棱镜光标 | 只属于本产品 | |
| 动效 | 入场 `.rise` 依次上浮 / 面板与弹窗淡入位移 0.2s / 悬停描边增亮 + 轻微上浮 + 图片缩放 1.02 | | |
| 配图风格 | 无装饰配图；作品内容即图；空态用渐变图形与图标 | | |

### 间距
- 页面主区内边距 `px-6 py-6`（窄屏 `px-4`）；卡片内边距统一 `p-5`；并列卡片间距 `gap-4`，大区块间距 `gap-6`。
- 父容器已有内边距时子容器不再叠加；并列元素间距一律用 `gap`。

### 页面实现约束
- 颜色只用主题 token（`bg-card`、`border-border`、`text-muted-foreground`、`var(--prism-*)`、`--status-*`），禁止写死 hex。
- 每个页面首屏顶部：中文页面标题（24px，`.font-display`）+ 一句功能说明（13px muted）；操作按钮在标题右侧。
- 悬停/选中全应用一套：卡片 hover 描边变亮 + `-translate-y-0.5`；列表行只变底色；选中用主色左边框或主色浅底。
- 异步加载用 Skeleton 同构骨架，禁止「加载中...」文本；空态说明原因 + 下一步操作按钮。
- 图片展示用 `@client/src/components/ui/image` 或原生 img 配 `object-cover`，容器保持比例（`aspect-square` / `aspect-video`）。
- 操作反馈用 sonner toast；字段错误在字段下显示；复制/下载/收藏都要有可见状态变化。

## 后端约定
- 所有业务路由前缀 `/api/prism`；写接口统一 `@NeedLogin()`（仅创建者本人使用）。
- service 抛 NestJS `HttpException` 子类；控制器不捕获。
- 生成接口同步等待插件返回并落库，返回记录；生成中先以 `status='generating'` 建记录，失败写 `failed` + `payload.error`。
- 不 mock 模型返回；插件失败必须让前端看到失败原因。
- `payload` 为 jsonb，写入前按 `WorkPayload` 构造，读取时用守卫收窄。
- 浏览器内合成产物（视频 WebM、配乐 WAV）先包成具名 `File` 再 `uploadToStorage`，成功后 `mediaUrl` 存 `download_url`。上传走平台 runtime 接口，本地开发入口恒 404，属环境限制，不在本地据此改代码；预览与发布态正常。

## 收尾约束
- 提交前跑 `npm run type:check`；不执行前端生产构建。
