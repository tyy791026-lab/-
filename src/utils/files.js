import { MAX_DEMO_FILE_SIZE } from './constants';

export const formatBytes = (bytes = 0) => {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

export const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const getFileCategory = (type = '', name = '') => {
  const lower = name.toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.includes('pdf') || lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.ppt') || lower.endsWith('.pptx')) return 'ppt';
  if (lower.endsWith('.doc') || lower.endsWith('.docx')) return 'word';
  if (lower.endsWith('.zip') || lower.endsWith('.rar') || lower.endsWith('.7z')) return 'zip';
  if (lower.endsWith('.xmind') || lower.endsWith('.mind') || lower.endsWith('.mm')) return 'mindmap';
  return 'file';
};

export const downloadDataUrl = (dataUrl, filename) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const getFileWarning = (file) =>
  file && file.size > MAX_DEMO_FILE_SIZE ? '展示版建议上传小文件，过大的 Base64 文件可能占用较多浏览器存储。' : '';
