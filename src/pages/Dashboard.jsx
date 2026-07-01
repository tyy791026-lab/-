import { ArrowRight, ClipboardList, FolderOpen, Sparkles, UploadCloud, UsersRound } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import HeroLogo from '../components/HeroLogo';
import WorkGallery from '../components/WorkGallery';
import { PAGE_KEYS } from '../utils/constants';

const recentTime = (value) =>
  value
    ? new Intl.DateTimeFormat('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(value))
    : '';

export default function Dashboard({ tasks, resources, submissions, onNavigate, onDeleteSubmission, onClearAll }) {
  const latest = [...submissions].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).slice(0, 4);

  return (
    <>
      <section className="relative mx-auto flex min-h-[calc(100vh-82px)] max-w-7xl flex-col justify-start px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="relative min-h-[520px] text-center sm:min-h-[620px]">
          <HeroLogo />
          <div className="relative z-10 flex h-full min-h-[520px] flex-col items-center justify-center pt-4 sm:min-h-[620px]">
            <p className="inline-flex items-center gap-3 rounded-full border border-black/[0.08] bg-white px-5 py-3 text-sm font-black tracking-[0.12em] text-ink/76 shadow-sm backdrop-blur-2xl">
              <span className="h-1.5 w-1.5 rounded-full bg-ink/45" />
              AI 学科学习平台
            </p>
            <h1 className="hero-title mt-24 whitespace-nowrap text-[clamp(2.8rem,9.5vw,8rem)] leading-none text-ink sm:mt-28">AI学科导航台</h1>
            <p className="mx-auto mt-9 max-w-3xl text-lg font-light leading-9 text-ink/56 sm:text-2xl">
              面向老师和学生的 AI 学习生产台。老师建设图谱、布置任务，学生记录过程、提交成果。
            </p>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <button type="button" onClick={() => onNavigate(PAGE_KEYS.TEACHER_HOME)} className="btn-primary h-14 px-8 text-base">
                进入老师站
                <ArrowRight className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => onNavigate(PAGE_KEYS.STUDENT_HOME)} className="btn-secondary h-14 px-8 text-base">
                进入学生站
              </button>
            </div>
            <div className="mt-20 hidden flex-col items-center gap-3 text-[11px] font-bold uppercase tracking-[0.55em] text-ink/28 sm:flex">
              Scroll
              <span className="h-8 w-px bg-ink/18" />
            </div>
          </div>
        </div>

        <div className="relative mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <FeatureCard
            icon={ClipboardList}
            title="学科任务"
            value={tasks.length}
            description="聚合学科任务，明确目标，高效推进学习进度。"
            action="查看任务"
            onClick={() => onNavigate(PAGE_KEYS.STUDENT_HOME)}
          />
          <FeatureCard
            icon={UploadCloud}
            title="作业上传"
            value={submissions.length}
            description="一键上传作业，AI助力整理，过程成果清晰留存。"
            action="上传作业"
            onClick={() => onNavigate(PAGE_KEYS.STUDENT_HOME)}
          />
          <FeatureCard
            icon={FolderOpen}
            title="资料库"
            value={resources.length}
            description="沉淀学习资料，结构化管理，随时查找，持续积累。"
            action="管理资料"
            onClick={() => onNavigate(PAGE_KEYS.TEACHER_HOME)}
          />
          <FeatureCard
            icon={UsersRound}
            title="班级作品"
            value={submissions.length}
            description="展示优秀作品，激发学习动力，见证每一份成长。"
            action="查看作品"
            href="#gallery"
          />
        </div>

        <GlassCard className="relative mt-5 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.28em] text-taupe">Recent Uploads</p>
              <h2 className="mt-2 text-2xl font-black text-ink">最近上传作业</h2>
            </div>
            <a href="#gallery" className="btn-secondary">
              查看班级作品广场
            </a>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {latest.length ? (
              latest.map((item) => (
                <div key={item.id} className="rounded-2xl border border-line bg-white p-4">
                  <p className="truncate text-sm font-bold text-ink">{item.title}</p>
                  <p className="mt-2 text-xs text-ink/50">{item.studentName} · {item.subject}</p>
                  <p className="mt-4 text-xs text-taupe">{recentTime(item.submittedAt)}</p>
                </div>
              ))
            ) : (
              <p className="col-span-full rounded-2xl border border-dashed border-line bg-white p-5 text-sm text-ink/50">
                暂无上传记录，学生提交作业后会在这里显示。
              </p>
            )}
          </div>
        </GlassCard>
      </section>

      <WorkGallery
        tasks={tasks}
        submissions={submissions}
        onDeleteSubmission={onDeleteSubmission}
        onClearAll={onClearAll}
      />
    </>
  );
}

function FeatureCard({ icon: Icon, title, value, description, action, onClick, href }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-4">
        <Icon className="h-10 w-10 text-ink/70" strokeWidth={1.5} />
        <span className="rounded-2xl border border-black/[0.08] bg-white px-3 py-2 text-sm font-black text-ink/70 shadow-sm">{value}</span>
      </div>
      <h2 className="mt-8 text-2xl font-black text-ink">{title}</h2>
      <div className="mx-auto mt-4 h-0.5 w-7 rounded-full bg-ink/30 md:mx-0" />
      <p className="mt-5 text-sm leading-6 text-ink/60">{description}</p>
      <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-ink/70">
        {action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </span>
    </>
  );

  if (href) {
    return (
      <GlassCard as="a" href={href} className="group p-7 text-left">
        {content}
      </GlassCard>
    );
  }

  return (
    <GlassCard as="button" type="button" onClick={onClick} className="group p-7 text-left">
      {content}
    </GlassCard>
  );
}
