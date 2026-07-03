import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  CalendarCheck,
  CloudUpload,
  FileText,
  Filter,
  FolderKanban,
  Gamepad2,
  Lightbulb,
  NotebookPen,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
  UsersRound,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import GlassCard from '../components/GlassCard';
import HeroLogo from '../components/HeroLogo';
import {
  generateDailyLog,
  generateDailySuggestion,
  generateWeeklyReport,
  optimizeTaskDescription,
} from '../services/studyAiService';
import { PAGE_KEYS } from '../utils/constants';
import {
  buildStudyTask,
  getLocalDateKey,
  loadStudyLogs,
  loadStudyTasks,
  saveStudyLogs,
  saveStudyTasks,
  STUDY_SUBJECTS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/studyTaskStorage';

const roleConfig = {
  teacher: {
    eyebrow: 'AI Teacher Platform',
    title: '老师教学导航台',
    description: '导入资料、生成图谱、布置任务、查看学情，把班级学习过程组织成可追踪的教学闭环。',
    primaryLabel: '进入老师工作台',
    primaryTarget: PAGE_KEYS.TEACHER,
    secondaryLabel: '查看教学模块',
    identity: '老师站',
    stepIconClass: 'bg-muted text-ink group-hover:bg-ink group-hover:text-milk',
    heroSteps: [
      { label: '导入资料', description: '先整理教材和讲义', icon: CloudUpload, moduleKey: 'import' },
      { label: '学生报告', description: '查看每个学生进度', icon: Sparkles, moduleKey: 'graph' },
      { label: '任务发布', description: '最后布置分层任务', icon: CalendarCheck, moduleKey: 'tasks' },
    ],
    modules: [
      { title: '导入中心', description: '上传教材、讲义、图片、笔记或视频链接。', icon: CloudUpload, moduleKey: 'import' },
      { title: '学生报告', description: '查看学生进度、学习状态，并生成学习报告。', icon: Sparkles, moduleKey: 'graph' },
      { title: '任务发布', description: '发布任务、截止时间、要求和参考资料。', icon: CalendarCheck, moduleKey: 'tasks' },
      { title: '项目管理', description: '跟进项目式学习和阶段成果。', icon: FolderKanban, moduleKey: 'projects' },
      { title: '点评队列', description: '预览提交并生成反馈建议。', icon: BookOpenCheck, moduleKey: 'review' },
    ],
  },
  student: {
    eyebrow: 'AI Student Platform',
    title: '学生学习导航台',
    description: '查看任务、浏览班级作品、记录学习过程，并把每一次作业成果清晰提交和沉淀。',
    primaryLabel: '进入学生学习台',
    primaryTarget: PAGE_KEYS.STUDENT,
    secondaryLabel: '查看学习模块',
    identity: '学生站',
    stepIconClass: 'bg-muted text-ink group-hover:bg-ink group-hover:text-milk',
    heroSteps: [
      { label: '班级展示', description: '先看同学上传的作品', icon: UsersRound, moduleKey: 'showcase' },
      { label: '物理闯关', description: '在网站里完成游戏', icon: Gamepad2, moduleKey: 'game' },
      { label: '作业提交', description: '上传自己的成果', icon: UploadCloud, moduleKey: 'submit' },
    ],
    modules: [
      { title: '班级展示', description: '查看同学上传的作业作品，互相学习。', icon: UsersRound, moduleKey: 'showcase' },
      { title: '物理闯关', description: '直接进入内置物理游戏，通关成绩同步给老师。', icon: Gamepad2, moduleKey: 'game' },
      { title: '导入中心', description: '导入学习资料生成结构化内容。', icon: CloudUpload, moduleKey: 'import' },
      { title: '任务日志', description: '勾选任务并记录每日学习过程。', icon: NotebookPen, moduleKey: 'tasks' },
      { title: 'AI学习助手', description: '进入一个简洁聊天框，制定计划、答疑和复盘；任务会同步到首页板块。', icon: Bot, pageKey: PAGE_KEYS.STUDY_ASSISTANT },
      { title: '我的项目', description: '管理作品、阶段产出和下一步计划。', icon: FolderKanban, moduleKey: 'projects' },
      { title: '作业提交', description: '选择老师任务并上传成果文件。', icon: UploadCloud, moduleKey: 'submit' },
    ],
  },
};

const getStats = (role, tasks, submissions) => {
  if (role === 'teacher') {
    return [
      ['已发布任务', tasks.length],
      ['学生提交', submissions.length],
      ['待点评提交', submissions.length || 16],
    ];
  }

  return [
    ['今日任务', tasks.length || 4],
    ['班级作品', submissions.length],
    ['连续学习', '23 天'],
  ];
};

const getTodayStudyTasks = (tasks, today) => tasks.filter((task) => (
  task.dueDate === today
  || task.createdAt?.slice(0, 10) === today
  || task.completedAt?.slice(0, 10) === today
));

const emptyStudyForm = {
  title: '',
  description: '',
  subject: '综合',
  priority: '中',
  status: '未开始',
  dueDate: getLocalDateKey(),
};

function StudentStudyTaskPanel({ onNavigate }) {
  const [studyTasks, setStudyTasks] = useState(() => loadStudyTasks());
  const [studyLogs, setStudyLogs] = useState(() => loadStudyLogs());
  const [form, setForm] = useState(emptyStudyForm);
  const [activeTab, setActiveTab] = useState('tasks');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [subjectFilter, setSubjectFilter] = useState('全部');
  const [aiSuggestion, setAiSuggestion] = useState('点击“今日建议”，我会根据任务状态、学科和优先级生成今天的安排。');
  const [weeklyReport, setWeeklyReport] = useState('');
  const [loadingAction, setLoadingAction] = useState('');
  const [aiError, setAiError] = useState('');
  const today = getLocalDateKey();
  const todayTasks = useMemo(() => getTodayStudyTasks(studyTasks, today), [studyTasks, today]);
  const filteredTasks = useMemo(() => studyTasks.filter((task) => {
    const matchesStatus = statusFilter === '全部' || task.status === statusFilter;
    const matchesSubject = subjectFilter === '全部' || task.subject === subjectFilter;
    return matchesStatus && matchesSubject;
  }), [studyTasks, statusFilter, subjectFilter]);
  const completedCount = todayTasks.filter((task) => task.status === '已完成').length;
  const progress = todayTasks.length ? Math.round((completedCount / todayTasks.length) * 100) : 0;
  const latestLog = studyLogs.find((log) => log.date === today) || studyLogs[0];
  const subjectStats = useMemo(() => STUDY_SUBJECTS.map((subject) => ({
    subject,
    total: studyTasks.filter((task) => task.subject === subject).length,
    completed: studyTasks.filter((task) => task.subject === subject && task.status === '已完成').length,
  })).filter((item) => item.total > 0), [studyTasks]);

  useEffect(() => {
    saveStudyTasks(studyTasks);
    window.dispatchEvent(new CustomEvent('study-assistant-tasks-change'));
  }, [studyTasks]);

  useEffect(() => {
    saveStudyLogs(studyLogs);
  }, [studyLogs]);

  useEffect(() => {
    const reload = () => setStudyTasks(loadStudyTasks());
    window.addEventListener('study-assistant-tasks-change', reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener('study-assistant-tasks-change', reload);
      window.removeEventListener('storage', reload);
    };
  }, []);

  const updateStatus = (taskId, status) => {
    setStudyTasks((current) => current.map((task) => (
      task.id === taskId
        ? { ...task, status, completedAt: status === '已完成' ? (task.completedAt || new Date().toISOString()) : '' }
        : task
    )));
  };

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const addStudyTask = (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    setStudyTasks((current) => [buildStudyTask(form), ...current]);
    setForm({ ...emptyStudyForm, dueDate: today });
    setActiveTab('tasks');
  };

  const deleteTask = (taskId) => {
    setStudyTasks((current) => current.filter((task) => task.id !== taskId));
  };

  const runAiAction = async (name, action) => {
    setLoadingAction(name);
    setAiError('');
    try {
      await action();
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'AI助手接口调用失败。');
    } finally {
      setLoadingAction('');
    }
  };

  const optimizeForm = () => {
    if (!form.title.trim()) return;
    runAiAction('optimize', async () => {
      const description = await optimizeTaskDescription(form);
      setForm((current) => ({ ...current, description }));
    });
  };

  const createDailySuggestion = () => runAiAction('suggestion', async () => {
    setAiSuggestion(await generateDailySuggestion(studyTasks, today));
    setActiveTab('ai');
  });

  const createDailyLog = () => runAiAction('dailyLog', async () => {
    const content = await generateDailyLog(studyTasks, today);
    setStudyLogs((current) => [{
      id: `log-${today}`,
      date: today,
      content,
      createdAt: new Date().toISOString(),
    }, ...current.filter((log) => log.date !== today)]);
    setActiveTab('logs');
  });

  const createWeeklyReport = () => runAiAction('weeklyReport', async () => {
    setWeeklyReport(await generateWeeklyReport(studyTasks, today));
    setActiveTab('logs');
  });

  const tabs = [
    { id: 'tasks', label: '任务', icon: NotebookPen },
    { id: 'add', label: '添加', icon: Plus },
    { id: 'ai', label: 'AI', icon: Lightbulb },
    { id: 'logs', label: '日志', icon: FileText },
    { id: 'stats', label: '统计', icon: Filter },
  ];

  return (
    <section className="relative mt-8 rounded-2xl bg-white p-6 shadow-glass">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">AI Study Tasks</p>
          <h2 className="mt-2 text-2xl font-black text-ink">AI学习任务板块</h2>
          <p className="mt-2 text-sm leading-6 text-ink/55">AI助手制定的学习计划会自动同步到这里。</p>
        </div>
        <button type="button" onClick={() => onNavigate(PAGE_KEYS.STUDY_ASSISTANT)} className="btn-primary">
          <Bot className="h-4 w-4" />
          打开聊天助手
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-muted p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-ink">今日进度</span>
            <span className="text-ink/55">{completedCount}/{todayTasks.length}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white">
            <span className="block h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-3 text-3xl font-black text-ink">{progress}%</p>
        </div>
        <MiniStat label="总任务" value={studyTasks.length} />
        <MiniStat label="未完成" value={studyTasks.filter((task) => task.status !== '已完成').length} />
        <MiniStat label="已完成" value={studyTasks.filter((task) => task.status === '已完成').length} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition ${
                active ? 'border-ink bg-ink text-milk' : 'border-line bg-white text-ink/65 hover:border-ink/30 hover:bg-muted hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'tasks' ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <SelectField label="状态筛选" value={statusFilter} onChange={setStatusFilter} options={['全部', ...TASK_STATUSES]} />
            <SelectField label="学科筛选" value={subjectFilter} onChange={setSubjectFilter} options={['全部', ...STUDY_SUBJECTS]} />
          </div>

          <div className="grid max-h-96 gap-3 overflow-y-auto pr-1">
            {!filteredTasks.length ? (
              <div className="rounded-xl border border-dashed border-line bg-muted p-6 text-center">
                <Bot className="mx-auto h-8 w-8 text-ink/35" />
                <h3 className="mt-3 font-black text-ink">还没有学习任务</h3>
                <p className="mt-2 text-sm leading-6 text-ink/55">去 AI学习助手里制定计划，或在“添加”里手动创建任务。</p>
              </div>
            ) : filteredTasks.map((task) => (
              <article key={task.id} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap gap-2">
                    <span className="tag">{task.subject}</span>
                    <span className="tag">{task.priority}优先级</span>
                    <span className="tag">{task.dueDate || '无截止'}</span>
                  </div>
                  <h3 className="truncate font-black text-ink">{task.title}</h3>
                  {task.description ? <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink/55">{task.description}</p> : null}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <select className="control h-9 w-auto min-w-28 py-1" value={task.status} onChange={(event) => updateStatus(task.id, event.target.value)}>
                    {TASK_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                  <button type="button" onClick={() => deleteTask(task.id)} className="icon-danger" aria-label={`删除任务：${task.title}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'add' ? (
        <form onSubmit={addStudyTask} className="mt-5 grid gap-3 lg:grid-cols-[1fr_1.3fr_auto] lg:items-end">
          <div className="grid gap-2">
            <label className="field-label" htmlFor="home-study-title">任务标题</label>
            <input id="home-study-title" className="control" value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="例如：整理物理错题" required />
          </div>
          <div className="grid gap-2">
            <label className="field-label" htmlFor="home-study-desc">任务描述</label>
            <input id="home-study-desc" className="control" value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="学习内容、数量或完成标准" />
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <button type="submit" className="btn-primary">
              <Plus className="h-4 w-4" />
              添加
            </button>
            <button type="button" onClick={optimizeForm} disabled={!form.title.trim() || loadingAction === 'optimize'} className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50">
              {loadingAction === 'optimize' ? <Sparkles className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              AI优化
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-4 lg:col-span-3">
            <SelectField label="学科" value={form.subject} onChange={(value) => updateForm('subject', value)} options={STUDY_SUBJECTS} />
            <SelectField label="优先级" value={form.priority} onChange={(value) => updateForm('priority', value)} options={TASK_PRIORITIES} />
            <SelectField label="状态" value={form.status} onChange={(value) => updateForm('status', value)} options={TASK_STATUSES} />
            <div className="grid gap-2">
              <label className="field-label" htmlFor="home-study-date">截止时间</label>
              <input id="home-study-date" type="date" className="control" value={form.dueDate} onChange={(event) => updateForm('dueDate', event.target.value)} />
            </div>
          </div>
        </form>
      ) : null}

      {activeTab === 'ai' ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="max-h-72 overflow-y-auto rounded-xl border border-line bg-muted p-4 text-sm leading-7 text-ink/70">
            <MarkdownText content={aiSuggestion} />
          </div>
          <div className="grid content-start gap-2">
            <button type="button" onClick={createDailySuggestion} disabled={loadingAction === 'suggestion'} className="btn-primary">
              <Lightbulb className="h-4 w-4" />
              今日建议
            </button>
            <button type="button" onClick={createDailyLog} disabled={loadingAction === 'dailyLog'} className="btn-secondary">
              <FileText className="h-4 w-4" />
              生成日报
            </button>
            <button type="button" onClick={() => onNavigate(PAGE_KEYS.STUDY_ASSISTANT)} className="btn-secondary">
              <Bot className="h-4 w-4" />
              去聊天
            </button>
          </div>
        </div>
      ) : null}

      {activeTab === 'logs' ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="max-h-72 overflow-y-auto rounded-xl border border-line bg-white p-4 text-sm leading-7 text-ink/70">
            {latestLog ? <MarkdownText content={latestLog.content} /> : <p className="text-ink/55">还没有学习日志。</p>}
          </div>
          <div className="grid content-start gap-2">
            <button type="button" onClick={createDailyLog} disabled={loadingAction === 'dailyLog'} className="btn-primary">
              <FileText className="h-4 w-4" />
              生成日报
            </button>
            <button type="button" onClick={createWeeklyReport} disabled={loadingAction === 'weeklyReport'} className="btn-secondary">
              <Sparkles className="h-4 w-4" />
              生成周报
            </button>
            {weeklyReport ? (
              <div className="max-h-40 overflow-y-auto rounded-xl border border-line bg-muted p-3 text-sm leading-6 text-ink/70">
                <MarkdownText content={weeklyReport} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {activeTab === 'stats' ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {!subjectStats.length ? (
            <p className="text-sm leading-6 text-ink/55">还没有学科统计，添加任务后会自动出现。</p>
          ) : subjectStats.map((item) => (
            <div key={item.subject} className="rounded-xl border border-line bg-muted p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-ink">{item.subject}</span>
                <span className="text-ink/55">{item.completed}/{item.total}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white">
                <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.round((item.completed / item.total) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {aiError ? (
        <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{aiError}</p>
      ) : null}
    </section>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/40">{label}</p>
      <p className="mt-2 text-3xl font-black text-ink">{value}</p>
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="grid gap-2">
      <label className="field-label">{label}</label>
      <select className="control" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}

function InlineMarkdown({ text }) {
  const parts = String(text || '').split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${part}-${index}`} className="font-bold">{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={`${part}-${index}`} className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[0.92em]">
          {part.slice(1, -1)}
        </code>
      );
    }

    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

function MarkdownText({ content }) {
  const lines = String(content || '').split('\n');
  const nodes = [];
  let listItems = [];

  const flushList = () => {
    if (!listItems.length) return;
    nodes.push(
      <ul key={`list-${nodes.length}`} className="my-2 list-disc space-y-1 pl-5">
        {listItems.map((item, index) => (
          <li key={`${item}-${index}`}>
            <InlineMarkdown text={item} />
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushList();
      nodes.push(
        <p key={`heading-${nodes.length}`} className="mb-1 mt-2 font-black text-ink">
          <InlineMarkdown text={heading[2]} />
        </p>,
      );
      return;
    }

    const list = trimmed.match(/^[-*]\s+(.+)$/) || trimmed.match(/^\d+\.\s+(.+)$/);
    if (list) {
      listItems.push(list[1]);
      return;
    }

    flushList();
    nodes.push(
      <p key={`p-${nodes.length}`} className="my-1">
        <InlineMarkdown text={line} />
      </p>,
    );
  });

  flushList();
  return <div>{nodes}</div>;
}

export default function RoleHomePage({ role, tasks = [], submissions = [], gameResults = [], onNavigate }) {
  const config = roleConfig[role];
  const stats = role === 'teacher'
    ? [['已发布任务', tasks.length], ['学生提交', submissions.length], ['游戏成绩', gameResults.length]]
    : getStats(role, tasks, submissions);
  const heroSteps = config.heroSteps || [];

  return (
    <main>
      <section className="relative mx-auto flex min-h-[200vh] max-w-7xl flex-col justify-start px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="relative min-h-[560px] text-center sm:min-h-[640px]">
          <HeroLogo />
          <div className="relative z-10 flex h-full min-h-[560px] flex-col items-center justify-center pt-4 sm:min-h-[640px]">
            <p className="inline-flex items-center gap-3 rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink/70 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-ink/45" />
              {config.eyebrow}
            </p>
            <h1 className="hero-title mt-20 max-w-5xl text-[clamp(3.1rem,8.5vw,7.6rem)] leading-[1.02] text-ink sm:mt-24">
              {config.title}
            </h1>
            <p className="mx-auto mt-8 max-w-3xl text-balance text-lg font-light leading-9 text-ink/60 sm:text-2xl">
              {config.description}
            </p>
            {heroSteps.length ? (
              <div className="mt-8 grid w-full max-w-4xl gap-3 md:grid-cols-3">
                {heroSteps.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onNavigate(config.primaryTarget, { module: item.moduleKey })}
                      className="group rounded-2xl bg-white p-4 text-left shadow-glass transition hover:-translate-y-0.5 hover:shadow-lift hover:ring-1 hover:ring-bronze/35"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md transition ${config.stepIconClass}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-black text-ink">{item.label}</p>
                          <p className="mt-1 text-xs leading-5 text-ink/50">{item.description}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
            <div className={heroSteps.length ? 'mt-8 flex flex-wrap items-center justify-center gap-4' : 'mt-10 flex flex-wrap items-center justify-center gap-4'}>
              <button type="button" onClick={() => onNavigate(config.primaryTarget)} className="btn-primary h-14 px-8 text-base">
                {config.primaryLabel}
                <ArrowRight className="h-5 w-5" />
              </button>
              <a href="#modules" className="btn-secondary h-14 px-8 text-base">
                {config.secondaryLabel}
              </a>
            </div>
            <div className="mt-10 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
              {stats.map(([label, value]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onNavigate(config.primaryTarget)}
                  className="rounded-2xl bg-white px-5 py-4 text-left shadow-glass transition hover:-translate-y-0.5 hover:shadow-lift hover:ring-1 hover:ring-bronze/35 sm:text-center"
                >
                  <p className="text-xs font-bold text-ink/45">{label}</p>
                  <p className="mt-2 text-2xl font-black text-ink">{value}</p>
                </button>
              ))}
            </div>
            <div className="mt-12 hidden flex-col items-center gap-3 text-[11px] font-bold uppercase tracking-[0.55em] text-ink/30 sm:flex">
              Scroll
              <span className="h-8 w-px bg-ink/18" />
            </div>
          </div>
        </div>

        {role === 'student' ? <StudentStudyTaskPanel onNavigate={onNavigate} /> : null}

        <div id="modules" className="relative mt-5 grid scroll-mt-28 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {config.modules.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard
                key={item.title}
                as="button"
                type="button"
                onClick={() => onNavigate(item.pageKey || config.primaryTarget, item.moduleKey ? { module: item.moduleKey } : undefined)}
                className="group min-h-[250px] p-6 text-left"
              >
                <div className="flex items-start justify-between gap-4">
                  <Icon className="h-10 w-10 text-ink/70" strokeWidth={1.5} />
                  <span className="tag">{config.identity}</span>
                </div>
                <h2 className="mt-8 text-2xl font-semibold text-ink">{item.title}</h2>
                <div className="mx-auto mt-4 h-px w-7 bg-ink/25 md:mx-0" />
                <p className="mt-5 text-sm leading-6 text-ink/60">{item.description}</p>
                <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink">
                  打开模块
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </GlassCard>
            );
          })}
        </div>
      </section>
    </main>
  );
}
