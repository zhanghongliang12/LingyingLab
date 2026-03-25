/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL: string
  /** 首页「打开教程」外链（如飞书知识库） */
  readonly VITE_OFFICIAL_TUTORIAL_URL?: string
  /** 项目页「我的作品」是否使用前端假数据 */
  readonly VITE_USE_MOCK_WORKS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
