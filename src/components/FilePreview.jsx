import { Archive, Download, File, FileText, Image, MonitorPlay, Presentation, Video } from 'lucide-react';
import { downloadDataUrl, formatBytes, getFileCategory } from '../utils/files';

const icons = {
  image: Image,
  video: Video,
  pdf: FileText,
  ppt: Presentation,
  word: FileText,
  zip: Archive,
  mindmap: MonitorPlay,
  file: File,
};

const labels = {
  image: '图片',
  video: '视频',
  pdf: 'PDF',
  ppt: 'PPT',
  word: 'Word',
  zip: '压缩包',
  mindmap: '思维导图',
  file: '文件',
};

export default function FilePreview({ file, compact = false }) {
  if (!file?.dataUrl && !file?.fileDataUrl) return null;

  const dataUrl = file.dataUrl || file.fileDataUrl;
  const name = file.name || file.fileName || '未命名文件';
  const type = file.type || file.fileType || '';
  const size = file.size || file.fileSize || 0;
  const category = getFileCategory(type, name);
  const Icon = icons[category] || File;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      {category === 'image' ? (
        <img src={dataUrl} alt={name} className={`${compact ? 'h-40' : 'h-56'} w-full object-cover`} />
      ) : category === 'video' ? (
        <video src={dataUrl} controls className={`${compact ? 'h-40' : 'h-56'} w-full bg-ink object-cover`} />
      ) : (
        <div className={`${compact ? 'h-40' : 'h-56'} grid place-items-center bg-muted px-5 text-center`}>
          <div>
            <Icon className="mx-auto h-12 w-12 text-ink/60" strokeWidth={1.5} />
            <p className="mt-4 line-clamp-2 text-sm font-semibold text-ink">{name}</p>
            <p className="mt-1 text-xs text-ink/50">{labels[category]}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{name}</p>
          <p className="text-xs text-ink/50">{labels[category]} · {formatBytes(size)}</p>
        </div>
        <button
          type="button"
          onClick={() => downloadDataUrl(dataUrl, name)}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-milk transition hover:-translate-y-0.5 hover:bg-ink/90"
        >
          <Download className="h-4 w-4" />
          下载
        </button>
      </div>
    </div>
  );
}
