import {
  Archive,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  Lightbulb,
  ListChecks,
  ListFilter,
  Loader2,
  MessagesSquare,
  NotebookPen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import GlassCard from '../components/GlassCard';
import {
  generateDailyLog,
  generateDailySuggestion,
  generateWeeklyReport,
  optimizeTaskDescription,
  streamChatWithStudyAssistant,
} from '../services/studyAiService';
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

const emptyForm = {
  title: '',
  description: '',
  subject: '英语',
  priority: '中',
  status: '未开始',
  dueDate: getLocalDateKey(),
};

const initialChatMessages = [
  {
    role: 'assistant',
    content: '嗨，我是 AI学习助手。我在这里陪你慢慢聊，也可以帮你理解问题、整理学习和想解决办法。你不用组织得很清楚，想到什么都可以先说。',
  },
];

const statusStyles = {
  未开始: 'border-slate-200 bg-slate-50 text-slate-700',
  进行中: 'border-sky-200 bg-sky-50 text-sky-700',
  已完成: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const priorityStyles = {
  低: 'border-zinc-200 bg-zinc-50 text-zinc-600',
  中: 'border-amber-200 bg-amber-50 text-amber-700',
  高: 'border-rose-200 bg-rose-50 text-rose-700',
};

const PLAN_INTENT_PATTERN = /计划|安排|规划|制定|怎么学|今天学|今日学习|学习表|复习表|预习表|任务表|帮我排|帮我列|帮我拆|学习任务|学习日程/;
const NOISE_LINE_PATTERN = /^(可以|好的|当然|没问题|我会|我先|下面|建议|注意|如果|最后|总结|别忘|你可以|我们先|现在最容易)/;

const stripMarkdown = (value) => String(value || '')
  .replace(/^#{1,6}\s*/, '')
  .replace(/^[-*]\s+/, '')
  .replace(/^\d+[.、]\s*/, '')
  .replace(/^\[[ xX]\]\s*/, '')
  .replace(/\*\*/g, '')
  .replace(/[`>|]/g, '')
  .trim();

const detectSubject = (text) => STUDY_SUBJECTS.find((subject) => text.includes(subject)) || '';

const inferSubjectForTask = (line, question, fallbackSubject) => (
  detectSubject(line) || detectSubject(question) || fallbackSubject || '英语'
);

const inferPriorityForTask = (line, index) => {
  if (/重点|优先|先做|先完成|紧急|考试|截止|必须|高优先级/.test(line) || index === 0) return '高';
  if (/简单|轻量|复盘|预习|整理|回顾|低/.test(line)) return '低';
  return '中';
};

const buildTasksFromAiPlan = ({ question, answer, today, existingTasks }) => {
  if (!PLAN_INTENT_PATTERN.test(question)) return [];

  const fallbackSubject = detectSubject(`${question}\n${answer}`);
  const existingKeys = new Set(existingTasks.map((task) => `${task.dueDate}|${task.title.trim()}`));
  const rawLines = String(answer || '').split('\n');
  const candidates = rawLines
    .map((line) => stripMarkdown(line))
    .map((line) => line.replace(/^(今日任务|任务|步骤|第[一二三四五六七八九十]步)[:：]\s*/, '').trim())
    .filter((line) => line.length >= 6 && line.length <= 64)
    .filter((line) => !NOISE_LINE_PATTERN.test(line))
    .filter((line) => !/日报|周报|我是AI学习助手|AI学习助手/.test(line))
    .filter((line) => /分钟|小时|完成|练|背|读|写|看|复习|预习|整理|错题|单词|阅读|作文|数学|英语|语文|科学|化学|题|课本|知识点|计划/.test(line))
    .slice(0, 6);

  const unique = [];
  const seen = new Set();
  candidates.forEach((line) => {
    const title = line
      .replace(/。$/, '')
      .replace(/^先\s*/, '')
      .slice(0, 42)
      .trim();
    const key = `${today}|${title}`;
    if (!title || seen.has(title) || existingKeys.has(key)) return;
    seen.add(title);
    unique.push(title);
  });

  return unique.map((title, index) => buildStudyTask({
    title,
    description: `由 AI 学习计划自动生成。\n原计划：${title}`,
    subject: inferSubjectForTask(title, question, fallbackSubject),
    priority: inferPriorityForTask(title, index),
    status: '未开始',
    dueDate: today,
  }));
};

const formatDateTime = (value) => {
  if (!value) return '未记录';
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
};

const getTodayTasks = (tasks, today) => tasks.filter((task) => (
  task.dueDate === today
  || task.createdAt?.slice(0, 10) === today
  || task.completedAt?.slice(0, 10) === today
));

const formatFocusTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

export default function StudyAssistantPage() {
  const [tasks, setTasks] = useState(() => loadStudyTasks());
  const [logs, setLogs] = useState(() => loadStudyLogs());
  const [form, setForm] = useState(emptyForm);
  const [statusFilter, setStatusFilter] = useState('全部');
  const [subjectFilter, setSubjectFilter] = useState('全部');
  const [openPanel, setOpenPanel] = useState('add');
  const [aiSuggestion, setAiSuggestion] = useState('点击生成后，我会根据任务优先级、截止时间和完成状态给出今天的学习安排。');
  const [weeklyReport, setWeeklyReport] = useState('');
  const [chatMessages, setChatMessages] = useState(initialChatMessages);
  const [chatInput, setChatInput] = useState('');
  const [aiError, setAiError] = useState('');
  const [loadingAction, setLoadingAction] = useState('');
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [focusTaskId, setFocusTaskId] = useState('');
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const chatScrollRef = useRef(null);

  const today = getLocalDateKey();

  useEffect(() => {
    saveStudyTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveStudyLogs(logs);
  }, [logs]);

  useEffect(() => {
    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [chatMessages]);

  useEffect(() => {
    if (!focusRunning) return undefined;

    const timerId = window.setInterval(() => {
      setFocusSeconds((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timerId);
          setFocusRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [focusRunning]);

  useEffect(() => {
    if (!collectionOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [collectionOpen]);

  const todayTasks = useMemo(() => getTodayTasks(tasks, today), [tasks, today]);
  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesStatus = statusFilter === '全部' || task.status === statusFilter;
    const matchesSubject = subjectFilter === '全部' || task.subject === subjectFilter;
    return matchesStatus && matchesSubject;
  }), [tasks, statusFilter, subjectFilter]);

  const subjectStats = useMemo(() => STUDY_SUBJECTS.map((subject) => ({
    subject,
    total: tasks.filter((task) => task.subject === subject).length,
    completed: tasks.filter((task) => task.subject === subject && task.status === '已完成').length,
  })).filter((item) => item.total > 0), [tasks]);
  const todayProgress = useMemo(() => {
    const completed = todayTasks.filter((task) => task.status === '已完成').length;
    const total = todayTasks.length;
    return {
      completed,
      total,
      percent: total ? Math.round((completed / total) * 100) : 0,
    };
  }, [todayTasks]);

  const latestLog = logs.find((log) => log.date === today) || logs[0];
  const activeFocusTask = tasks.find((task) => task.id === focusTaskId) || null;

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const addTask = (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    setTasks((current) => [buildStudyTask(form), ...current]);
    setForm(emptyForm);
  };

  const updateTaskStatus = (taskId, status) => {
    setTasks((current) => current.map((task) => {
      if (task.id !== taskId) return task;
      const completedAt = status === '已完成' ? (task.completedAt || new Date().toISOString()) : '';
      return { ...task, status, completedAt };
    }));
  };

  const deleteTask = (taskId) => {
    setTasks((current) => current.filter((task) => task.id !== taskId));
    if (focusTaskId === taskId) {
      setFocusTaskId('');
      setFocusRunning(false);
      setFocusSeconds(25 * 60);
    }
  };

  const startFocusTask = (taskId) => {
    setFocusTaskId(taskId);
    setFocusSeconds(25 * 60);
    setFocusRunning(true);
  };

  const resetFocusTimer = () => {
    setFocusRunning(false);
    setFocusSeconds(25 * 60);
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

  const optimizeFormDescription = () => {
    if (!form.title.trim()) return;
    runAiAction('optimize', async () => {
      const description = await optimizeTaskDescription(form);
      setForm((current) => ({ ...current, description }));
    });
  };

  const createDailySuggestion = () => runAiAction('suggestion', async () => {
    setAiSuggestion(await generateDailySuggestion(tasks, today));
  });

  const createDailyLog = () => runAiAction('dailyLog', async () => {
    const content = await generateDailyLog(tasks, today);
    const nextLog = {
      id: `log-${today}`,
      date: today,
      content,
      createdAt: new Date().toISOString(),
    };
    setLogs((current) => [nextLog, ...current.filter((log) => log.date !== today)]);
  });

  const createWeeklyReport = () => runAiAction('weeklyReport', async () => {
    setWeeklyReport(await generateWeeklyReport(tasks, today));
  });

  const toolPanels = [
    { id: 'collection', title: '学习合集', icon: Archive, special: true },
    { id: 'add', title: '添加任务', icon: NotebookPen },
    { id: 'coach', title: 'AI建议', icon: Lightbulb },
    { id: 'log', title: '学习日志', icon: ClipboardList },
    { id: 'tasks', title: '任务筛选', icon: ListChecks },
    { id: 'subjects', title: '学科统计', icon: BarChart3 },
  ];

  const sendChatMessage = (event) => {
    event.preventDefault();
    const question = chatInput.trim();
    if (!question || loadingAction === 'chat') return;

    const assistantMessage = { role: 'assistant', content: '' };
    const nextMessages = [...chatMessages, { role: 'user', content: question }];
    setChatMessages([...nextMessages, assistantMessage]);
    setChatInput('');

    runAiAction('chat', async () => {
      let streamedAnswer = '';
      await streamChatWithStudyAssistant({
        messages: nextMessages.slice(-4),
        question,
        tasks: tasks.slice(0, 8),
        date: today,
        onDelta: (chunk) => {
          streamedAnswer += chunk;
          setChatMessages((current) => current.map((message, index) => (
            index === current.length - 1
              ? { ...message, content: streamedAnswer }
              : message
          )));
        },
      });

      const plannedTasks = buildTasksFromAiPlan({
        question,
        answer: streamedAnswer,
        today,
        existingTasks: tasks,
      });

      if (plannedTasks.length) {
        setTasks((current) => [...plannedTasks, ...current]);
        setChatMessages((current) => [
          ...current,
          {
            role: 'assistant',
            content: `我已经把这份计划拆成 ${plannedTasks.length} 个今日任务，放到左侧“今日学习任务”里了。你每完成一个，就把状态改成“已完成”，上面的进度会实时更新。`,
          },
        ]);
      }
    });
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-86px)] max-w-7xl flex-col gap-4 overflow-hidden px-4 py-4 sm:px-6 lg:h-[calc(100vh-86px)] lg:px-8">
      <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">AI Study Task Assistant</p>
          <h1 className="mt-1 text-3xl font-black text-ink sm:text-4xl">AI学习任务助手</h1>
          {activeFocusTask ? (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink/60 shadow-sm">
              <Timer className="h-3.5 w-3.5" />
              <span>{focusRunning ? '专注中' : '专注暂停'} · {formatFocusTime(focusSeconds)} · {activeFocusTask.title}</span>
            </div>
          ) : null}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:w-[560px]">
          {toolPanels.map((tool) => (
            <ToolSquare
              key={tool.id}
              tool={tool}
              active={tool.id === 'collection' ? collectionOpen : openPanel === tool.id}
              onClick={() => {
                if (tool.id === 'collection') {
                  setCollectionOpen(true);
                  return;
                }
                setOpenPanel((current) => (current === tool.id ? '' : tool.id));
              }}
            />
          ))}
        </div>
      </div>

      {openPanel ? (
        <section className="shrink-0 overflow-hidden rounded-2xl bg-white shadow-glass">
          <ToolPanelContent
            openPanel={openPanel}
            form={form}
            updateForm={updateForm}
            addTask={addTask}
            optimizeFormDescription={optimizeFormDescription}
            loadingAction={loadingAction}
            aiSuggestion={aiSuggestion}
            createDailySuggestion={createDailySuggestion}
            createDailyLog={createDailyLog}
            latestLog={latestLog}
            createWeeklyReport={createWeeklyReport}
            weeklyReport={weeklyReport}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            subjectFilter={subjectFilter}
            setSubjectFilter={setSubjectFilter}
            filteredTasks={filteredTasks}
            updateTaskStatus={updateTaskStatus}
            deleteTask={deleteTask}
            subjectStats={subjectStats}
          />
        </section>
      ) : null}

      <section className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
        <GlassCard className="flex min-h-[420px] flex-col overflow-hidden p-5 lg:min-h-0">
          <div className="mb-4 flex shrink-0 items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">Today Queue</p>
              <h2 className="mt-2 text-2xl font-black text-ink">今日学习任务</h2>
            </div>
            <span className="tag">{todayTasks.length} 项</span>
          </div>
          <div className="mb-4 grid shrink-0 gap-3 xl:grid-cols-[1fr_190px]">
            <div className="rounded-xl border border-line bg-muted p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-ink">实时进度</span>
                <span className="text-ink/60">{todayProgress.completed}/{todayProgress.total} · {todayProgress.percent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white">
                <span className="block h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${todayProgress.percent}%` }} />
              </div>
              <p className="mt-2 text-xs leading-5 text-ink/50">让 AI 制定计划后，任务会自动生成在这里。</p>
            </div>
            <FocusTimerCard
              task={activeFocusTask}
              seconds={focusSeconds}
              running={focusRunning}
              onToggle={() => setFocusRunning((running) => !running)}
              onReset={resetFocusTimer}
            />
          </div>
          <div className="mb-3 flex shrink-0 flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => setCollectionOpen(true)}>
              <Archive className="h-4 w-4" />
              打开学习合集
            </button>
            <button type="button" className="btn-secondary" onClick={() => setOpenPanel('add')}>
              <NotebookPen className="h-4 w-4" />
              快速添加
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
            {!todayTasks.length ? (
              <EmptyPanel icon={CalendarDays} title="今天还没有任务" description="直接让 AI 帮你制定今日计划，任务会自动出现在这里。" />
            ) : todayTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
                onFocus={startFocusTask}
                focused={focusTaskId === task.id}
                compact
              />
            ))}
          </div>
        </GlassCard>

        <GlassCard className="flex min-h-[520px] flex-col overflow-hidden p-5 lg:min-h-0">
          <div className="mb-4 flex shrink-0 items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">Companion Chat</p>
              <h2 className="mt-2 text-2xl font-black text-ink">AI学习助手</h2>
            </div>
            <MessagesSquare className="h-7 w-7 text-ink/55" />
          </div>
          <div className="mb-3 grid shrink-0 grid-cols-3 gap-2">
            <button type="button" onClick={() => setChatInput('帮我制定今天的学习计划')} className="rounded-xl border border-line bg-muted px-3 py-2 text-xs font-semibold text-ink/60 transition hover:border-ink/25 hover:bg-white">制定计划</button>
            <button type="button" onClick={() => setChatInput('我现在有点学不进去，你陪我理一下')} className="rounded-xl border border-line bg-muted px-3 py-2 text-xs font-semibold text-ink/60 transition hover:border-ink/25 hover:bg-white">状态调整</button>
            <button type="button" onClick={() => setChatInput('帮我复盘一下今天的学习')} className="rounded-xl border border-line bg-muted px-3 py-2 text-xs font-semibold text-ink/60 transition hover:border-ink/25 hover:bg-white">学习复盘</button>
          </div>
          <div ref={chatScrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-xl border border-line bg-muted p-3">
            {chatMessages.map((message, index) => {
              const fromUser = message.role === 'user';
              return (
                <div key={`${message.role}-${index}-${message.content.slice(0, 8)}`} className={`flex ${fromUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-xl px-3 py-2 text-sm leading-6 ${fromUser ? 'bg-ink text-milk' : 'border border-line bg-white text-ink/70'}`}>
                    {message.content ? <MarkdownText content={message.content} /> : (
                      <span className="inline-flex items-center gap-2 text-ink/55">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        正在思考...
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <form onSubmit={sendChatMessage} className="mt-4 flex shrink-0 gap-2">
            <input
              className="control min-w-0 flex-1"
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="让它制定计划，或直接聊天..."
            />
            <button type="submit" className="btn-primary h-10 px-3" disabled={!chatInput.trim() || loadingAction === 'chat'} aria-label="发送学习问题">
              {loadingAction === 'chat' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
          {aiError ? (
            <p className="mt-3 shrink-0 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-700">
              {aiError}
            </p>
          ) : null}
        </GlassCard>
      </section>

      {collectionOpen ? (
        <StudyCollectionModal
          today={today}
          todayTasks={todayTasks}
          todayProgress={todayProgress}
          subjectStats={subjectStats}
          aiSuggestion={aiSuggestion}
          latestLog={latestLog}
          weeklyReport={weeklyReport}
          activeFocusTask={activeFocusTask}
          focusSeconds={focusSeconds}
          onClose={() => setCollectionOpen(false)}
          onStatusChange={updateTaskStatus}
          onFocus={startFocusTask}
        />
      ) : null}
    </main>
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

function ToolSquare({ tool, active, onClick }) {
  const Icon = tool.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group grid aspect-square min-h-16 place-items-center rounded-xl border px-1.5 text-center shadow-sm transition hover:-translate-y-0.5 ${
        active ? 'border-ink bg-ink text-milk' : 'border-line bg-white text-ink hover:border-ink/30 hover:bg-muted'
      }`}
      aria-pressed={active}
    >
      <Icon className="h-5 w-5" />
      <span className="mt-1 max-w-full truncate text-[11px] font-semibold leading-tight">{tool.title}</span>
    </button>
  );
}

function ToolPanelContent({
  openPanel,
  form,
  updateForm,
  addTask,
  optimizeFormDescription,
  loadingAction,
  aiSuggestion,
  createDailySuggestion,
  createDailyLog,
  latestLog,
  createWeeklyReport,
  weeklyReport,
  statusFilter,
  setStatusFilter,
  subjectFilter,
  setSubjectFilter,
  filteredTasks,
  updateTaskStatus,
  deleteTask,
  subjectStats,
}) {
  if (openPanel === 'add') {
    return (
      <form onSubmit={addTask} className="grid gap-3 p-4 lg:grid-cols-[minmax(220px,1fr)_minmax(260px,1.4fr)_auto] lg:items-end">
        <div className="grid gap-2">
          <label className="field-label" htmlFor="study-title">任务标题</label>
          <input id="study-title" className="control" value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="例如：完成英语阅读理解练习" required />
        </div>
        <div className="grid gap-2">
          <label className="field-label" htmlFor="study-description">任务描述</label>
          <input id="study-description" className="control" value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="学习内容、练习数量或复盘要求" />
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" />
            添加任务
          </button>
          <button type="button" onClick={optimizeFormDescription} disabled={!form.title.trim() || loadingAction === 'optimize'} className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50">
            {loadingAction === 'optimize' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            AI优化
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-4 lg:col-span-3">
          <SelectField label="学科类型" value={form.subject} onChange={(value) => updateForm('subject', value)} options={STUDY_SUBJECTS} />
          <SelectField label="优先级" value={form.priority} onChange={(value) => updateForm('priority', value)} options={TASK_PRIORITIES} />
          <SelectField label="状态" value={form.status} onChange={(value) => updateForm('status', value)} options={TASK_STATUSES} />
          <div className="grid gap-2">
            <label className="field-label" htmlFor="study-due">截止时间</label>
            <input id="study-due" type="date" className="control" value={form.dueDate} onChange={(event) => updateForm('dueDate', event.target.value)} />
          </div>
        </div>
      </form>
    );
  }

  if (openPanel === 'coach') {
    return (
      <div className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="max-h-44 overflow-y-auto rounded-xl border border-line bg-muted p-4 text-sm leading-7 text-ink/70">
          <MarkdownText content={aiSuggestion} />
        </div>
        <div className="flex flex-wrap gap-2 lg:w-44">
          <button type="button" onClick={createDailySuggestion} className="btn-primary w-full" disabled={loadingAction === 'suggestion'}>
            {loadingAction === 'suggestion' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
            今日建议
          </button>
          <button type="button" onClick={createDailyLog} className="btn-secondary w-full" disabled={loadingAction === 'dailyLog'}>
            {loadingAction === 'dailyLog' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            学习日报
          </button>
        </div>
      </div>
    );
  }

  if (openPanel === 'log') {
    return (
      <div className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_220px]">
        {latestLog ? (
          <article className="max-h-48 overflow-y-auto rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="tag">{latestLog.date}</span>
              <span className="text-xs text-ink/45">{formatDateTime(latestLog.createdAt)}</span>
            </div>
            <div className="text-sm leading-7 text-ink/70">
              <MarkdownText content={latestLog.content} />
            </div>
          </article>
        ) : (
          <EmptyPanel icon={FileText} title="还没有学习日志" description="完成任务后生成日报，这里会保留每天记录。" />
        )}
        <div>
          <button type="button" onClick={createWeeklyReport} className="btn-primary w-full" disabled={loadingAction === 'weeklyReport'}>
            {loadingAction === 'weeklyReport' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            生成学习周报
          </button>
          {weeklyReport ? (
            <div className="mt-3 max-h-36 overflow-y-auto rounded-xl border border-line bg-muted p-3 text-sm leading-6 text-ink/70">
              <MarkdownText content={weeklyReport} />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  if (openPanel === 'tasks') {
    return (
      <div className="grid gap-3 p-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <SelectField label="按状态筛选" value={statusFilter} onChange={setStatusFilter} options={['全部', ...TASK_STATUSES]} />
          <SelectField label="按学科筛选" value={subjectFilter} onChange={setSubjectFilter} options={['全部', ...STUDY_SUBJECTS]} />
        </div>
        <div className="max-h-56 space-y-3 overflow-y-auto pr-1">
          {!filteredTasks.length ? (
            <EmptyPanel icon={ListFilter} title="没有符合条件的任务" description="调整筛选条件，或先添加一条学习任务。" />
          ) : filteredTasks.map((task) => (
            <TaskRow key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} compact />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
      {!subjectStats.length ? (
        <p className="text-sm leading-6 text-ink/55">添加任务后，这里会显示各学科完成进度。</p>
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
  );
}

function FocusTimerCard({ task, seconds, running, onToggle, onReset }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink/45">
          <Timer className="h-3.5 w-3.5" />
          Focus
        </span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${running ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-ink/50'}`}>
          {running ? '进行中' : '待开始'}
        </span>
      </div>
      <p className="text-3xl font-black tabular-nums text-ink">{formatFocusTime(seconds)}</p>
      <p className="mt-1 truncate text-xs text-ink/45">{task ? task.title : '选择任务开始专注'}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onToggle} disabled={!task && seconds === 25 * 60} className="btn-primary h-8 flex-1 px-2 disabled:cursor-not-allowed disabled:opacity-50">
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? '暂停' : '开始'}
        </button>
        <button type="button" onClick={onReset} className="icon-danger h-8 w-8" aria-label="重置专注计时">
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function StudyCollectionModal({
  today,
  todayTasks,
  todayProgress,
  subjectStats,
  aiSuggestion,
  latestLog,
  weeklyReport,
  activeFocusTask,
  focusSeconds,
  onClose,
  onStatusChange,
  onFocus,
}) {
  const unfinished = todayTasks.filter((task) => task.status !== '已完成');
  const completed = todayTasks.filter((task) => task.status === '已完成');

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 px-4 py-6 backdrop-blur-sm">
      <section className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-lift">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">Learning Collection</p>
            <h2 className="mt-1 text-2xl font-black text-ink">学习合集窗口</h2>
            <p className="mt-1 text-sm text-ink/50">{today} · 今日完成 {todayProgress.completed}/{todayProgress.total}</p>
          </div>
          <button type="button" onClick={onClose} className="icon-danger" aria-label="关闭学习合集">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="grid gap-4">
              <div className="rounded-xl border border-line bg-muted p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-black text-ink">今日任务合集</h3>
                  <span className="tag">{todayProgress.percent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white">
                  <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${todayProgress.percent}%` }} />
                </div>
                <div className="mt-4 grid gap-3">
                  {!todayTasks.length ? (
                    <p className="text-sm text-ink/55">今天还没有任务，可以先让 AI 制定计划。</p>
                  ) : todayTasks.map((task) => (
                    <div key={task.id} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap gap-2">
                          <span className="tag">{task.subject}</span>
                          <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[task.status]}`}>{task.status}</span>
                        </div>
                        <p className="truncate font-semibold text-ink">{task.title}</p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => onFocus(task.id)} className="btn-secondary h-8 px-3">
                          <Timer className="h-4 w-4" />
                          专注
                        </button>
                        <button type="button" onClick={() => onStatusChange(task.id, task.status === '已完成' ? '进行中' : '已完成')} className="btn-primary h-8 px-3">
                          <CheckCircle2 className="h-4 w-4" />
                          {task.status === '已完成' ? '恢复' : '完成'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SummaryBox title="未完成" value={unfinished.length} description={unfinished[0]?.title || '没有积压任务'} />
                <SummaryBox title="已完成" value={completed.length} description={completed[0]?.title || '完成后会显示在这里'} />
              </div>
            </div>

            <div className="grid gap-4">
              <div className="rounded-xl border border-line bg-white p-4">
                <h3 className="mb-3 font-black text-ink">当前专注</h3>
                <p className="text-3xl font-black tabular-nums text-ink">{formatFocusTime(focusSeconds)}</p>
                <p className="mt-1 text-sm text-ink/50">{activeFocusTask?.title || '还没有选择专注任务'}</p>
              </div>

              <div className="rounded-xl border border-line bg-white p-4">
                <h3 className="mb-3 font-black text-ink">学科进度</h3>
                <div className="grid gap-3">
                  {!subjectStats.length ? (
                    <p className="text-sm text-ink/55">暂无学科统计。</p>
                  ) : subjectStats.map((item) => (
                    <div key={item.subject}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-semibold text-ink">{item.subject}</span>
                        <span className="text-ink/50">{item.completed}/{item.total}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.round((item.completed / item.total) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="max-h-52 overflow-y-auto rounded-xl border border-line bg-muted p-4 text-sm leading-7 text-ink/70">
                <h3 className="mb-2 font-black text-ink">AI建议</h3>
                <MarkdownText content={aiSuggestion} />
              </div>

              <div className="max-h-52 overflow-y-auto rounded-xl border border-line bg-white p-4 text-sm leading-7 text-ink/70">
                <h3 className="mb-2 font-black text-ink">学习记录</h3>
                <MarkdownText content={latestLog?.content || weeklyReport || '还没有生成日志或周报。'} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryBox({ title, value, description }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/40">{title}</p>
      <p className="mt-2 text-3xl font-black text-ink">{value}</p>
      <p className="mt-1 truncate text-sm text-ink/50">{description}</p>
    </div>
  );
}

function TaskRow({ task, onStatusChange, onDelete, onFocus, focused = false, compact = false }) {
  return (
    <article className={`rounded-xl border bg-white p-4 transition ${focused ? 'border-emerald-300 ring-2 ring-emerald-100' : 'border-line'}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag">{task.subject}</span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}>
              {task.priority}优先级
            </span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[task.status]}`}>
              {task.status}
            </span>
          </div>
          <h3 className="mt-3 break-words text-lg font-black text-ink">{task.title}</h3>
          {task.description ? <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-ink/60">{task.description}</p> : null}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/45">
            <span>截止：{task.dueDate || '未设置'}</span>
            {!compact ? <span>创建：{formatDateTime(task.createdAt)}</span> : null}
            {!compact ? <span>完成：{formatDateTime(task.completedAt)}</span> : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {onFocus ? (
            <button type="button" onClick={() => onFocus(task.id)} className="btn-secondary h-9 px-3">
              <Timer className="h-4 w-4" />
              专注
            </button>
          ) : null}
          <select className="control h-9 w-auto min-w-28 py-1" value={task.status} onChange={(event) => onStatusChange(task.id, event.target.value)}>
            {TASK_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <button type="button" onClick={() => onDelete(task.id)} className="icon-danger" aria-label={`删除任务：${task.title}`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

function EmptyPanel({ icon: Icon, title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-muted p-6 text-center">
      <Icon className="mx-auto h-8 w-8 text-ink/35" />
      <h3 className="mt-3 font-black text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/55">{description}</p>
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
  let codeLines = [];
  let inCodeBlock = false;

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

  const flushCode = () => {
    if (!codeLines.length) return;
    nodes.push(
      <pre key={`code-${nodes.length}`} className="my-2 overflow-x-auto rounded-lg bg-ink p-3 text-milk">
        <code>{codeLines.join('\n')}</code>
      </pre>,
    );
    codeLines = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        flushCode();
        inCodeBlock = false;
      } else {
        flushList();
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    if (!trimmed) {
      flushList();
      return;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushList();
      const Tag = heading[1].length === 1 ? 'h3' : heading[1].length === 2 ? 'h4' : 'h5';
      nodes.push(
        <Tag key={`heading-${nodes.length}`} className="mb-2 mt-3 font-black text-ink">
          <InlineMarkdown text={heading[2]} />
        </Tag>,
      );
      return;
    }

    const list = trimmed.match(/^[-*]\s+(.+)$/) || trimmed.match(/^\d+\.\s+(.+)$/);
    if (list) {
      listItems.push(list[1]);
      return;
    }

    if (trimmed.startsWith('>')) {
      flushList();
      nodes.push(
        <blockquote key={`quote-${nodes.length}`} className="my-2 border-l-4 border-bronze/40 pl-3 text-ink/60">
          <InlineMarkdown text={trimmed.replace(/^>\s?/, '')} />
        </blockquote>,
      );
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
  flushCode();

  return <div className="markdown-content">{nodes}</div>;
}
