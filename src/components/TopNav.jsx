import { Bell, GraduationCap, Home, Search, UserRoundCog } from 'lucide-react';
import navLogo from '../assets/nav-logo-cropped.webp';
import { PAGE_KEYS } from '../utils/constants';

const navItemsByPage = {
  [PAGE_KEYS.TEACHER_HOME]: [
    { key: PAGE_KEYS.TEACHER_HOME, label: '首页', icon: Home },
    { key: PAGE_KEYS.TEACHER, label: '老师工作台', icon: UserRoundCog },
  ],
  [PAGE_KEYS.TEACHER]: [
    { key: PAGE_KEYS.TEACHER_HOME, label: '首页', icon: Home },
    { key: PAGE_KEYS.TEACHER, label: '老师工作台', icon: UserRoundCog },
  ],
  [PAGE_KEYS.STUDENT_HOME]: [
    { key: PAGE_KEYS.STUDENT_HOME, label: '首页', icon: Home },
    { key: PAGE_KEYS.STUDENT, label: '学生学习台', icon: GraduationCap },
  ],
  [PAGE_KEYS.STUDENT]: [
    { key: PAGE_KEYS.STUDENT_HOME, label: '首页', icon: Home },
    { key: PAGE_KEYS.STUDENT, label: '学生学习台', icon: GraduationCap },
  ],
  [PAGE_KEYS.STUDY_ASSISTANT]: [
    { key: PAGE_KEYS.STUDENT_HOME, label: '首页', icon: Home },
    { key: PAGE_KEYS.STUDENT, label: '学生学习台', icon: GraduationCap },
  ],
};

export default function TopNav({ activePage, onNavigate }) {
  const navItems = navItemsByPage[activePage] || navItemsByPage[PAGE_KEYS.STUDENT_HOME];
  const foundActiveIndex = navItems.findIndex((item) => item.key === activePage);
  const activeIndex = Math.max(0, foundActiveIndex);
  const hasActiveItem = foundActiveIndex >= 0;
  const logoTarget = activePage === PAGE_KEYS.TEACHER ? PAGE_KEYS.TEACHER_HOME
    : activePage === PAGE_KEYS.STUDENT ? PAGE_KEYS.STUDENT_HOME
      : activePage;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate(logoTarget)}
          className="flex min-w-0 items-center gap-3 text-left"
          aria-label="返回当前站点首页"
        >
          <img src={navLogo} alt="" className="h-10 w-auto max-w-[140px] object-contain" draggable="false" />
          <span className="hidden truncate text-base font-semibold text-ink sm:inline">学科导航台</span>
        </button>

        <label className="hidden min-w-0 flex-1 items-center gap-3 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink/45 shadow-sm xl:flex">
          <Search className="h-4 w-4 shrink-0" />
          <input
            className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink/35"
            placeholder="搜索知识点、学科、资源..."
          />
        </label>

        <nav
          className="nav-switch relative grid shrink-0 rounded-2xl border border-line bg-white p-1.5 shadow-glass"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          <span
            className="nav-switch-thumb pointer-events-none absolute inset-y-1.5 left-1.5 rounded-xl bg-ink shadow-sm"
            style={{
              width: `calc((100% - 0.75rem) / ${navItems.length})`,
              transform: `translateX(${activeIndex * 100}%)`,
              opacity: hasActiveItem ? 1 : 0,
            }}
            aria-hidden="true"
          />
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`relative z-10 flex h-10 min-w-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors duration-200 sm:min-w-[118px] sm:px-4 lg:min-w-[136px] ${
                  active ? 'text-milk' : 'text-ink hover:text-taupe/70'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.8} />
                <span className="hidden truncate sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button type="button" className="relative hidden h-9 w-9 shrink-0 place-items-center rounded-md border border-line bg-white text-ink/70 shadow-sm transition hover:-translate-y-0.5 hover:text-taupe md:grid" aria-label="查看提醒">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
        </button>
      </div>
    </header>
  );
}
