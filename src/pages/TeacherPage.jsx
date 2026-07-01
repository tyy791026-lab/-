import {
  BarChart3,
  BookOpenCheck,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CloudUpload,
  Download,
  FolderKanban,
  Gamepad2,
  LayoutDashboard,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  UploadCloud,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import EmptyState from '../components/EmptyState';
import FilePreview from '../components/FilePreview';
import GlassCard from '../components/GlassCard';
import { OUTPUT_TYPES, SUBJECTS } from '../utils/constants';
import { downloadDataUrl, fileToDataUrl, formatBytes, getFileWarning } from '../utils/files';
import {
  reviewQueue,
  teacherInsights,
  teacherReminders,
  teacherWorkflow,
} from '../utils/learningData';

const emptyTask = {
  subject: SUBJECTS[0],
  title: '',
  description: '',
  requirements: '',
  deadline: '',
  outputType: OUTPUT_TYPES[0],
};

const modules = [
  { key: 'overview', label: '教学总览', icon: LayoutDashboard },
  { key: 'graph', label: '学生报告', icon: BarChart3 },
  { key: 'import', label: '导入中心', icon: CloudUpload },
  { key: 'tasks', label: '任务发布', icon: ClipboardList },
  { key: 'game-results', label: '游戏成绩', icon: Gamepad2 },
  { key: 'projects', label: '项目管理', icon: FolderKanban },
  { key: 'review', label: '点评队列', icon: BookOpenCheck },
];

const teacherModuleKeys = new Set(modules.map((item) => item.key));

const demoStudents = [
  { name: '小明同学', className: '七年级 1 班' },
  { name: '林可', className: '七年级 1 班' },
  { name: '周然', className: '八年级 3 班' },
];

const buildStudentReports = (submissions, gameResults, tasks) => {
  const studentMap = new Map();

  const ensureStudent = (name, className) => {
    const studentName = name || '未命名学生';
    const studentClass = className || '未填写班级';
    const id = `${studentClass}-${studentName}`;
    if (!studentMap.has(id)) {
      studentMap.set(id, {
        id,
        name: studentName,
        className: studentClass,
        submissions: [],
        games: [],
      });
    }
    return studentMap.get(id);
  };

  demoStudents.forEach((student) => ensureStudent(student.name, student.className));
  submissions.forEach((item) => ensureStudent(item.studentName, item.className).submissions.push(item));
  gameResults.forEach((item) => ensureStudent(item.studentName, item.className).games.push(item));

  return Array.from(studentMap.values()).map((student) => {
    const latestGame = student.games[0];
    const mistakeCount = student.games.reduce(
      (sum, item) => sum + (item.totalMistakes ?? (item.records?.reduce((recordSum, record) => recordSum + (record.mistakes?.length || 0), 0) || 0)),
      0,
    );
    const submissionScore = Math.min(40, student.submissions.length * 14);
    const gameScore = latestGame ? Math.round((latestGame.accuracy || 0) * 0.45) : 0;
    const taskScore = tasks.length ? Math.min(15, student.submissions.length * 5) : 8;
    const progress = Math.min(100, Math.max(18, submissionScore + gameScore + taskScore));
    const status = progress >= 80 ? '稳定领先' : progress >= 55 ? '正常推进' : '需要关注';
    const statusClass = progress >= 80 ? 'bg-emerald-100 text-ink/70' : progress >= 55 ? 'bg-blue-100 text-ink/70' : 'bg-amber-100 text-ink/70';

    return {
      ...student,
      latestGame,
      mistakeCount,
      progress,
      status,
      statusClass,
      submissionCount: student.submissions.length,
      summary: latestGame
        ? `最近游戏 ${latestGame.score} 分，正确率 ${latestGame.accuracy}%，累计错题 ${mistakeCount} 道。`
        : '暂未完成游戏，建议先安排一次基础闯关。',
      advice: mistakeCount > 0
        ? '建议先复盘游戏错题对应知识点，再布置 10 分钟针对性练习。'
        : '当前错误记录较少，可以安排更高阶的探究任务或项目输出。',
    };
  });
};

export default function TeacherPage({ tasks, resources, submissions, gameResults = [], initialModule = '', onAddTask, onDeleteTask }) {
  const [activeModule, setActiveModule] = useState(teacherModuleKeys.has(initialModule) ? initialModule : 'overview');
  const [task, setTask] = useState(emptyTask);
  const [files, setFiles] = useState([]);
  const [warning, setWarning] = useState('');

  const updateField = (field, value) => setTask((current) => ({ ...current, [field]: value }));

  useEffect(() => {
    const syncHashModule = () => {
      const hashModule = window.location.hash.replace('#', '');
      if (teacherModuleKeys.has(hashModule)) {
        setActiveModule(hashModule);
      }
    };

    syncHashModule();
    window.addEventListener('hashchange', syncHashModule);
    return () => window.removeEventListener('hashchange', syncHashModule);
  }, []);

  const handleFiles = (event) => {
    const picked = Array.from(event.target.files || []);
    setFiles(picked);
    setWarning(picked.map(getFileWarning).filter(Boolean)[0] || '');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!task.title.trim() || !task.description.trim()) return;

    const resourcePayload = await Promise.all(
      files.map(async (file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: await fileToDataUrl(file),
        createdAt: new Date().toISOString(),
      })),
    );

    onAddTask(
      {
        ...task,
        id: crypto.randomUUID(),
        title: task.title.trim(),
        description: task.description.trim(),
        requirements: task.requirements.trim(),
        resourceIds: resourcePayload.map((item) => item.id),
        createdAt: new Date().toISOString(),
      },
      resourcePayload,
    );
    setTask(emptyTask);
    setFiles([]);
    setWarning('');
    event.target.reset();
  };

  const renderModule = () => {
    if (activeModule === 'graph') return <StudentReportPanel submissions={submissions} gameResults={gameResults} tasks={tasks} />;
    if (activeModule === 'import') return <TeacherImportCenter />;
    if (activeModule === 'tasks') {
      return (
        <TaskPublisher
          task={task}
          tasks={tasks}
          resources={resources}
          warning={warning}
          onUpdate={updateField}
          onFiles={handleFiles}
          onSubmit={submit}
          onDeleteTask={onDeleteTask}
        />
      );
    }
    if (activeModule === 'game-results') return <GameResultsPanel gameResults={gameResults} />;
    if (activeModule === 'projects') return <ProjectManager />;
    if (activeModule === 'review') return <ReviewQueue submissions={submissions} />;
    return <TeacherOverview tasks={tasks} resources={resources} submissions={submissions} gameResults={gameResults} onOpenTasks={() => setActiveModule('tasks')} />;
  };
  const activeModuleIndex = Math.max(0, modules.findIndex((item) => item.key === activeModule));

  return (
    <main className="mx-auto min-h-[200vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-ink/60">Teacher Operating Desk</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink sm:text-5xl">老师工作台</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-ink/60">面向备课、图谱建设、任务发布、学习证据查看和班级点评的一体化教学端。</p>
        </div>
        <div className="rounded-2xl bg-white px-5 py-4 text-sm text-ink/70 shadow-glass">
          当前身份：李老师 · 3 个班级正在跟进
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
              const active = item.key === activeModule;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveModule(item.key)}
                  className={`relative z-10 flex h-11 items-center gap-3 rounded-md px-4 text-left text-sm font-medium transition-colors ${
                    active ? 'text-milk' : 'text-ink/70 hover:text-taupe'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 rounded-2xl bg-white p-5 text-sm leading-7 text-ink/70 shadow-glass">
            <p className="font-semibold text-ink">教学助手</p>
            <p className="mt-2">先导入资料生成图谱，再基于班级掌握度发布分层任务。</p>
          </div>
        </aside>

        <section className="min-w-0">{renderModule()}</section>
      </div>
    </main>
  );
}

function TeacherOverview({ tasks, resources, submissions, gameResults = [], onOpenTasks }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {teacherInsights.map((item) => {
          const Icon = item.icon;
          return (
            <GlassCard key={item.label} className="p-5">
              <Icon className="h-6 w-6 text-ink" />
              <p className="mt-4 text-sm text-ink/50">{item.label}</p>
              <p className="mt-2 text-4xl font-black text-ink">{item.value}</p>
              <p className="mt-3 text-sm text-ink/55">{item.hint}</p>
            </GlassCard>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <GlassCard className="p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-black text-ink">教学流程</h2>
              <p className="mt-2 text-sm text-ink/50">把 PDF 参考里的学生学习流程，转成老师可管理的教学闭环。</p>
            </div>
            <button type="button" onClick={onOpenTasks} className="btn-primary">
              <Plus className="h-4 w-4" />
              发布新任务
            </button>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {teacherWorkflow.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-muted text-ink">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-black text-ink/60">STEP {index + 1}</p>
                      <h3 className="mt-1 text-lg font-black text-ink">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink/55">{item.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <div className="space-y-5">
          <GlassCard className="p-6">
            <h3 className="text-xl font-black text-ink">平台数据</h3>
            <div className="mt-5 grid gap-3">
              {[
                ['已发布任务', tasks.length],
                ['资料库文件', resources.length],
                ['学生提交', submissions.length],
                ['游戏成绩', gameResults.length],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-md border border-line bg-white px-4 py-3">
                  <span className="text-sm text-ink/55">{label}</span>
                  <span className="text-xl font-black text-ink">{value}</span>
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <h3 className="text-xl font-black text-ink">今日提醒</h3>
            <div className="mt-4 space-y-3">
              {teacherReminders.map((item) => (
                <p key={item} className="rounded-md border border-line bg-white px-4 py-3 text-sm text-ink/65">{item}</p>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function StudentReportPanel({ submissions, gameResults, tasks }) {
  const students = buildStudentReports(submissions, gameResults, tasks);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const selectedStudent = students.find((item) => item.id === selectedStudentId) || students[0];

  useEffect(() => {
    if (!selectedStudentId && students[0]?.id) {
      setSelectedStudentId(students[0].id);
    }
  }, [selectedStudentId, students]);

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <GlassCard className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-black text-ink">学生学习报告</h2>
            <p className="mt-2 text-sm text-ink/50">按学生汇总作业、游戏成绩、错题数量和学习状态，生成可给家长或学生看的报告。</p>
          </div>
          <button type="button" className="btn-primary">
            <Sparkles className="h-4 w-4" />
            生成学生学习报告
          </button>
        </div>

        <div className="mt-6 grid gap-4">
          {students.map((student) => (
            <button
              key={student.id}
              type="button"
              onClick={() => setSelectedStudentId(student.id)}
              className={`rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 ${
                selectedStudent?.id === student.id ? 'border-line bg-muted shadow-lift' : 'border-line bg-white'
              }`}
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <span className="tag">{student.className}</span>
                    <span className={`rounded-md px-3 py-1 text-xs font-black ${student.statusClass}`}>{student.status}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-black text-ink">{student.name}</h3>
                  <p className="mt-2 text-sm text-ink/55">{student.summary}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-md bg-white px-4 py-3">
                    <p className="text-xs text-ink/45">进度</p>
                    <p className="mt-1 text-xl font-black text-ink">{student.progress}%</p>
                  </div>
                  <div className="rounded-md bg-white px-4 py-3">
                    <p className="text-xs text-ink/45">作业</p>
                    <p className="mt-1 text-xl font-black text-ink">{student.submissionCount}</p>
                  </div>
                  <div className="rounded-md bg-white px-4 py-3">
                    <p className="text-xs text-ink/45">错题</p>
                    <p className="mt-1 text-xl font-black text-ink">{student.mistakeCount}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 h-2 rounded-md bg-line">
                <div className="h-2 rounded-md bg-ink" style={{ width: `${student.progress}%` }} />
              </div>
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-black text-ink">报告预览</h3>
        {selectedStudent ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="text-sm text-ink/45">学生</p>
              <h4 className="mt-2 text-2xl font-black text-ink">{selectedStudent.name}</h4>
              <p className="mt-2 text-sm text-ink/55">{selectedStudent.className} · {selectedStudent.status}</p>
            </div>
            {[
              ['学习进度', `${selectedStudent.progress}%`],
              ['作业提交', `${selectedStudent.submissionCount} 份`],
              ['游戏成绩', selectedStudent.latestGame ? `${selectedStudent.latestGame.score} 分 / ${selectedStudent.latestGame.accuracy}%` : '暂无'],
              ['错题数量', `${selectedStudent.mistakeCount} 道`],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-md border border-line bg-white px-4 py-3">
                <span className="text-sm text-ink/55">{label}</span>
                <span className="font-black text-ink">{value}</span>
              </div>
            ))}
            <div className="rounded-2xl border border-line bg-muted p-4">
              <p className="text-sm font-black text-ink">自动建议</p>
              <p className="mt-2 text-sm leading-6 text-ink/70">{selectedStudent.advice}</p>
            </div>
            <button type="button" className="btn-primary w-full">
              <Download className="h-4 w-4" />
              导出报告
            </button>
          </div>
        ) : (
          <EmptyState title="暂无学生数据" description="学生提交作业或完成游戏后，这里会生成学习报告。" />
        )}
      </GlassCard>
    </div>
  );
}

function TeacherImportCenter() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadWarning, setUploadWarning] = useState('');

  const uploadFiles = async (event) => {
    const picked = Array.from(event.target.files || []);
    setUploadWarning(picked.map(getFileWarning).filter(Boolean)[0] || '');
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
    setUploadedFiles((current) => [...nextFiles, ...current]);
    event.target.value = '';
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <GlassCard className="p-6 sm:p-8">
        <h2 className="text-2xl font-black text-ink">导入教学资料</h2>
        <label className="mt-6 block cursor-pointer rounded-2xl border border-dashed border-line bg-white p-8 text-center transition hover:border-bronze/50 ">
          <CloudUpload className="mx-auto h-16 w-16 text-ink" />
          <p className="mt-4 text-xl font-black text-ink">点击上传讲义、教材页、课堂笔记或学生材料</p>
          <p className="mt-2 text-sm text-ink/50">支持 PDF、图片、Word、PPT、视频等文件。上传后会显示在下方资料列表。</p>
          <input
            type="file"
            multiple
            onChange={uploadFiles}
            className="sr-only"
            accept="image/*,video/*,.ppt,.pptx,.pdf,.doc,.docx,.xls,.xlsx,.txt,.md"
          />
          <span className="btn-primary mx-auto mt-6 inline-flex">
            <UploadCloud className="h-4 w-4" />
            选择文件
          </span>
        </label>
        {uploadWarning ? <p className="mt-4 rounded-md bg-muted px-4 py-3 text-sm text-ink/60">{uploadWarning}</p> : null}
        <div className="mt-6">
          <h3 className="text-xl font-black text-ink">已上传资料</h3>
          <div className="mt-4 grid gap-3">
            {uploadedFiles.length ? uploadedFiles.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => downloadDataUrl(file.dataUrl, file.name)}
                className="flex items-center justify-between gap-3 rounded-md border border-line bg-white px-4 py-3 text-left transition hover:border-bronze/50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black text-ink">{file.name}</span>
                  <span className="mt-1 block text-xs text-ink/45">{file.type} · {formatBytes(file.size)}</span>
                </span>
                <Download className="h-4 w-4 shrink-0 text-ink" />
              </button>
            )) : (
              <EmptyState title="还没有上传资料" description="点击上方区域选择文件，上传后会出现在这里。" />
            )}
          </div>
        </div>
      </GlassCard>
      <GlassCard className="p-6">
        <h3 className="text-xl font-black text-ink">生成预览</h3>
        <div className="mt-5 divide-y divide-line rounded-md border border-line bg-white">
          {[
            `已上传文件：${uploadedFiles.length} 个`,
            uploadedFiles[0] ? `最新资料：${uploadedFiles[0].name}` : '最新资料：暂无',
            '可生成内容：学生学习报告、任务建议、错题复盘',
          ].map((item) => (
            <p key={item} className="px-4 py-3 text-sm font-bold text-ink/65">{item}</p>
          ))}
        </div>
        <div className="mt-5 grid gap-3">
          {['生成学习报告', '生成任务建议', '分发给班级'].map((item) => (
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

function TaskPublisher({ task, tasks, resources, warning, onUpdate, onFiles, onSubmit, onDeleteTask }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.02fr_.98fr]">
      <GlassCard className="p-6 sm:p-8">
        <h2 className="text-2xl font-black text-ink">发布学科任务</h2>
        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field-label">
              学科
              <select value={task.subject} onChange={(event) => onUpdate('subject', event.target.value)} className="control mt-2">
                {SUBJECTS.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
            </label>
            <label className="field-label">
              输出形式
              <select value={task.outputType} onChange={(event) => onUpdate('outputType', event.target.value)} className="control mt-2">
                {OUTPUT_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="field-label">
            任务标题
            <input value={task.title} onChange={(event) => onUpdate('title', event.target.value)} className="control mt-2" placeholder="例如：用 AI 制作一份古诗词学习报告" required />
          </label>
          <label className="field-label">
            任务说明
            <textarea value={task.description} onChange={(event) => onUpdate('description', event.target.value)} className="control mt-2 min-h-28 resize-y" placeholder="说明任务背景、学习目标和完成方式" required />
          </label>
          <label className="field-label">
            作业要求
            <textarea value={task.requirements} onChange={(event) => onUpdate('requirements', event.target.value)} className="control mt-2 min-h-24 resize-y" placeholder="列出评分标准、文件格式、提交要点" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field-label">
              截止时间
              <input type="datetime-local" value={task.deadline} onChange={(event) => onUpdate('deadline', event.target.value)} className="control mt-2" />
            </label>
            <label className="field-label">
              参考资料文件
              <input type="file" multiple onChange={onFiles} className="file-control mt-2" />
            </label>
          </div>
          {warning ? <p className="rounded-md bg-muted px-4 py-3 text-sm text-ink/60">{warning}</p> : null}
          <button type="submit" className="btn-primary mt-2">
            <Plus className="h-4 w-4" />
            发布任务
          </button>
        </form>
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="text-2xl font-black text-ink">任务列表</h2>
        <div className="mt-5 space-y-4">
          {tasks.length ? (
            tasks.map((item) => {
              const taskResources = resources.filter((resource) => item.resourceIds?.includes(resource.id));
              return (
                <div key={item.id} className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="tag">{item.subject}</span>
                      <h3 className="mt-3 text-lg font-black text-ink">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink/60">{item.description}</p>
                      <p className="mt-3 text-xs text-ink/40">输出形式：{item.outputType}{item.deadline ? ` · 截止：${item.deadline.replace('T', ' ')}` : ''}</p>
                    </div>
                    <button type="button" onClick={() => onDeleteTask(item.id)} className="icon-danger" aria-label="删除任务">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {taskResources.length ? (
                    <div className="mt-4 space-y-2">
                      {taskResources.map((resource) => (
                        <button
                          key={resource.id}
                          type="button"
                          onClick={() => downloadDataUrl(resource.dataUrl, resource.name)}
                          className="flex w-full items-center justify-between gap-3 rounded-md border border-line bg-white px-4 py-3 text-left text-sm transition hover:border-bronze/50"
                        >
                          <span className="truncate text-ink/70">{resource.name}</span>
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink/60">
                            {formatBytes(resource.size)}
                            <Download className="h-4 w-4" />
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })
          ) : (
            <EmptyState title="还没有任务" description="发布第一个任务后，学生端会自动显示可提交的任务。" />
          )}
        </div>
      </GlassCard>
    </div>
  );
}

function GameResultsPanel({ gameResults }) {
  const averageScore = gameResults.length
    ? Math.round(gameResults.reduce((sum, item) => sum + item.score, 0) / gameResults.length)
    : 0;
  const fullStarCount = gameResults.filter((item) => item.stars >= item.totalStars).length;
  const averageAccuracy = gameResults.length
    ? Math.round(gameResults.reduce((sum, item) => sum + item.accuracy, 0) / gameResults.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ['成绩记录', gameResults.length, Gamepad2, 'text-ink/70'],
          ['平均分', averageScore, Trophy, 'text-ink/70'],
          ['满星人数', fullStarCount, Star, 'text-yellow-500'],
          ['平均正确率', `${averageAccuracy}%`, BarChart3, 'text-ink'],
        ].map(([label, value, Icon, color]) => (
          <GlassCard key={label} className="p-5">
            <Icon className={`h-6 w-6 ${color}`} />
            <p className="mt-4 text-sm text-ink/50">{label}</p>
            <p className="mt-2 text-4xl font-black text-ink">{value}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-black text-ink">游戏成绩</h2>
            <p className="mt-2 text-sm text-ink/50">学生在“物理闯关实验室”完成后，成绩会自动显示在这里。</p>
          </div>
          <span className="tag">物理闯关实验室</span>
        </div>

        <div className="mt-6 grid gap-4">
          {gameResults.length ? (
            gameResults.map((item) => (
              <div key={item.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <span className="tag">{item.className}</span>
                      <span className="tag">{item.subject}</span>
                    </div>
                    <h3 className="mt-4 text-xl font-black text-ink">{item.studentName}</h3>
                    <p className="mt-2 text-sm text-ink/50">
                      {item.gameTitle} · {new Date(item.finishedAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-md border border-line bg-white px-4 py-3">
                      <p className="text-xs text-ink/45">分数</p>
                      <p className="mt-1 text-2xl font-black text-ink">{item.score}</p>
                    </div>
                    <div className="rounded-md border border-line bg-white px-4 py-3">
                      <p className="text-xs text-ink/45">星星</p>
                      <p className="mt-1 text-2xl font-black text-ink">{item.stars}/{item.totalStars}</p>
                    </div>
                    <div className="rounded-md border border-line bg-white px-4 py-3">
                      <p className="text-xs text-ink/45">正确率</p>
                      <p className="mt-1 text-2xl font-black text-ink">{item.accuracy}%</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  <div className="rounded-md border border-line bg-white px-4 py-3">
                    <p className="text-xs text-ink/45">总尝试</p>
                    <p className="mt-1 text-xl font-black text-ink">{item.totalAttempts ?? item.records.reduce((sum, record) => sum + record.attempts, 0)} 次</p>
                  </div>
                  <div className="rounded-md border border-line bg-white px-4 py-3">
                    <p className="text-xs text-ink/45">错误次数</p>
                    <p className="mt-1 text-xl font-black text-ink">{item.totalMistakes ?? item.records.reduce((sum, record) => sum + (record.mistakes?.length || 0), 0)} 次</p>
                  </div>
                  <div className="rounded-md border border-line bg-white px-4 py-3">
                    <p className="text-xs text-ink/45">反馈重点</p>
                    <p className="mt-1 text-sm font-bold text-ink/70">
                      {(item.totalMistakes ?? item.records.reduce((sum, record) => sum + (record.mistakes?.length || 0), 0)) > 0 ? '已纳入学习报告' : '本次未记录错题'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-5">
                  {item.records.map((record, index) => (
                    <div key={`${item.id}-${record.title}`} className="rounded-md border border-line bg-white p-4">
                      <p className="text-xs font-black text-ink/60">第 {index + 1} 关</p>
                      <p className="mt-2 font-black text-ink">{record.title}</p>
                      <p className="mt-2 text-sm text-ink/50">
                        {record.score} 分 · {record.correct} 次正确 · 错 {record.mistakes?.length || 0} 次
                      </p>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn-secondary mt-5">
                  <Sparkles className="h-4 w-4" />
                  生成该学生学习报告
                </button>
              </div>
            ))
          ) : (
            <EmptyState title="还没有游戏成绩" description="学生完成物理闯关后，成绩会自动同步到老师端。" />
          )}
        </div>
      </GlassCard>
    </div>
  );
}

function ProjectManager() {
  const defaultProjects = [
    { title: '校园节能调研', className: '七年级 1 班', progress: 72, output: '调研报告 + 海报' },
    { title: '牛顿定律微课', className: '八年级 3 班', progress: 58, output: '视频讲解 + 实验记录' },
    { title: '历史人物知识库', className: '七年级 2 班', progress: 81, output: '卡片集 + 时间线' },
  ];
  const [projects, setProjects] = useState(defaultProjects);
  const [projectForm, setProjectForm] = useState({
    title: '',
    className: '',
    output: '',
    progress: 0,
  });

  const updateProjectField = (field, value) => {
    setProjectForm((current) => ({ ...current, [field]: value }));
  };

  const createProject = (event) => {
    event.preventDefault();
    if (!projectForm.title.trim() || !projectForm.className.trim() || !projectForm.output.trim()) return;
    setProjects((current) => [
      {
        title: projectForm.title.trim(),
        className: projectForm.className.trim(),
        output: projectForm.output.trim(),
        progress: Number(projectForm.progress) || 0,
      },
      ...current,
    ]);
    setProjectForm({ title: '', className: '', output: '', progress: 0 });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
      <GlassCard className="p-6">
        <h2 className="text-2xl font-black text-ink">新建项目</h2>
        <p className="mt-2 text-sm text-ink/50">创建后会直接进入项目列表，便于后续跟进班级进度。</p>
        <form onSubmit={createProject} className="mt-6 grid gap-4">
          <label className="field-label">
            项目名称
            <input
              value={projectForm.title}
              onChange={(event) => updateProjectField('title', event.target.value)}
              className="control mt-2"
              placeholder="例如：AI 物理实验报告"
              required
            />
          </label>
          <label className="field-label">
            班级
            <input
              value={projectForm.className}
              onChange={(event) => updateProjectField('className', event.target.value)}
              className="control mt-2"
              placeholder="例如：八年级 2 班"
              required
            />
          </label>
          <label className="field-label">
            成果形式
            <input
              value={projectForm.output}
              onChange={(event) => updateProjectField('output', event.target.value)}
              className="control mt-2"
              placeholder="例如：视频讲解 + 实验记录"
              required
            />
          </label>
          <label className="field-label">
            初始进度：{projectForm.progress}%
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={projectForm.progress}
              onChange={(event) => updateProjectField('progress', event.target.value)}
              className="mt-3 w-full accent-ink"
            />
          </label>
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" />
            新建项目
          </button>
        </form>
      </GlassCard>

      <GlassCard className="p-6">
        <div>
          <h2 className="text-2xl font-black text-ink">项目管理</h2>
          <p className="mt-2 text-sm text-ink/50">跟进跨学科项目、分组产出和阶段成果。</p>
        </div>
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          {projects.map((item) => (
            <div key={`${item.className}-${item.title}`} className="rounded-2xl border border-line bg-white p-5">
              <span className="tag">{item.className}</span>
              <h3 className="mt-4 text-xl font-black text-ink">{item.title}</h3>
              <p className="mt-3 text-sm text-ink/55">成果形式：{item.output}</p>
              <div className="mt-5 h-3 rounded-md bg-line">
                <div className="h-3 rounded-md bg-ink" style={{ width: `${item.progress}%` }} />
              </div>
              <p className="mt-3 text-sm font-bold text-ink">{item.progress}% 完成</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

function ReviewQueue({ submissions }) {
  const liveQueue = submissions.length
    ? submissions.map((item) => ({
        student: item.studentName,
        title: item.title,
        subject: item.subject,
        status: '待点评',
        score: '待定',
        file: item,
      }))
    : reviewQueue;

  return (
    <GlassCard className="p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-black text-ink">点评队列</h2>
          <p className="mt-2 text-sm text-ink/50">老师可以查看学生提交、给出等级和下一步建议。</p>
        </div>
        <button type="button" className="btn-secondary">
          <CheckCircle2 className="h-4 w-4" />
          批量标记已读
        </button>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {liveQueue.map((item) => (
          <div key={`${item.student}-${item.title}`} className="rounded-2xl border border-line bg-white p-5">
            {item.file ? <FilePreview file={item.file} compact /> : null}
            <div className={item.file ? 'mt-4' : ''}>
              <span className="tag">{item.subject}</span>
              <h3 className="mt-4 text-lg font-black text-ink">{item.title}</h3>
              <p className="mt-2 text-sm text-ink/50">{item.student} · {item.status} · 建议等级 {item.score}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button type="button" className="btn-secondary">写点评</button>
                <button type="button" className="btn-primary">发送反馈</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
