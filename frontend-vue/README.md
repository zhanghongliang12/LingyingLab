# waoowaoo Vue 前端

与 Next.js 版功能、页面一致的 Vue 3 前端，直连 Python 后端。

## 技术栈

- Vue 3 + TypeScript
- Vite
- Vue Router（带 locale：zh / en）
- Pinia（认证等状态）
- vue-i18n（中英）
- Tailwind CSS + 与 Next 版一致的 glass 设计 token

## 开发

```bash
# 安装依赖
cd frontend-vue && npm install

# 复制环境（可选）
cp .env.example .env
# 开发时建议不设 VITE_BACKEND_URL，请求走 Vite 代理到后端（同源，无 CORS 预检）

# 先启动 Python 后端（默认 http://localhost:8000），再启动前端
npm run dev
```

访问 http://localhost:5173 ，默认会重定向到 `/zh`。未设 `VITE_BACKEND_URL` 时请求发往同源 `/api`，由 Vite 代理到后端。

## 构建

```bash
npm run build
```

产物在 `dist/`，可部署到任意静态托管，并配置 Nginx/Caddy 将 `/api` 反向代理到 Python，或前端直连 Python 时需配置 CORS。

## 路由与页面（与 Next 一致）

| 路径 | 说明 |
|------|------|
| `/:locale` | 首页 |
| `/:locale/auth/signin` | 登录 |
| `/:locale/auth/signup` | 注册 |
| `/:locale/workspace` | 工作区（项目列表） |
| `/:locale/workspace/asset-hub` | 资产中心 |
| `/:locale/workspace/:projectId` | 项目详情 |
| `/:locale/profile` | 设置中心 |

需登录的页面未登录会跳转到 `/:locale/auth/signin`。

## 迁移进度

- [x] 骨架、路由、认证、API 客户端、glass 样式
- [x] 首页、登录、注册、工作区列表、设置中心
- [x] 资产中心：文件夹侧栏、文件夹 CRUD、角色/场景/音色列表与 Tab，链接设置中心
- [x] 资产中心：新建角色/场景弹窗（名称、描述、artStyle、可选 AI 设计、POST 创建）
- [x] 资产中心：新建音色弹窗（上传音频 / AI 设计）
- [x] 项目详情壳：加载项目与剧集、阶段 Tab、剧集选择、URL 同步
- [x] 项目详情 Config 阶段：故事文本、画幅/风格、保存、生成剧本
- [x] 项目详情 Script / Assets 阶段：片段列表、生成片段、生成分镜（共用视图）
- [x] 项目详情 分镜阶段：分镜组列表与缩略图、下一步成片
- [x] 项目详情 成片阶段：批量生成视频、获取成片列表、返回分镜
- [x] 项目详情 配音阶段：台词列表、分析台词、生成配音
- [x] 项目详情 编辑阶段：说明「剪辑开发中」+ 前往成片阶段
- [x] 项目详情 剧集管理：新建 / 重命名 / 删除剧集，零状态新建入口
- [x] 设置中心：账户、默认模型（视频模型/画幅/风格）、扣费与余额
- [x] 智能导入：无剧集时向导（粘贴→分析标记→按标记分集/AI 分集→批量导入）
- [x] 智能导入 AI 分集：POST episodes/split、任务轮询、预览导入
- [x] 工作区：新建 / 编辑 / 删除项目、项目列表搜索
- [x] 项目详情：全局资产入口（链接至资产中心）
- [x] 设置中心 API 配置：提供商 API Key/Base URL、默认模型下拉、保存（GET/POST /api/user/api-config）
- [x] 分镜单图/卡编辑：分镜卡内编辑（镜头/运镜/描述/场景/角色/视频提示词）、角色·场景选择弹层、保存；单图修图弹窗与 POST modify-storyboard-image
- [ ] 深度对齐：完整剪辑器（时间线/导出）、分镜变体与插入/删除分镜等

详见仓库根目录 [docs/vue-frontend-migration.md](../docs/vue-frontend-migration.md)。
