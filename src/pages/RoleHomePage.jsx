import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  CalendarCheck,
  CloudUpload,
  FolderKanban,
  Gamepad2,
  NotebookPen,
  Sparkles,
  UploadCloud,
  UsersRound,
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import HeroLogo from '../components/HeroLogo';
import { PAGE_KEYS } from '../utils/constants';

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
      { title: 'AI学习任务助手', description: '添加学习任务、跟踪状态，并生成今日建议、日报和周报。', icon: Bot, pageKey: PAGE_KEYS.STUDY_ASSISTANT },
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
