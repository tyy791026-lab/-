import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { createServer as createViteServer } from 'vite';
import studyAiHandler from './api/study-ai.js';

const loadLocalEnv = (filePath = '.env.local') => {
  if (!existsSync(filePath)) return;

  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) return;

    const key = trimmed.slice(0, separatorIndex).trim();
    const rawValue = trimmed.slice(separatorIndex + 1).trim();
    const value = rawValue.replace(/^['"]|['"]$/g, '');

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  });
};

loadLocalEnv();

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
