# Filumena

创作与陪读相关仓库。此前仅有文档与 Agent Skills；现提供 **简体中文（zh-CN）默认** 的桌面客户端。

## 桌面客户端（汉化）

目录：[`desktop/`](./desktop/)

### 运行

```bash
cd desktop
npm install
npm start
```

可选：

```bash
npm run verify:i18n   # 校验 zh-CN / en 词条键一致
npm run dist:dir      # 本地打包目录产物（需本机图形/打包环境）
```

默认界面语言为 **zh-CN**。可在「设置」或菜单「语言」中切换 English。

### 说明

本仓库原先 **没有** Electron/Tauri 等桌面壳。客户端以仓库内《公众号经典陪读写作规范》为主界面内容，并完成菜单、侧栏、按钮、空状态等全部用户可见字符串的 i18n 汉化。
