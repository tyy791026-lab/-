import {
  Bot,
  CalendarDays,
  ClipboardList,
  FileText,
  Lightbulb,
  ListFilter,
  Loader2,
  MessagesSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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

export default function StudyAssistantPage() {
  const [tasks, setTasks] = useState(() => loadStudyTasks());
  const [logs, setLogs] = useState(() => loadStudyLogs());
  const [form, setForm] = useState(emptyForm);
  const [statusFilter, setStatusFilter] = useState('全部');
  const [subjectFilter, setSubjectFilter] = useState('全部');
  const [aiSuggestion, setAiSuggestion] = useState('点击生成后，我会根据任务优先级、截止时间和完成状态给出今天的学习安排。');
  const [weeklyReport, setWeeklyReport] = useState('');
  const [chatMessages, setChatMessages] = useState(initialChatMessages);
  const [chatInput, setChatInput] = useState('');
  const [aiError, setAiError] = useState('');
  const [loadingAction, setLoadingAction] = useState('');

  const today = getLocalDateKey();

  useEffect(() => {
    saveStudyTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveStudyLogs(logs);
  }, [logs]);

  const todayTasks = useMemo(() => getTodayTasks(tasks, today), [tasks, today]);
  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesStatus = statusFilter === '全部' || task.status === statusFilter;
    const matchesSubject = subjectFilter === '全部' || task.subject === subjectFilter;
    return matchesStatus && matchesSubject;
  }), [tasks, statusFilter, subjectFilter]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.status === '已完成');
    const todayCompleted = completed.filter((task) => task.completedAt?.slice(0, 10) === today);
    return [
      { label: '今日完成', value: todayCompleted.length },
      { label: '总任务数', value: tasks.length },
      { label: '已完成', value: completed.length },
      { label: '未完成', value: tasks.length - completed.length },
    ];
  }, [tasks, today]);

  const subjectStats = useMemo(() => STUDY_SUBJECTS.map((subject) => ({
    subject,
    total: tasks.filter((task) => task.subject === subject).length,
    completed: tasks.filter((task) => task.subject === subject && task.status === '已完成').length,
  })).filter((item) => item.total > 0), [tasks]);

  const latestLog = logs.find((log) => log.date === today) || logs[0];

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
        messages: nextMessages.slice(-8),
        question,
        tasks,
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
    });
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-ink/60">AI Study Task Assistant</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink sm:text-5xl">AI学习任务助手</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-ink/60">
            记录每天的学习任务，跟踪状态，并通过后端 AI 接口生成任务优化、今日建议、学习日报和周报。
          </p>
        </div>
        <div className="rounded-2xl bg-white px-5 py-4 text-sm text-ink/70 shadow-glass">
          今日日期：{today} · 本地数据自动保存
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <GlassCard key={item.label} className="p-5">
            <p className="text-sm font-semibold text-ink/55">{item.label}</p>
            <p className="mt-3 text-3xl font-black text-ink">{item.value}</p>
          </GlassCard>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)]">
        <div className="grid gap-6">
          <GlassCard className="p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink/45">Today</p>
                <h2 className="mt-2 text-2xl font-black text-ink">今日学习任务</h2>
              </div>
              <span className="tag">{todayTasks.length} 项</span>
            </div>
            <div className="grid gap-3">
              {!todayTasks.length ? (
                <EmptyPanel icon={CalendarDays} title="今天还没有任务" description="添加任务并设置今天为截止时间后，会显示在这里。" />
              ) : todayTasks.slice(0, 5).map((task) => (
                <TaskRow key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} compact />
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink/45">Add Task</p>
                <h2 className="mt-2 text-2xl font-black text-ink">添加学习任务</h2>
              </div>
              <Plus className="h-6 w-6 text-ink/45" />
            </div>
            <form onSubmit={addTask} className="grid gap-4">
              <div className="grid gap-2">
                <label className="field-label" htmlFor="study-title">任务标题</label>
                <input id="study-title" className="control" value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="例如：完成英语阅读理解练习" required />
              </div>
              <div className="grid gap-2">
                <label className="field-label" htmlFor="study-description">任务描述</label>
                <textarea id="study-description" className="control min-h-28 resize-y leading-6" value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="写下要学习的内容、练习数量或复盘要求" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <SelectField label="学科类型" value={form.subject} onChange={(value) => updateForm('subject', value)} options={STUDY_SUBJECTS} />
                <SelectField label="优先级" value={form.priority} onChange={(value) => updateForm('priority', value)} options={TASK_PRIORITIES} />
                <SelectField label="状态" value={form.status} onChange={(value) => updateForm('status', value)} options={TASK_STATUSES} />
                <div className="grid gap-2">
                  <label className="field-label" htmlFor="study-due">截止时间</label>
                  <input id="study-due" type="date" className="control" value={form.dueDate} onChange={(event) => updateForm('dueDate', event.target.value)} />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="submit" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  添加任务
                </button>
                <button type="button" onClick={optimizeFormDescription} disabled={!form.title.trim() || loadingAction === 'optimize'} className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50">
                  {loadingAction === 'optimize' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  AI优化任务描述
                </button>
              </div>
            </form>
          </GlassCard>
        </div>

        <div className="grid content-start gap-6">
          <GlassCard className="p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink/45">Free Chat</p>
                <h2 className="mt-2 text-2xl font-black text-ink">AI学习助手</h2>
              </div>
              <MessagesSquare className="h-7 w-7 text-ink/55" />
            </div>
            <div className="grid max-h-[420px] min-h-[280px] content-start gap-3 overflow-y-auto rounded-xl border border-line bg-muted p-3">
              {chatMessages.map((message, index) => {
                const fromUser = message.role === 'user';
                return (
                  <div key={`${message.role}-${index}-${message.content.slice(0, 8)}`} className={`flex ${fromUser ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[86%] rounded-xl px-3 py-2 text-sm leading-6 ${fromUser ? 'bg-ink text-milk' : 'border border-line bg-white text-ink/70'}`}>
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
            <form onSubmit={sendChatMessage} className="mt-4 flex gap-2">
              <input
                className="control min-w-0 flex-1"
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder="自由聊天，或问学习计划、作业、复盘..."
              />
              <button type="submit" className="btn-primary h-10 px-3" disabled={!chatInput.trim() || loadingAction === 'chat'} aria-label="发送学习问题">
                {loadingAction === 'chat' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
            {aiError ? (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-700">
                {aiError}
              </p>
            ) : null}
          </GlassCard>

          <GlassCard className="p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink/45">AI Coach</p>
                <h2 className="mt-2 text-2xl font-black text-ink">AI建议区域</h2>
              </div>
              <Bot className="h-7 w-7 text-ink/55" />
            </div>
            <div className="rounded-xl border border-line bg-muted p-4 text-sm leading-7 text-ink/70">
              <MarkdownText content={aiSuggestion} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={createDailySuggestion} className="btn-primary" disabled={loadingAction === 'suggestion'}>
                {loadingAction === 'suggestion' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
                生成今日学习建议
              </button>
              <button type="button" onClick={createDailyLog} className="btn-secondary" disabled={loadingAction === 'dailyLog'}>
                {loadingAction === 'dailyLog' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                生成学习日报
              </button>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink/45">Learning Log</p>
                <h2 className="mt-2 text-2xl font-black text-ink">学习日志区域</h2>
              </div>
              <ClipboardList className="h-7 w-7 text-ink/55" />
            </div>
            {latestLog ? (
              <article className="rounded-xl border border-line bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="tag">{latestLog.date}</span>
                  <span className="text-xs text-ink/45">{formatDateTime(latestLog.createdAt)}</span>
                </div>
                <div className="text-sm leading-7 text-ink/70">
                  <MarkdownText content={latestLog.content} />
                </div>
              </article>
            ) : (
              <EmptyPanel icon={FileText} title="还没有学习日志" description="完成任务后点击生成学习日报，每天会保留一条日志。" />
            )}
            <button type="button" onClick={createWeeklyReport} className="btn-primary mt-4 w-full" disabled={loadingAction === 'weeklyReport'}>
              {loadingAction === 'weeklyReport' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              生成学习周报
            </button>
            {weeklyReport ? (
              <div className="mt-4 rounded-xl border border-line bg-muted p-4 text-sm leading-7 text-ink/70">
                <MarkdownText content={weeklyReport} />
              </div>
            ) : null}
          </GlassCard>

          <GlassCard className="p-6">
            <h2 className="text-xl font-black text-ink">学科分类统计</h2>
            <div className="mt-4 grid gap-3">
              {!subjectStats.length ? (
                <p className="text-sm leading-6 text-ink/55">添加任务后，这里会显示各学科完成进度。</p>
              ) : subjectStats.map((item) => (
                <div key={item.subject}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">{item.subject}</span>
                    <span className="text-ink/55">{item.completed}/{item.total}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.round((item.completed / item.total) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      <section className="mt-6">
        <GlassCard className="p-6">
          <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink/45">All Tasks</p>
              <h2 className="mt-2 text-2xl font-black text-ink">任务列表</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField label="按状态筛选" value={statusFilter} onChange={setStatusFilter} options={['全部', ...TASK_STATUSES]} />
              <SelectField label="按学科筛选" value={subjectFilter} onChange={setSubjectFilter} options={['全部', ...STUDY_SUBJECTS]} />
            </div>
          </div>
          <div className="grid gap-3">
            {!filteredTasks.length ? (
              <EmptyPanel icon={ListFilter} title="没有符合条件的任务" description="调整筛选条件，或先添加一条学习任务。" />
            ) : filteredTasks.map((task) => (
              <TaskRow key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} />
            ))}
          </div>
        </GlassCard>
      </section>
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

function TaskRow({ task, onStatusChange, onDelete, compact = false }) {
  return (
    <article className="rounded-xl border border-line bg-white p-4">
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
