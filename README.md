# AI 学科导航台

一个面向老师和学生的 AI 学习网站，包含老师工作台、学生学习台、物理闯关游戏和 AI 学习任务助手。

## 功能

- 老师端：发布学科任务、上传参考资料、查看提交与游戏成绩。
- 学生端：查看老师任务、提交作业、记录学习过程、参与物理闯关。
- AI 学习任务助手：添加学习任务、跟踪状态、生成建议/日报/周报，并支持自由聊天。
- AI 聊天支持流式输出和 Markdown 显示。

## 本地运行

```bash
npm install
npm run dev
```

打开 Vite 输出的本地地址，例如 `http://127.0.0.1:5173`。

## 环境变量

AI 接口只在后端读取密钥，不要把 API Key 写到前端代码里。

常用配置示例：

```bash
AI_API_KEY=你的服务端密钥
AI_PROVIDER=compatible
AI_API_BASE_URL=https://api.tokenshen.top/v1
AI_MODEL=gpt-5.5
AI_WIRE_API=chat
```

部署到 Vercel 时，请在 Vercel Project Settings 的 Environment Variables 中配置这些变量。

## 部署

项目已适配 Vercel：

```bash
npm run build
```

然后通过 Vercel 导入 GitHub 仓库即可部署。

## 数据说明

当前老师端和学生端任务数据主要使用浏览器本地存储，因此同一网址、同一浏览器下可以同步。若需要老师电脑发布后学生自己的电脑实时收到，需要接入数据库或后端持久化存储。
