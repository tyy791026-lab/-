import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CloudUpload,
  FolderOpen,
  Gamepad2,
  ListTodo,
  NotebookPen,
  Plus,
  RotateCcw,
  Send,
  Star,
  Trophy,
  UploadCloud,
  UsersRound,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/EmptyState';
import FilePreview from '../components/FilePreview';
import GlassCard from '../components/GlassCard';
import { fileToDataUrl, getFileWarning } from '../utils/files';
import {
  achievements,
  importSources,
  learningRecords,
  moduleCopy,
  studentProjects,
  studyStats,
  weeklyTasks,
} from '../utils/learningData';

const emptySubmission = {
  studentName: '',
  className: '',
  taskId: '',
  title: '',
  description: '',
};

const modules = [
  { key: 'showcase', label: '班级展示', icon: UsersRound },
  { key: 'game', label: '物理闯关', icon: Gamepad2 },
  { key: 'import', label: '导入中心', icon: CloudUpload },
  { key: 'tasks', label: '任务日志', icon: ListTodo },
  { key: 'records', label: '学习记录', icon: BarChart3 },
  { key: 'projects', label: '我的项目', icon: FolderOpen },
  { key: 'submit', label: '作业提交', icon: UploadCloud },
];

const studentModuleKeys = new Set(modules.map((item) => item.key));
const gamePagePath = '/game/physics/index.html';

export default function StudentPage({ tasks, resources, submissions, gameResults = [], initialModule = '', onAddSubmission, onAddGameResult }) {
  const [activeModule, setActiveModule] = useState(studentModuleKeys.has(initialModule) ? initialModule : 'showcase');
  const [checkedTasks, setCheckedTasks] = useState(() => new Set(['历史：秦朝的统一', '地理：气候类型与分布']));
  const [reflection, setReflection] = useState('');
  const [savedReflection, setSavedReflection] = useState('');
  const [form, setForm] = useState(emptySubmission);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [warning, setWarning] = useState('');

  const selectedTask = useMemo(() => tasks.find((task) => task.id === form.taskId) || tasks[0], [tasks, form.taskId]);
  const taskResources = selectedTask ? resources.filter((resource) => selectedTask.resourceIds?.includes(resource.id)) : [];

  useEffect(() => {
    const syncHashModule = () => {
      const hashModule = window.location.hash.replace('#', '');
      if (hashModule === 'game') {
        window.location.href = gamePagePath;
        return;
      }
      if (studentModuleKeys.has(hashModule)) {
        setActiveModule(hashModule);
      }
    };

    syncHashModule();
    window.addEventListener('hashchange', syncHashModule);
    return () => window.removeEventListener('hashchange', syncHashModule);
  }, []);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleFile = async (event) => {
    const picked = event.target.files?.[0];
    setFile(picked || null);
    setWarning(getFileWarning(picked));
    if (picked) {
      setPreview({
        name: picked.name,
        type: picked.type,
        size: picked.size,
        dataUrl: await fileToDataUrl(picked),
      });
    } else {
      setPreview(null);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const task = tasks.find((item) => item.id === form.taskId) || selectedTask;
    if (!task || !file) return;
    const dataUrl = preview?.dataUrl || (await fileToDataUrl(file));
    onAddSubmission({
      id: crypto.randomUUID(),
      taskId: task.id,
      taskTitle: task.title,
      subject: task.subject,
      studentName: form.studentName.trim(),
      className: form.className.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      fileDataUrl: dataUrl,
      submittedAt: new Date().toISOString(),
    });
    setForm(emptySubmission);
    setFile(null);
    setPreview(null);
    setWarning('');
    event.target.reset();
  };

  const toggleTask = (id) => {
    setCheckedTasks((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderModule = () => {
    if (activeModule === 'showcase') return <ClassShowcase submissions={submissions} />;
    if (activeModule === 'game') return <PhysicsGame gameResults={gameResults} onSaveResult={onAddGameResult} />;
    if (activeModule === 'import') return <ImportCenter />;
    if (activeModule === 'tasks') {
      return (
        <TaskDiary
          checkedTasks={checkedTasks}
          onToggleTask={toggleTask}
          reflection={reflection}
          setReflection={setReflection}
          savedReflection={savedReflection}
          onSave={() => setSavedReflection(reflection.trim() ? '学习记录已保存，明天继续沿着这条线复盘。' : '')}
        />
      );
    }
    if (activeModule === 'records') return <LearningRecord />;
    if (activeModule === 'projects') return <Projects />;
    if (activeModule === 'submit') {
      return (
        <SubmissionPanel
          tasks={tasks}
          form={form}
          selectedTask={selectedTask}
          taskResources={taskResources}
          preview={preview}
          warning={warning}
          onSubmit={submit}
          onUpdate={updateField}
          onFileChange={handleFile}
        />
      );
    }
    return <ClassShowcase submissions={submissions} />;
  };

  const active = modules.find((item) => item.key === activeModule);
  const activeModuleIndex = Math.max(0, modules.findIndex((item) => item.key === activeModule));

  return (
    <main className="mx-auto min-h-[200vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-ink/60">Student Learning Desk</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink sm:text-5xl">学生学习台</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/60">按任务、班级展示、记录和项目组织每天的学习证据。</p>
        </div>
        <div className="rounded-2xl bg-white px-5 py-4 text-sm text-ink/70 shadow-glass">
          当前身份：小明同学 · 连续学习 23 天
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative grid gap-2 rounded-2xl bg-white p-3 shadow-glass">
            <span
              className="pointer-events-none absolute left-3 right-3 top-3 h-11 rounded-md bg-ink shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateY(${activeModuleIndex * 52}px)` }}
              aria-hidden="true"
            />
            {modules.map((item) => {
              const Icon = item.icon;
              const isActive = item.key === activeModule;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (item.key === 'game') {
                      window.location.href = gamePagePath;
                      return;
                    }
                    setActiveModule(item.key);
                  }}
                  className={`relative z-10 flex h-11 items-center gap-3 rounded-md px-4 text-left text-sm font-medium transition-colors ${
                    isActive ? 'text-milk' : 'text-ink/70 hover:text-taupe'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 rounded-2xl bg-white p-5 text-sm leading-7 text-ink/70 shadow-glass">
            <p className="font-semibold text-ink">小贴士</p>
            <p className="mt-2">{active ? moduleCopy[active.key] || '把学习过程留下清晰证据' : '把学习过程留下清晰证据'}</p>
          </div>
        </aside>

        <section className="min-w-0">{renderModule()}</section>
      </div>
    </main>
  );
}

function ClassShowcase({ submissions, compact = false }) {
  const visibleItems = compact ? submissions.slice(0, 3) : submissions;

  return (
    <GlassCard className="p-6">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-ink/60">Class Showcase</p>
          <h3 className="mt-2 text-2xl font-black text-ink">班级展示</h3>
          <p className="mt-2 text-sm leading-6 text-ink/55">同学上传的作业会集中展示在这里，方便互相查看和学习。</p>
        </div>
        <span className="tag">{submissions.length} 份作品</span>
      </div>

      {!visibleItems.length ? (
        <EmptyState title="暂无班级作品" description="同学提交作业后，作品会显示在这里。" />
      ) : (
        <div className={`grid gap-4 ${compact ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
          {visibleItems.map((item) => (
            <div key={item.id} className="rounded-2xl border border-line bg-white p-4">
              <FilePreview file={item} compact />
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="tag">{item.subject}</span>
                <span className="tag">{item.className}</span>
              </div>
              <h4 className="mt-4 text-lg font-black text-ink">{item.title}</h4>
              <p className="mt-2 text-sm leading-6 text-ink/60">{item.description || '暂无作业说明'}</p>
              <p className="mt-3 text-sm text-ink/45">{item.studentName} · {item.taskTitle}</p>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

function ImportCenter() {
  const [importedFiles, setImportedFiles] = useState([]);
  const [importWarning, setImportWarning] = useState('');

  const handleImportFiles = async (event) => {
    const picked = Array.from(event.target.files || []);
    setImportWarning(picked.map(getFileWarning).filter(Boolean)[0] || '');
    const nextFiles = await Promise.all(
      picked.map(async (file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type || '未知类型',
        size: file.size,
        dataUrl: await fileToDataUrl(file),
        createdAt: new Date().toISOString(),
      })),
    );
    setImportedFiles((current) => [...nextFiles, ...current]);
    event.target.value = '';
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <GlassCard className="p-6 sm:p-8">
        <h2 className="text-2xl font-black text-ink">导入知识图谱</h2>
        <label className="mt-6 block cursor-pointer rounded-2xl border border-dashed border-line bg-white p-8 text-center transition hover:border-bronze/50 ">
          <CloudUpload className="mx-auto h-16 w-16 text-ink/70" />
          <p className="mt-4 text-xl font-black text-ink">将文件拖到此处，或选择导入方式</p>
          <p className="mt-2 text-sm text-ink/50">支持 PDF、图片、文本、链接等格式</p>
          <input
            type="file"
            multiple
            className="sr-only"
            accept="image/*,video/*,.ppt,.pptx,.pdf,.doc,.docx,.txt,.md,.zip,.rar,.7z"
            onChange={handleImportFiles}
          />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <span className="btn-primary"><UploadCloud className="h-4 w-4" />选择文件</span>
            <span className="btn-secondary">粘贴文本</span>
            <span className="btn-secondary">从链接导入</span>
          </div>
        </label>
        <h3 className="mt-8 text-xl font-black text-ink">选择资料来源</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {importSources.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                className="flex aspect-square flex-col items-center justify-center rounded-2xl border border-line bg-white p-5 text-center transition hover:-translate-y-0.5 hover:border-bronze/50 hover:shadow-lift hover:ring-1 hover:ring-bronze/35"
              >
                <Icon className="h-11 w-11 text-ink/70" />
                <p className="mt-5 max-w-full whitespace-nowrap text-lg font-black leading-tight text-ink">{item.title}</p>
              </button>
            );
          })}
        </div>
        {importWarning ? <p className="mt-5 rounded-md bg-muted px-4 py-3 text-sm text-ink/60">{importWarning}</p> : null}
        <h3 className="mt-8 text-xl font-black text-ink">已导入文件</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {importedFiles.length ? importedFiles.map((file) => (
            <FilePreview key={file.id} file={file} compact />
          )) : (
            <EmptyState title="还没有导入文件" description="点击上方区域选择文件，资料会显示在这里。" />
          )}
        </div>
      </GlassCard>
      <GlassCard className="p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-black text-ink">导入结果预览</h3>
          <span className="tag">未生成图谱</span>
        </div>
        <div className="mt-5 divide-y divide-line rounded-md border border-line bg-white">
          {[
            `已导入文件：${importedFiles.length} 个`,
            importedFiles[0] ? `最新文件：${importedFiles[0].name}` : '最新文件：暂无',
            '知识点数量：等待生成',
          ].map((item) => (
            <p key={item} className="px-4 py-3 text-sm font-bold text-ink/65">{item}</p>
          ))}
        </div>
        <h4 className="mt-6 text-sm font-black text-ink">推荐下一步</h4>
        <div className="mt-3 grid gap-3">
          {['生成图谱', '生成任务', '开始记录'].map((item) => (
            <button key={item} type="button" className="btn-secondary justify-start">
              <Plus className="h-4 w-4" />
              {item}
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

function TaskDiary({ checkedTasks, onToggleTask, reflection, setReflection, savedReflection, onSave }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <GlassCard className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-ink">今日任务日志</h2>
            <p className="mt-2 text-sm text-ink/50">记录学习的每一步，进步看得见。</p>
          </div>
          <button type="button" className="btn-secondary"><CalendarDays className="h-4 w-4" />日历视图</button>
        </div>
        <div className="mt-6 space-y-3">
          {weeklyTasks.concat([{ subject: '英语', title: '听力训练', status: '待完成', due: '20:00', detail: '完成课后听力训练', icon: BookIcon }]).map((item) => {
            const id = `${item.subject}：${item.title}`;
            const done = checkedTasks.has(id);
            const Icon = item.icon;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleTask(id)}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
                  done ? 'border-line bg-muted' : 'border-line bg-white'
                }`}
              >
                <span className={`grid h-9 w-9 place-items-center rounded-md border ${done ? 'border-ink/30 bg-ink text-white' : 'border-line bg-white text-ink/30'}`}>
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <Icon className="h-5 w-5 text-ink/60" />
                <div className="min-w-0 flex-1">
                  <p className="font-black text-ink">{item.title}</p>
                  <p className="mt-1 text-sm text-ink/50">{item.detail}</p>
                </div>
                <span className="tag">{done ? '已完成' : item.status}</span>
              </button>
            );
          })}
        </div>
      </GlassCard>
      <GlassCard className="p-6">
        <h3 className="text-xl font-black text-ink">我的学习记录</h3>
        <textarea
          value={reflection}
          onChange={(event) => setReflection(event.target.value)}
          className="control mt-4 min-h-32 resize-y"
          maxLength={500}
          placeholder="今天学了什么？问了 AI 什么？还有哪些没弄懂？"
        />
        <p className="mt-2 text-right text-xs text-ink/35">{reflection.length}/500</p>
        {savedReflection ? <p className="mt-3 rounded-md bg-muted px-4 py-3 text-sm text-ink/70">{savedReflection}</p> : null}
        <button type="button" onClick={onSave} className="btn-primary mt-4 w-full">保存记录</button>
      </GlassCard>
    </div>
  );
}

function BookIcon(props) {
  return <NotebookPen {...props} />;
}

function LearningRecord() {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <GlassCard className="p-6">
        <div className="grid gap-4 sm:grid-cols-4">
          {studyStats.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-md border border-line bg-white p-4">
                <Icon className="h-5 w-5 text-ink/70" />
                <p className="mt-3 text-2xl font-black text-ink">{item.value}</p>
                <p className="mt-1 text-xs text-ink/50">{item.label}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-line bg-white p-4">
          <select className="control h-11 min-w-32"><option>全部学科</option></select>
          <select className="control h-11 min-w-32"><option>全部时间</option></select>
          <select className="control h-11 min-w-32"><option>全部状态</option></select>
          <button type="button" className="btn-secondary">重置</button>
        </div>
        <div className="mt-6 space-y-4">
          {learningRecords.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex gap-4 rounded-2xl border border-line bg-white p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-muted text-ink">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-black text-ink">{item.title}</p>
                    <span className="tag">{item.subject}</span>
                    <span className="tag">{item.status}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-ink/55">{item.note}</p>
                  <p className="mt-3 text-xs text-ink/40">{item.time} · {item.duration}</p>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
      <div className="space-y-5">
        <GlassCard className="p-6">
          <h3 className="text-xl font-black text-ink">本周回顾</h3>
          <p className="mt-4 text-sm text-ink/50">5月19日 - 5月25日</p>
          <p className="mt-5 text-3xl font-black text-ink">6 小时 48 分钟</p>
          <div className="mt-4 h-3 rounded-md bg-line">
            <div className="h-3 w-[82%] rounded-md bg-ink" />
          </div>
          <p className="mt-3 text-sm text-ink">超过 82% 的同学</p>
        </GlassCard>
        <GlassCard className="p-6">
          <h3 className="text-xl font-black text-ink">本周成就</h3>
          <div className="mt-4 grid gap-3">
            {achievements.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-3 rounded-md border border-line bg-white p-4">
                  <Icon className="h-8 w-8 text-ink/70" />
                  <div>
                    <p className="font-black text-ink">{item.title}</p>
                    <p className="text-xs text-ink/50">{item.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function Projects() {
  return (
    <GlassCard className="p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-black text-ink">我的项目</h2>
          <p className="mt-2 text-sm text-ink/50">把阶段性作品、研究过程和输出文件集中管理。</p>
        </div>
        <button type="button" className="btn-primary"><Plus className="h-4 w-4" />新建项目</button>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {studentProjects.map((item) => (
          <div key={item.title} className="rounded-2xl border border-line bg-white p-5">
            <span className="tag">{item.subject}</span>
            <h3 className="mt-4 text-xl font-black text-ink">{item.title}</h3>
            <p className="mt-2 text-sm text-ink/50">{item.members}</p>
            <div className="mt-5 h-3 rounded-md bg-line">
              <div className="h-3 rounded-md bg-ink" style={{ width: `${item.progress}%` }} />
            </div>
            <p className="mt-3 text-sm font-bold text-ink">{item.progress}%</p>
            <p className="mt-4 rounded-md bg-muted px-4 py-3 text-sm text-ink/70">下一步：{item.next}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

function SubmissionPanel({ tasks, form, selectedTask, taskResources, preview, warning, onSubmit, onUpdate, onFileChange }) {
  if (!tasks.length) {
    return <EmptyState title="老师还没有发布任务" description="任务发布后，学生可以在这里选择任务并提交作业。" />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
      <div className="space-y-4">
        {tasks.map((task) => {
          const active = (form.taskId || tasks[0]?.id) === task.id;
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => onUpdate('taskId', task.id)}
              className={`w-full rounded-2xl border p-5 text-left transition hover:-translate-y-1 ${
                active ? 'border-bronze bg-white shadow-lift' : 'border-line bg-white shadow-glass hover:border-bronze/50'
              }`}
            >
              <span className="tag">{task.subject}</span>
              <h2 className="mt-4 text-xl font-black text-ink">{task.title}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/60">{task.description}</p>
              <p className="mt-4 text-xs text-ink/40">输出形式：{task.outputType}{task.deadline ? ` · 截止：${task.deadline.replace('T', ' ')}` : ''}</p>
            </button>
          );
        })}
      </div>

      <GlassCard className="p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-md bg-muted text-ink/60">
            <UploadCloud className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-2xl font-black text-ink">提交作业</h2>
            <p className="mt-1 text-sm text-ink/50">{selectedTask?.title}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field-label">
              学生姓名
              <input value={form.studentName} onChange={(event) => onUpdate('studentName', event.target.value)} className="control mt-2" required />
            </label>
            <label className="field-label">
              班级
              <input value={form.className} onChange={(event) => onUpdate('className', event.target.value)} className="control mt-2" placeholder="例如：七年级 1 班" required />
            </label>
          </div>
          <label className="field-label">
            选择任务
            <select value={form.taskId || selectedTask?.id || ''} onChange={(event) => onUpdate('taskId', event.target.value)} className="control mt-2">
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.subject} · {task.title}
                </option>
              ))}
            </select>
          </label>
          <label className="field-label">
            作业标题
            <input value={form.title} onChange={(event) => onUpdate('title', event.target.value)} className="control mt-2" required />
          </label>
          <label className="field-label">
            作业说明
            <textarea value={form.description} onChange={(event) => onUpdate('description', event.target.value)} className="control mt-2 min-h-28 resize-y" />
          </label>
          <label className="field-label">
            上传文件
            <input
              type="file"
              onChange={onFileChange}
              className="file-control mt-2"
              accept="image/*,video/*,.ppt,.pptx,.pdf,.doc,.docx,.zip,.rar,.7z,.xmind,.mind,.mm"
              required
            />
          </label>
          {warning ? <p className="rounded-md bg-muted px-4 py-3 text-sm text-ink/60">{warning}</p> : null}
          {preview ? <FilePreview file={preview} compact /> : null}
          <button type="submit" className="btn-primary">
            <Send className="h-4 w-4" />
            提交作业
          </button>
        </form>

        {taskResources.length ? (
          <div className="mt-8 border-t border-line pt-6">
            <h3 className="text-sm font-bold text-ink">参考资料</h3>
            <div className="mt-3 grid gap-3">
              {taskResources.map((resource) => (
                <FilePreview key={resource.id} file={resource} compact />
              ))}
            </div>
          </div>
        ) : null}
      </GlassCard>
    </div>
  );
}

const physicsLevels = [
  {
    title: '测量工具配对',
    knowledge: '不同物理量要选择对应的测量工具。',
    questions: [
      { text: '测量长度应该选择哪种工具？', options: ['温度计', '刻度尺', '秒表'], answer: 1, hint: '长度通常用刻度尺测量。' },
      { text: '实验计时最适合使用什么？', options: ['秒表', '天平', '量筒'], answer: 0, hint: '计时要用秒表。' },
      { text: '液体体积常用什么读取？', options: ['量筒', '弹簧测力计', '刻度尺'], answer: 0, hint: '量筒用于测量液体体积。' },
    ],
  },
  {
    title: '单位换算挑战',
    knowledge: '常见单位之间有固定进率。',
    questions: [
      { text: '1 米 = 多少厘米？', options: ['10 厘米', '100 厘米', '1000 厘米'], answer: 1, hint: '1 米等于 100 厘米。' },
      { text: '1 千克 = 多少克？', options: ['10 克', '100 克', '1000 克'], answer: 2, hint: '千克到克要乘以 1000。' },
      { text: '250 毫升通常可以写成多少 mL？', options: ['25 mL', '250 mL', '2500 mL'], answer: 1, hint: '毫升的英文缩写是 mL，数值不变。' },
    ],
  },
  {
    title: '速度小车实验',
    knowledge: '速度 = 路程 ÷ 时间。',
    questions: [
      { text: '小车运动了 20 米，用时 5 秒，速度是多少？', options: ['2 米/秒', '4 米/秒', '10 米/秒'], answer: 1, hint: '20 ÷ 5 = 4，所以速度是 4 米/秒。' },
      { text: '小车 8 秒运动了 32 米，它的平均速度是多少？', options: ['4 米/秒', '24 米/秒', '40 米/秒'], answer: 0, hint: '32 ÷ 8 = 4。' },
      { text: '一名同学 6 秒跑了 18 米，平均速度是多少？', options: ['2 米/秒', '3 米/秒', '6 米/秒'], answer: 1, hint: '18 ÷ 6 = 3。' },
    ],
  },
  {
    title: '力与运动判断',
    knowledge: '力可以改变物体的形状或运动状态。',
    questions: [
      { text: '推门时门会打开，说明力可以改变物体的什么？', options: ['颜色', '形状或运动状态', '温度'], answer: 1, hint: '推门让门从静止变为转动，属于运动状态改变。' },
      { text: '用手拉弹簧，弹簧变长，说明力可以改变物体的什么？', options: ['形状', '质量', '声音大小'], answer: 0, hint: '弹簧变长是形状发生了改变。' },
      { text: '足球被踢出去后速度变大，主要说明力改变了足球的什么？', options: ['运动状态', '材料', '颜色'], answer: 0, hint: '速度大小或方向变化，都属于运动状态改变。' },
    ],
  },
  {
    title: '声音知识闯关',
    knowledge: '声音传播需要介质，空气中声速约 340 米/秒。',
    questions: [
      { text: '声音能在真空中传播吗？', options: ['能', '不能', '不确定'], answer: 1, hint: '真空没有传播声音所需的介质。' },
      { text: '声音在空气中的传播速度大约是：', options: ['340 米/秒', '34 米/秒', '3400 米/秒'], answer: 0, hint: '常温空气中的声速约为 340 米/秒。' },
      { text: '声音传播通常需要什么？', options: ['光线', '介质', '真空'], answer: 1, hint: '固体、液体、气体都可以作为传播声音的介质。' },
    ],
  },
];

function PhysicsGame({ gameResults, onSaveResult }) {
  const [view, setView] = useState('landing');
  const [studentName, setStudentName] = useState('小明同学');
  const [className, setClassName] = useState('七年级 1 班');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [levelIndex, setLevelIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [stars, setStars] = useState(0);
  const [records, setRecords] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [savedId, setSavedId] = useState('');

  const level = physicsLevels[levelIndex];
  const question = level?.questions[questionIndex];
  const totalQuestions = physicsLevels.reduce((sum, item) => sum + item.questions.length, 0);
  const answeredQuestions = records.reduce((sum, item) => sum + item.correct, 0);
  const progress = Math.round((answeredQuestions / totalQuestions) * 100);

  const reset = () => {
    setView('landing');
    setStarted(false);
    setFinished(false);
    setLevelIndex(0);
    setQuestionIndex(0);
    setScore(0);
    setEnergy(0);
    setStars(0);
    setRecords([]);
    setFeedback(null);
    setSavedId('');
  };

  const start = () => {
    setView('play');
    setStarted(true);
    setFinished(false);
    setLevelIndex(0);
    setQuestionIndex(0);
    setScore(0);
    setEnergy(0);
    setStars(0);
    setRecords([]);
    setFeedback(null);
    setSavedId('');
  };

  const saveFinalResult = (nextScore, nextEnergy, nextStars, nextRecords) => {
    const totalAttempts = nextRecords.reduce((sum, item) => sum + item.attempts, 0);
    const totalCorrect = nextRecords.reduce((sum, item) => sum + item.correct, 0);
    const totalMistakes = nextRecords.reduce((sum, item) => sum + (item.mistakes?.length || 0), 0);
    const result = {
      id: crypto.randomUUID(),
      studentName: studentName.trim() || '未命名学生',
      className: className.trim() || '未填写班级',
      gameTitle: '物理闯关实验室',
      subject: '物理',
      score: nextScore,
      energy: nextEnergy,
      stars: nextStars,
      totalStars: physicsLevels.length,
      totalAttempts,
      totalCorrect,
      totalMistakes,
      accuracy: totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
      records: nextRecords,
      finishedAt: new Date().toISOString(),
    };
    onSaveResult?.(result);
    setSavedId(result.id);
  };

  const answerQuestion = (optionIndex) => {
    if (!question || feedback?.locked) return;

    const isCorrect = optionIndex === question.answer;
    const currentRecord = records[levelIndex] || {
      title: level.title,
      correct: 0,
      attempts: 0,
      score: 0,
      star: false,
      mistakes: [],
    };
    const nextRecord = {
      ...currentRecord,
      attempts: currentRecord.attempts + 1,
      correct: currentRecord.correct + (isCorrect ? 1 : 0),
      score: currentRecord.score + (isCorrect ? 10 : 0),
      mistakes: isCorrect
        ? currentRecord.mistakes || []
        : [
            ...(currentRecord.mistakes || []),
            {
              question: question.text,
              selected: question.options[optionIndex],
              correct: question.options[question.answer],
              hint: question.hint,
            },
          ],
    };
    const nextRecords = [...records];
    nextRecords[levelIndex] = nextRecord;
    setRecords(nextRecords);

    if (!isCorrect) {
      setFeedback({ type: 'wrong', text: question.hint, locked: false });
      return;
    }

    const nextScore = score + 10;
    const nextEnergy = energy + 10;
    setScore(nextScore);
    setEnergy(nextEnergy);
    setFeedback({ type: 'correct', text: '答对了，继续推进实验。', locked: true });

    window.setTimeout(() => {
      const isLastQuestion = questionIndex >= level.questions.length - 1;
      const isLastLevel = levelIndex >= physicsLevels.length - 1;

      if (!isLastQuestion) {
        setQuestionIndex((current) => current + 1);
        setFeedback(null);
        return;
      }

      const completedRecord = { ...nextRecord, star: true };
      const completedRecords = [...nextRecords];
      completedRecords[levelIndex] = completedRecord;
      const nextStars = stars + 1;
      setStars(nextStars);
      setRecords(completedRecords);

      if (isLastLevel) {
        setFinished(true);
        setStarted(false);
        setView('result');
        setFeedback(null);
        saveFinalResult(nextScore, nextEnergy, nextStars, completedRecords);
        return;
      }

      setLevelIndex((current) => current + 1);
      setQuestionIndex(0);
      setFeedback(null);
    }, 650);
  };

  return (
    <div className="space-y-6">
      {view === 'landing' ? (
        <GlassCard className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[1fr_380px]">
            <div className="relative overflow-hidden bg-gradient-to-br from-white via-muted/40 to-white p-7 sm:p-10">
              <div className="absolute inset-0 bg-grid opacity-35" />
              <div className="relative">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-teal-700">Second Level Page</p>
                <h2 className="mt-4 text-4xl font-black text-ink sm:text-6xl">物理闯关实验室</h2>
                <p className="mt-5 max-w-2xl text-base leading-8 text-ink/60">
                  这里是游戏二级页面。学生先看到玩法、关卡和历史成绩，再点击进入实验室开始闯关；全程都在学生网站内部完成。
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <label className="field-label">
                    学生姓名
                    <input value={studentName} onChange={(event) => setStudentName(event.target.value)} className="control mt-2" />
                  </label>
                  <label className="field-label">
                    班级
                    <input value={className} onChange={(event) => setClassName(event.target.value)} className="control mt-2" />
                  </label>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button type="button" onClick={start} className="btn-primary">
                    <Gamepad2 className="h-4 w-4" />
                    进入实验室
                  </button>
                  <button type="button" onClick={() => setView('records')} className="btn-secondary">
                    <Trophy className="h-4 w-4" />
                    查看我的成绩
                  </button>
                </div>
              </div>
            </div>
            <div className="border-t border-line bg-white p-6 lg:border-l lg:border-t-0">
              <h3 className="text-xl font-black text-ink">关卡规划</h3>
              <div className="mt-5 grid gap-3">
                {physicsLevels.map((item, index) => (
                  <div key={item.title} className="rounded-md border border-line bg-white p-4">
                    <p className="text-xs font-black text-ink/60">LEVEL {index + 1}</p>
                    <p className="mt-2 font-black text-ink">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-ink/50">{item.knowledge}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>
      ) : null}

      {view !== 'landing' ? (
        <GlassCard className="overflow-hidden p-0">
        <div className="grid gap-0 lg:grid-cols-[1fr_360px]">
          <div className="relative overflow-hidden bg-gradient-to-br from-white via-muted/40 to-white p-6 sm:p-8">
            <div className="absolute inset-0 bg-grid opacity-35" />
            <div className="relative">
              <p className="text-sm font-black uppercase tracking-[0.22em] text-teal-700">Physics Game Lab</p>
              <h2 className="mt-4 text-4xl font-black text-ink sm:text-5xl">物理闯关实验室</h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-ink/60">
                直接在学生网站里完成 5 个物理实验关卡。完成后成绩自动进入老师端“游戏成绩”。
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <label className="field-label">
                  学生姓名
                  <input value={studentName} onChange={(event) => setStudentName(event.target.value)} className="control mt-2" />
                </label>
                <label className="field-label">
                  班级
                  <input value={className} onChange={(event) => setClassName(event.target.value)} className="control mt-2" />
                </label>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={start} className="btn-primary">
                  <Gamepad2 className="h-4 w-4" />
                  {finished || started ? '重新开始' : '开始闯关'}
                </button>
                <button type="button" onClick={reset} className="btn-secondary">
                  <RotateCcw className="h-4 w-4" />
                  重置
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-line bg-white p-6 lg:border-l lg:border-t-0">
            <h3 className="text-xl font-black text-ink">当前成绩</h3>
            <div className="mt-5 grid gap-3">
              {[
                ['分数', score, Trophy, 'text-ink/70'],
                ['星星', `${stars}/5`, Star, 'text-yellow-500'],
                ['能量', energy, Zap, 'text-ink/70'],
              ].map(([label, value, Icon, color]) => (
                <div key={label} className="flex items-center justify-between rounded-md border border-line bg-white px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-ink/55">
                    <Icon className={`h-5 w-5 ${color}`} />
                    {label}
                  </span>
                  <strong className="text-xl text-ink">{value}</strong>
                </div>
              ))}
            </div>
            <div className="mt-5 h-2 rounded-md bg-line">
              <div className="h-2 rounded-md bg-ink" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-xs font-bold text-ink/45">答题进度 {progress}%</p>
          </div>
        </div>
      </GlassCard>
      ) : null}

      {started && !finished ? (
        <GlassCard className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-black text-ink/70">第 {levelIndex + 1} 关 / 5</p>
              <h3 className="mt-2 text-3xl font-black text-ink">{level.title}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/55">{level.knowledge}</p>
            </div>
            <span className="tag">第 {questionIndex + 1} 题 / {level.questions.length} 题</span>
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-white p-5">
            <p className="text-2xl font-black text-ink">{question.text}</p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => answerQuestion(index)}
                  className="rounded-2xl border border-line bg-white px-5 py-4 text-left font-black text-ink transition hover:-translate-y-0.5 hover:border-bronze/50 hover:shadow-lift hover:ring-1 hover:ring-bronze/35 disabled:opacity-60"
                >
                  {String.fromCharCode(65 + index)}. {option}
                </button>
              ))}
            </div>
          </div>

          {feedback ? (
            <p className={`mt-5 rounded-md px-4 py-3 text-sm font-bold ${
              feedback.type === 'correct' ? 'bg-muted text-ink/70' : 'bg-muted text-ink/70'
            }`}>
              {feedback.text}
            </p>
          ) : null}

          <div className="mt-6 grid gap-3 md:grid-cols-5">
            {physicsLevels.map((item, index) => (
              <div
                key={item.title}
                className={`rounded-md border px-4 py-3 text-sm font-black ${
                  index === levelIndex ? 'border-ink/30 bg-muted text-ink/70' : records[index]?.star ? 'border-line bg-muted text-ink/70' : 'border-line bg-white text-ink/45'
                }`}
              >
                {index + 1}. {item.title}
              </div>
            ))}
          </div>
        </GlassCard>
      ) : null}

      {finished ? (
        <GlassCard className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-ink/70">Game Finished</p>
              <h3 className="mt-3 text-3xl font-black text-ink">闯关完成，成绩已同步给老师</h3>
              <p className="mt-3 text-sm text-ink/55">{savedId ? '老师端可以在“游戏成绩”里查看这条记录。' : '成绩保存中。'}</p>
            </div>
            <div className="grid min-w-60 gap-2 rounded-2xl border border-line bg-muted p-5">
              <p className="text-sm text-ink/50">最终成绩</p>
              <p className="text-4xl font-black text-ink">{score} 分</p>
              <p className="font-bold text-ink/70">{stars}/5 星 · 能量 {energy}</p>
            </div>
          </div>
        </GlassCard>
      ) : null}

      {view === 'landing' || view === 'records' || finished ? (
        <GlassCard className="p-6">
        <h3 className="text-xl font-black text-ink">我的游戏记录</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {gameResults.length ? gameResults.slice(0, 6).map((item) => (
            <div key={item.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="tag">{item.subject}</span>
                  <h4 className="mt-3 text-lg font-black text-ink">{item.gameTitle}</h4>
                  <p className="mt-2 text-sm text-ink/50">{item.studentName} · {item.className}</p>
                </div>
                <strong className="text-2xl text-ink">{item.score}</strong>
              </div>
              <p className="mt-4 text-sm font-bold text-ink/70">{item.stars}/{item.totalStars} 星 · 正确率 {item.accuracy}%</p>
            </div>
          )) : <EmptyState title="还没有游戏成绩" description="完成一次物理闯关后，成绩会显示在这里。" />}
        </div>
      </GlassCard>
      ) : null}
    </div>
  );
}
