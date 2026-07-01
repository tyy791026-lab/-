import { STORAGE_KEYS } from './constants';

export const STORAGE_CLIENT_ID = crypto.randomUUID();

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
  window.dispatchEvent(new CustomEvent('learning-platform-data-change', { detail: { key, source: STORAGE_CLIENT_ID } }));
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel('learning-platform-data');
    channel.postMessage({ key, source: STORAGE_CLIENT_ID });
    channel.close();
  }
};

export const loadAllData = () => ({
  tasks: read(STORAGE_KEYS.TASKS),
  resources: read(STORAGE_KEYS.RESOURCES),
  submissions: read(STORAGE_KEYS.SUBMISSIONS),
  gameResults: read(STORAGE_KEYS.GAME_RESULTS),
});

export const saveTasks = (tasks) => write(STORAGE_KEYS.TASKS, tasks);
export const saveResources = (resources) => write(STORAGE_KEYS.RESOURCES, resources);
export const saveSubmissions = (submissions) => write(STORAGE_KEYS.SUBMISSIONS, submissions);
export const saveGameResults = (gameResults) => write(STORAGE_KEYS.GAME_RESULTS, gameResults);

export const clearDemoData = () => {
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
};
