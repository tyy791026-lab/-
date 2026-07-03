import { STORAGE_KEYS } from './constants';

export const STUDY_SUBJECTS = [
  '语文',
  '数学',
  '英语',
  '物理',
  '化学',
  '生物',
  '历史',
  '地理',
  '政治',
  '科学',
  '信息技术',
  '编程',
  '音乐',
  '美术',
  '体育',
  '道德与法治',
  '心理',
  '劳动',
  '综合',
];
export const TASK_PRIORITIES = ['低', '中', '高'];
export const TASK_STATUSES = ['未开始', '进行中', '已完成'];

export const getLocalDateKey = (date = new Date()) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const read = (key, fallback = []) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value));
};

export const loadStudyTasks = () => read(STORAGE_KEYS.STUDY_TASKS);
export const saveStudyTasks = (tasks) => write(STORAGE_KEYS.STUDY_TASKS, tasks);

export const loadStudyLogs = () => read(STORAGE_KEYS.STUDY_LOGS);
export const saveStudyLogs = (logs) => write(STORAGE_KEYS.STUDY_LOGS, logs);

export const buildStudyTask = (form) => {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: form.title.trim(),
    description: form.description.trim(),
    subject: form.subject,
    priority: form.priority,
    status: form.status,
    dueDate: form.dueDate,
    createdAt: now,
    completedAt: form.status === '已完成' ? now : '',
  };
};
