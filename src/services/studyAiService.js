import { getLocalDateKey } from '../utils/studyTaskStorage';

const REQUEST_TIMEOUT_MS = 90000;
const STREAM_START_TIMEOUT_MS = 90000;

const callStudyAi = async (action, payload) => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const response = await fetch('/api/study-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
    signal: controller.signal,
  }).catch((error) => {
    if (error.name === 'AbortError') {
      throw new Error('AI助手响应超时了，请稍后再试。');
    }
    throw new Error('AI助手连接失败，请检查网络后再试。');
  }).finally(() => {
    window.clearTimeout(timeoutId);
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'AI助手接口调用失败。');
  }

  if (!data.text) {
    throw new Error('AI助手没有返回内容。');
  }

  return data.text;
};

export const optimizeTaskDescription = async (task) => {
  return callStudyAi('optimizeTaskDescription', { task });
};

export const generateDailySuggestion = async (tasks, date = getLocalDateKey()) => {
  return callStudyAi('generateDailySuggestion', { tasks, date });
};

export const generateDailyLog = async (tasks, date = getLocalDateKey()) => {
  return callStudyAi('generateDailyLog', { tasks, date });
};

export const generateWeeklyReport = async (tasks, endDate = getLocalDateKey()) => {
  return callStudyAi('generateWeeklyReport', { tasks, endDate });
};

export const chatWithStudyAssistant = async ({ messages, question, tasks, date = getLocalDateKey() }) => {
  return callStudyAi('chatWithAssistant', { messages, question, tasks, date });
};

export const streamChatWithStudyAssistant = async ({
  messages,
  question,
  tasks,
  date = getLocalDateKey(),
  onDelta,
}) => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), STREAM_START_TIMEOUT_MS);
  let fullText = '';

  const runFallbackChat = async () => {
    const text = await chatWithStudyAssistant({ messages, question, tasks, date });
    const separator = fullText.trim() ? '\n\n' : '';
    const fallbackText = `${separator}${text}`;
    onDelta(fallbackText);
    fullText += fallbackText;
    return fullText;
  };

  let response;
  try {
    response = await fetch('/api/study-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'chatWithAssistant',
        payload: { messages, question, tasks, date },
        stream: true,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    window.clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      return runFallbackChat();
    }
    throw new Error('AI助手连接失败，请检查网络后再试。');
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    if (response.status >= 500 || response.status === 408 || response.status === 429) {
      return runFallbackChat();
    }
    throw new Error(data.message || 'AI助手接口调用失败。');
  }

  if (!response.body) {
    const text = await response.text();
    if (text) onDelta(text);
    return text;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;
      onDelta(chunk);
    }

    const tail = decoder.decode();
    if (tail) {
      fullText += tail;
      onDelta(tail);
    }
  } catch {
    return runFallbackChat();
  }

  if (!fullText.trim()) {
    return runFallbackChat();
  }

  return fullText;
};
