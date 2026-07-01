import { createServer } from 'node:http';
import { createServer as createViteServer } from 'vite';
import studyAiHandler from './api/study-ai.js';

const port = Number(process.env.PORT || 4173);

const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: 'spa',
});

const server = createServer(async (request, response) => {
  if (request.url?.startsWith('/api/study-ai')) {
    await studyAiHandler(request, response);
    return;
  }

  vite.middlewares(request, response);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`AI学习任务助手已启动：http://127.0.0.1:${port}/study-assistant`);
});
