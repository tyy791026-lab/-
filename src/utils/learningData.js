import {
  BarChart3,
  Beaker,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Circle,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  History,
  Image,
  Lightbulb,
  Link,
  Network,
  NotebookPen,
  PlaySquare,
  Puzzle,
  Rocket,
  Sigma,
  Sparkles,
  Star,
  Target,
  Timer,
  Trophy,
  UploadCloud,
  UsersRound,
} from 'lucide-react';

export const subjectProgress = [
  { subject: '历史', mastered: 32, total: 45, color: 'text-orange-500', bg: 'bg-orange-50', icon: History },
  { subject: '地理', mastered: 28, total: 41, color: 'text-emerald-500', bg: 'bg-emerald-50', icon: Globe2 },
  { subject: '物理', mastered: 24, total: 38, color: 'text-blue-500', bg: 'bg-blue-50', icon: Sigma },
  { subject: '英语', mastered: 30, total: 40, color: 'text-violet-500', bg: 'bg-violet-50', icon: BookOpen },
  { subject: '化学', mastered: 21, total: 35, color: 'text-cyan-500', bg: 'bg-cyan-50', icon: FlaskConical },
];

export const weeklyTasks = [
  { subject: '历史', title: '秦朝的统一', detail: '学习并完成知识点测验', status: '进行中', due: '05-25', icon: History },
  { subject: '地理', title: '气候类型与分布', detail: '完成思维导图绘制', status: '进行中', due: '05-25', icon: Globe2 },
  { subject: '物理', title: '牛顿第一定律', detail: '完成课堂笔记整理', status: '待开始', due: '05-26', icon: Sigma },
  { subject: '英语', title: 'Unit 5 词汇学习', detail: '学习新单词并完成练习', status: '待开始', due: '05-27', icon: BookOpen },
];

export const learningRecords = [
  { time: '今天 10:30', title: '学习了《秦朝的统一》', subject: '历史', status: '已完成', duration: '32 分钟', note: '了解秦朝统一六国的过程、措施及其历史意义。', icon: History },
  { time: '今天 09:15', title: '完成思维导图《世界气候类型》', subject: '地理', status: '已完成', duration: '28 分钟', note: '绘制了世界主要气候类型的分布与特征。', icon: Globe2 },
  { time: '昨天 16:45', title: '观看视频《牛顿第一定律》', subject: '物理', status: '已完成', duration: '24 分钟', note: '理解惯性定律的内容和生活中的应用实例。', icon: Sigma },
  { time: '昨天 15:20', title: '完成练习《Unit 5 单词练习》', subject: '英语', status: '待巩固', duration: '18 分钟', note: '完成重点单词拼写与选择练习。', icon: BookOpen },
  { time: '05-20 20:10', title: '学习了《物质的量浓度》', subject: '化学', status: '已完成', duration: '27 分钟', note: '掌握浓度的概念、公式及测量方法。', icon: FlaskConical },
];

export const importSources = [
  { title: 'PDF 讲义', description: '从 PDF 文件中提取知识点与结构', example: '数学课堂讲义.pdf', icon: FileText },
  { title: '导图图片', description: '识别结构与层级，生成可编辑图谱', example: '思维导图.png', icon: Image },
  { title: '课堂笔记', description: '粘贴或上传笔记，整理重点内容', example: '第 5 章笔记.txt', icon: NotebookPen },
  { title: '视频链接', description: '提取视频中的知识点与任务线索', example: 'bilibili.com/...', icon: PlaySquare },
];

export const graphBranches = [
  {
    name: '力学',
    icon: Target,
    color: 'bg-blue-500',
    nodes: [
      { label: '长度和时间的测量', state: 'done' },
      { label: '运动和力', state: 'learning' },
      { label: '牛顿第一定律', state: 'learning' },
      { label: '二力平衡', state: 'weak' },
    ],
  },
  {
    name: '声学',
    icon: Brain,
    color: 'bg-emerald-500',
    nodes: [
      { label: '声音的产生与传播', state: 'done' },
      { label: '声音的特性', state: 'learning' },
      { label: '声的利用', state: 'new' },
    ],
  },
  {
    name: '光学',
    icon: Lightbulb,
    color: 'bg-violet-500',
    nodes: [
      { label: '光的直线传播', state: 'done' },
      { label: '光的反射', state: 'learning' },
      { label: '平面镜成像', state: 'weak' },
      { label: '光的折射', state: 'new' },
    ],
  },
  {
    name: '热学',
    icon: Beaker,
    color: 'bg-orange-500',
    nodes: [
      { label: '温度与温度计', state: 'done' },
      { label: '物态变化', state: 'learning' },
      { label: '热量与比热容', state: 'weak' },
    ],
  },
  {
    name: '电学',
    icon: Sparkles,
    color: 'bg-cyan-500',
    nodes: [
      { label: '电荷与电流', state: 'done' },
      { label: '电压与电阻', state: 'learning' },
      { label: '欧姆定律', state: 'weak' },
      { label: '家庭电路', state: 'new' },
    ],
  },
];

export const studentProjects = [
  { title: '气候类型可视化图谱', subject: '地理', progress: 82, members: '个人项目', next: '补充温带海洋性气候例子' },
  { title: '牛顿第一定律动画讲解', subject: '物理', progress: 55, members: '3 人协作', next: '完善实验结论与旁白' },
  { title: 'Unit 5 单词记忆卡', subject: '英语', progress: 68, members: '个人项目', next: '复习易错词并导出卡片' },
];

export const teacherInsights = [
  { label: '班级完成率', value: '78%', hint: '较上周 +12%', icon: CheckCircle2 },
  { label: '待批阅提交', value: '16', hint: '其中 5 份需要重点反馈', icon: FileText },
  { label: '薄弱知识点', value: '9', hint: '集中在力学与英语词汇', icon: Target },
  { label: 'AI 提问次数', value: '128', hint: '本周学生共解决 93 个问题', icon: Sparkles },
];

export const classGroups = [
  { name: '七年级 1 班', students: 42, complete: 84, active: 37 },
  { name: '七年级 2 班', students: 40, complete: 76, active: 34 },
  { name: '八年级 3 班', students: 45, complete: 69, active: 38 },
];

export const reviewQueue = [
  { student: '小明', title: '牛顿第一定律学习报告', subject: '物理', status: '待点评', score: 'A-' },
  { student: '李可', title: '世界气候类型思维导图', subject: '地理', status: '已点评', score: 'A' },
  { student: '周然', title: 'Unit 5 词汇练习', subject: '英语', status: '需订正', score: 'B+' },
];

export const teacherWorkflow = [
  { title: '导入教材或讲义', description: '上传 PDF、图片、笔记或视频链接，AI 提取知识结构。', icon: UploadCloud },
  { title: '生成知识图谱', description: '按年级、学科、单元沉淀可追踪的知识点网络。', icon: Network },
  { title: '生成分层任务', description: '按掌握度生成基础、提升、探究三类任务。', icon: CalendarCheck },
  { title: '查看学习证据', description: '汇总提交、记录、项目和错题，辅助点评。', icon: BarChart3 },
];

export const achievements = [
  { title: '坚持不懈', detail: '连续学习 7 天', icon: Trophy },
  { title: '求知若渴', detail: '本周新增 20+ 知识点', icon: Star },
  { title: '思维达人', detail: '完成 5 张思维导图', icon: Puzzle },
];

export const stateStyles = {
  done: { label: '已掌握', icon: CheckCircle2, className: 'border-emerald-200 bg-emerald-50 text-emerald-600' },
  learning: { label: '学习中', icon: Circle, className: 'border-blue-200 bg-blue-50 text-blue-600' },
  weak: { label: '未掌握', icon: Circle, className: 'border-rose-200 bg-rose-50 text-rose-600' },
  new: { label: '未学习', icon: Circle, className: 'border-slate-200 bg-slate-50 text-slate-500' },
};

export const studyStats = [
  { label: '学习时长', value: '120', suffix: '分钟', icon: Timer },
  { label: '完成任务', value: '18', suffix: '个', icon: CheckCircle2 },
  { label: '掌握度', value: '86%', suffix: '', icon: Star },
  { label: '新知识点', value: '5', suffix: '个', icon: Rocket },
];

export const studentReminders = [
  '14:40 英语课后有词汇小测',
  '20:00 记得完成听力训练',
  '明天整理牛顿第一定律错题',
];

export const teacherReminders = [
  '今天 16:00 前查看物理任务提交',
  '明天发布 Unit 5 词汇巩固任务',
  '本周五导出七年级学习报告',
];

export const moduleCopy = {
  overview: '看整体进度与当天优先事项',
  graph: '查看知识点关系和掌握状态',
  showcase: '查看同学上传的作业作品',
  import: '导入资料并生成结构化内容',
  tasks: '安排、完成和追踪学习任务',
  records: '沉淀每一次学习证据',
  projects: '管理项目作品与阶段产出',
};
