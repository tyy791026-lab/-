import { Trash2, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import EmptyState from './EmptyState';
import FilePreview from './FilePreview';
import GlassCard from './GlassCard';

const formatDateTime = (value) =>
  value
    ? new Intl.DateTimeFormat('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(value))
    : '刚刚';

export default function WorkGallery({ submissions, tasks, onDeleteSubmission, onClearAll }) {
  const [subject, setSubject] = useState('全部学科');
  const [taskId, setTaskId] = useState('全部任务');

  const subjects = useMemo(() => {
    const values = [...new Set(submissions.map((item) => item.subject).filter(Boolean))];
    return ['全部学科', ...values];
  }, [submissions]);

  const filtered = submissions.filter((item) => {
    const subjectMatch = subject === '全部学科' || item.subject === subject;
    const taskMatch = taskId === '全部任务' || item.taskId === taskId;
    return subjectMatch && taskMatch;
  });

  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 pb-20 sm:px-6 lg:px-8" id="gallery">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-ink/60">Class Works</p>
          <h2 className="mt-3 text-3xl font-black tracking-normal text-ink sm:text-4xl">班级作品广场</h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-ink/60">同学上传的成果会在这里集中展示，老师和同学都可以预览与下载。</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="control h-11 min-w-32"
          >
            {subjects.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            value={taskId}
            onChange={(event) => setTaskId(event.target.value)}
            className="control h-11 min-w-36"
          >
            <option>全部任务</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onClearAll}
            disabled={!submissions.length && !tasks.length}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink/70 transition hover:-translate-y-0.5 hover:border-bronze/50 hover:text-taupe disabled:cursor-not-allowed disabled:opacity-45"
          >
            <XCircle className="h-4 w-4" />
            清空演示数据
          </button>
        </div>
      </div>

      {!filtered.length ? (
        <EmptyState title="还没有可展示的作品" description="学生提交作业后，作品会自动出现在这里。你也可以先到老师端发布一个任务。" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((item) => (
            <GlassCard key={item.id} className="overflow-hidden p-4 sm:p-5">
              <FilePreview file={item} compact />
              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2">
                    <span className="tag">{item.subject}</span>
                    <span className="tag">{item.className}</span>
                    <span className="tag">{formatDateTime(item.submittedAt)}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-black text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{item.description || '暂无作业说明'}</p>
                  <p className="mt-3 text-sm text-ink/50">
                    {item.studentName} · {item.taskTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteSubmission(item.id)}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink/60 transition hover:-translate-y-0.5 hover:border-red-200 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                  删除
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </section>
  );
}
