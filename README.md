# LingyingLab

<div align="center">

**AI-powered Animation & Video Creation Platform**

[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883.svg)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38b2ac.svg)](https://tailwindcss.com/)

</div>

<div align="center">

![微信群二维码](/qrcode/b64f73675d266e92e5eb2e8189606b7f.jpg)

**扫码加入微信群，获取最新动态和技术支持**

</div>

## 项目简介

LingyingLab 是一个基于 AI 技术的动画和视频创作平台，帮助创作者通过简单的故事文本生成高质量的动画视频。平台集成了角色管理、场景设计、剧本生成、分镜制作、配音合成等完整创作流程。

## 效果展示

<div align="center">

![效果展示1](/showcase/微信图片_20260325213428_3_2403.png)
![效果展示2](/showcase/微信图片_20260325213615_4_2403.png)
![效果展示3](/showcase/微信图片_20260325213622_5_2403.png)
![效果展示4](/showcase/微信图片_20260325213632_6_2403.png)
![效果展示5](/showcase/微信图片_20260325213651_7_2403.png)
![效果展示6](/showcase/微信图片_20260325213701_8_2403.png)

</div>

## 核心功能

### 资产管理
- **角色中心**：创建和管理动画角色，支持 AI 角色设计
- **场景中心**：管理动画场景，支持多种艺术风格
- **音色中心**：管理配音音色，支持上传音频或 AI 设计

### 项目创作
- **故事配置**：输入故事文本，配置画幅和风格
- **剧本生成**：AI 自动生成剧本片段
- **分镜制作**：智能生成分镜画面，支持图片编辑和修图
- **成片生成**：批量生成动画视频
- **配音合成**：台词分析、AI 配音生成
- **剧集管理**：支持多剧集项目管理

### 智能导入
- 支持粘贴故事文本
- 自动分析标记进行分集
- AI 智能分集功能
- 批量导入到项目

### 艺术风格
支持多种艺术风格，包括但不限于：
- 3D 玄幻修仙
- 3D 写实风格
- 3D 恐怖暗黑
- 3D 科幻未来
- 3D 东方古风
- 3D 赛博朋克
- 3D 东方奇幻
- 3D 仙侠风格
- 3D 都市现言
- 3D 末世废土
- 3D 宫廷权谋

### 支持的视频比例
- 16:9（横屏）
- 9:16（竖屏）
- 1:1（方形）
- 3:2、2:3、4:3、3:4 等多种比例

## 技术栈

### 前端
- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript 超集
- **Vite** - 下一代前端构建工具
- **Vue Router** - Vue.js 官方路由
- **Pinia** - Vue 状态管理库
- **vue-i18n** - Vue.js 国际化插件
- **Tailwind CSS** - 原子化 CSS 框架

### 设计风格
- Glass Morphism（玻璃拟态）设计语言
- 响应式布局，支持多端适配
- 中英文双语支持

## 快速开始

### 环境要求
- Node.js 18+
- Python 3.8+（后端）
- npm 或 yarn

### 安装依赖

```bash
cd frontend-vue
npm install
```

### 启动开发服务器

#### 方式一：使用 PowerShell 脚本（推荐）

```powershell
# 停止所有服务
powershell -ExecutionPolicy Bypass -File .\stop-dev.ps1

# 启动前后端服务
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

#### 方式二：手动启动

1. 清理端口占用
```powershell
Get-NetTCPConnection -LocalPort 8003,5173 -ErrorAction SilentlyContinue | Select-Object OwningProcess | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
```

2. 启动后端服务（端口 8003）
```bash
cd backend-python
python -m uvicorn app.main:app --host 0.0.0.0 --port 8003
```

3. 启动前端服务（端口 5173）
```bash
cd frontend-vue
npm run dev
```

### 访问应用

- 前端地址：http://localhost:5173/zh
- 后端 API 文档：http://localhost:8003/api/docs
- 健康检查：http://localhost:8003/health

## 项目结构

```
LingyingLab/
├── frontend-vue/              # Vue 3 前端项目
│   ├── src/
│   │   ├── api/              # API 客户端
│   │   ├── assets/           # 静态资源
│   │   │   └── styles/       # 全局样式（glass 设计）
│   │   ├── components/       # Vue 组件
│   │   │   ├── asset-hub/    # 资产中心组件
│   │   │   ├── profile/      # 用户设置组件
│   │   │   └── project-detail/ # 项目详情组件
│   │   ├── composables/      # Vue 组合式函数
│   │   ├── constants/        # 常量定义
│   │   ├── i18n/             # 国际化配置
│   │   ├── layouts/          # 布局组件
│   │   ├── router/           # 路由配置
│   │   ├── stores/           # Pinia 状态管理
│   │   ├── utils/            # 工具函数
│   │   └── views/            # 页面组件
│   ├── .env.example          # 环境变量示例
│   └── package.json          # 前端依赖配置
├── start-dev.ps1             # 开发环境启动脚本
├── stop-dev.ps1              # 开发环境停止脚本
└── README.md                 # 项目文档
```

## 主要页面

| 路径 | 说明 |
|------|------|
| `/:locale` | 首页 |
| `/:locale/auth/signin` | 登录页面 |
| `/:locale/auth/signup` | 注册页面 |
| `/:locale/workspace` | 工作区（项目列表） |
| `/:locale/workspace/asset-hub` | 资产中心 |
| `/:locale/workspace/:projectId` | 项目详情 |
| `/:locale/profile` | 设置中心 |

## 配置说明

### 前端环境变量

复制 `frontend-vue/.env.example` 为 `frontend-vue/.env`，配置如下：

```env
# Python 后端地址
# 开发时建议注释掉，使用 Vite 代理
# VITE_BACKEND_URL=http://localhost:8003
```

### Vite 代理配置

开发环境使用 Vite 代理转发 API 请求，配置在 `frontend-vue/vite.config.js`：

```javascript
proxy: {
  '/api': {
    target: 'http://127.0.0.1:8003',
    changeOrigin: true,
    secure: false,
  },
}
```

## 常见问题

### Q: 登录失败 "Failed to fetch" 或 "net::ERR_CONNECTION_REFUSED"

A: 请确保：
1. 后端服务正在运行（访问 http://localhost:8003/health）
2. 前端服务正在运行（访问 http://localhost:5173）
3. Vite 代理配置正确
4. `.env` 文件中没有设置错误的 `VITE_BACKEND_URL`

### Q: 端口被占用

A: 运行停止脚本或手动清理端口：

```powershell
Get-NetTCPConnection -LocalPort 8003 -ErrorAction SilentlyContinue | Select-Object OwningProcess | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object OwningProcess | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
```

### Q: 修改代码后需要重启服务吗？

A: 
- 后端：修改 Python 代码后需要重启
- 前端：Vite 支持热更新，但修改配置文件需要重启

## 构建部署

### 构建前端

```bash
cd frontend-vue
npm run build
```

构建产物在 `dist/` 目录，可部署到任意静态托管服务。

### 生产环境配置

部署时需要配置反向代理将 `/api` 请求转发到后端服务，或配置后端 CORS 允许前端直连。

## 开发指南

详细的开发文档请参考：
- [开发环境启动指南](DEV_START.md)
- [前端开发指南](frontend-vue/README.md)

## 许可证

本项目仅供学习和研究使用。

## 联系我们

如有问题或建议，欢迎通过以下方式联系：
- 项目主页：[GitHub](https://github.com/yourusername/LingyingLab)
- 问题反馈：[Issues](https://github.com/yourusername/LingyingLab/issues)

---

<div align="center">

Made with ❤️ by LingyingLab Team

</div>
