import { Bot, Loader2, Send, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  streamChatWithStudyAssistant,
} from '../services/studyAiService';
import {
  buildStudyTask,
  getLocalDateKey,
  loadStudyTasks,
  saveStudyTasks,
  STUDY_SUBJECTS,
} from '../utils/studyTaskStorage';

const initialChatMessages = [
  {
    role: 'assistant',
    content: '嗨，我是 AI学习助手。你可以直接和我聊天，也可以让我帮你制定学习计划。计划里的任务我会自动放到学生首页的“AI学习任务板块”。',
  },
];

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
  detectSubject(line) || detectSubject(question) || fallbackSubject || '综合'
);

const inferPriorityForTask = (line, index) => {
  if (/重点|优先|先做|先完成|紧急|考试|截止|必须|高优先级/.test(line) || index === 0) return '高';
  if (/简单|轻量|复盘|预习|整理|回顾|低/.test(line)) return '低';
  return '中';
};

const buildTasksFromAiPlan = ({ question, answer, today, existingTasks }) => {
  if (!PLAN_INTENT_PATTERN.test(question)) return [];

  const fallbackSubject = detectSubject(`${question}\n${answer}`) || '综合';
  const existingKeys = new Set(existingTasks.map((task) => `${task.dueDate}|${task.title.trim()}`));
  const rawLines = String(answer || '').split('\n');
  const candidates = rawLines
    .map((line) => stripMarkdown(line))
    .map((line) => line.replace(/^(今日任务|任务|步骤|第[一二三四五六七八九十]步)[:：]\s*/, '').trim())
    .filter((line) => line.length >= 6 && line.length <= 72)
    .filter((line) => !NOISE_LINE_PATTERN.test(line))
    .filter((line) => !/日报|周报|我是AI学习助手|AI学习助手/.test(line))
    .filter((line) => /分钟|小时|完成|练|背|读|写|看|复习|预习|整理|错题|单词|阅读|作文|公式|实验|时间线|概念|材料|地图|节奏|构图|体能|动作|情绪|生活|编程|语文|数学|英语|物理|化学|生物|历史|地理|政治|科学|信息技术|音乐|美术|体育|道德与法治|心理|劳动|题|课本|知识点|计划/.test(line))
    .slice(0, 7);

  const unique = [];
  const seen = new Set();
  candidates.forEach((line) => {
    const title = line.replace(/。$/, '').replace(/^先\s*/, '').slice(0, 48).trim();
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

export default function StudyAssistantPage() {
  const [tasks, setTasks] = useState(() => loadStudyTasks());
  const [chatMessages, setChatMessages] = useState(initialChatMessages);
  const [chatInput, setChatInput] = useState('');
  const [aiError, setAiError] = useState('');
  const [loading, setLoading] = useState(false);
  const chatScrollRef = useRef(null);
  const today = getLocalDateKey();

  useEffect(() => {
    saveStudyTasks(tasks);
    window.dispatchEvent(new CustomEvent('study-assistant-tasks-change'));
  }, [tasks]);

  useEffect(() => {
    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [chatMessages]);

  const unfinishedCount = useMemo(
    () => tasks.filter((task) => task.status !== '已完成').length,
    [tasks],
  );

  const sendChatMessage = (event) => {
    event.preventDefault();
    const question = chatInput.trim();
    if (!question || loading) return;

    const nextMessages = [...chatMessages, { role: 'user', content: question }];
    setChatMessages([...nextMessages, { role: 'assistant', content: '' }]);
    setChatInput('');
    setLoading(true);
    setAiError('');

    (async () => {
      let streamedAnswer = '';
      await streamChatWithStudyAssistant({
        messages: nextMessages.slice(-6),
        question,
        tasks: tasks.slice(0, 12),
        date: today,
        onDelta: (chunk) => {
          streamedAnswer += chunk;
          setChatMessages((current) => current.map((message, index) => (
            index === current.length - 1 ? { ...message, content: streamedAnswer } : message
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
            content: `我已经把 ${plannedTasks.length} 个学习任务同步到学生首页的“AI学习任务板块”。你回到首页就能看到。`,
          },
        ]);
      }
    })().catch((error) => {
      setAiError(error instanceof Error ? error.message : 'AI助手接口调用失败。');
      setChatMessages((current) => current.map((message, index) => (
        index === current.length - 1 ? { ...message, content: '刚才连接不太顺，我没有完整收到回复。你可以再发一次。' } : message
      )));
    }).finally(() => {
      setLoading(false);
    });
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-86px)] max-w-5xl flex-col px-4 py-5 sm:px-6 lg:h-[calc(100vh-86px)] lg:px-8">
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-glass">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/40">AI Study Companion</p>
            <h1 className="mt-1 truncate text-2xl font-black text-ink">AI学习助手</h1>
          </div>
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-line bg-muted px-3 py-1.5 text-xs font-semibold text-ink/55 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5" />
            首页任务 {unfinishedCount} 项
          </div>
        </div>

        <div ref={chatScrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-muted/70 p-4">
          {chatMessages.map((message, index) => {
            const fromUser = message.role === 'user';
            return (
              <div key={`${message.role}-${index}-${message.content.slice(0, 8)}`} className={`flex ${fromUser ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm ${fromUser ? 'bg-ink text-milk' : 'border border-line bg-white text-ink/75'}`}>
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

        <div className="shrink-0 border-t border-line bg-white p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            <PromptButton text="帮我根据今晚可用时间制定学习计划" onClick={setChatInput} />
            <PromptButton text="我现在学不进去，帮我理一下" onClick={setChatInput} />
            <PromptButton text="帮我复盘一下今天的学习" onClick={setChatInput} />
          </div>
          <form onSubmit={sendChatMessage} className="flex gap-2">
            <input
              className="control min-w-0 flex-1"
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="和 AI学习助手聊天..."
            />
            <button type="submit" className="btn-primary h-10 px-3" disabled={!chatInput.trim() || loading} aria-label="发送学习问题">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
          {aiError ? (
            <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {aiError}
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}

function PromptButton({ text, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(text)}
      className="inline-flex items-center gap-2 rounded-md border border-line bg-muted px-3 py-2 text-xs font-semibold text-ink/60 transition hover:border-ink/25 hover:bg-white hover:text-ink"
    >
      <Bot className="h-3.5 w-3.5" />
      {text}
    </button>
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
