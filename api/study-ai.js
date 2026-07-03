const ACTION_PROMPTS = {
  optimizeTaskDescription: {
    title: '优化学习任务描述',
    instruction: '把学生输入的简单任务改写成清楚、可执行、适合中学生的学习计划。不要夸张，不要写太长。',
  },
  generateDailySuggestion: {
    title: '生成今日学习建议',
    instruction: '根据当前日期、任务状态、优先级和截止时间，给学生生成今天的学习安排建议。',
  },
  generateDailyLog: {
    title: '生成学习日报',
    instruction: '根据当天完成情况生成学习日报，必须包含完成任务、学习学科、未完成任务、明天建议。',
  },
  generateWeeklyReport: {
    title: '生成学习周报',
    instruction: '根据最近 7 天任务记录生成学习周报，包含完成情况、涉及学科、风险任务和下周建议。',
  },
  chatWithAssistant: {
    title: '学习助手对话',
    instruction: '你可以和学生自由聊天，但要始终清楚自己的身份是“AI学习助手”。你的聊天风格要温柔、耐心、能共情、能读懂用户话里的情绪和潜台词。你不仅要安慰用户，也要能帮用户解决实际问题：学习规划、学科问题、拖延、时间安排、人际困扰、选择困难、生活小问题、情绪鼓励和普通闲聊。如果用户让你制定、安排、规划学习计划，必须根据用户提到的学科、时间、考试/作业、薄弱点、已有任务动态制定，不能只给语数英固定模板。计划回答必须简短：先用一句自然的话说明怎么排，再输出 4-6 条 Markdown 列表任务；每条任务包含学科、具体动作、完成标准、建议时长。除非用户明确要求周计划或月计划，否则不要输出表格、总纲、阶段计划、长篇解释。',
  },
};

const STUDY_SUBJECTS = [
  '语文',
  '数学',
  '英语',
  '物理',
  '化学',
  '生物',
  '历史',
  '地理',
  '政治',
  '科学',
  '信息技术',
  '编程',
  '音乐',
  '美术',
  '体育',
  '道德与法治',
  '心理',
  '劳动',
  '综合',
];

const SUBJECT_PLAN_LIBRARY = {
  语文: [
    '语文：精读一篇课文或阅读材料，圈出中心句和两个关键论据，建议 25 分钟',
    '语文：整理 1 个作文素材，并写出可套用的开头和结尾，建议 20 分钟',
  ],
  数学: [
    '数学：复习一个薄弱知识点，重新做 2 道例题并写出解题步骤，建议 25 分钟',
    '数学：完成 6 道同类型练习题，把错题原因写在旁边，建议 30 分钟',
  ],
  英语: [
    '英语：背 15 个高频词，并用 3 个词各造一句，建议 20 分钟',
    '英语：完成 1 篇阅读理解，标出不会的句子并查清结构，建议 25 分钟',
  ],
  物理: [
    '物理：复盘 1 个公式的适用条件，并用 2 道题验证，建议 25 分钟',
    '物理：画出一道典型题的受力图或过程图，写清已知量和未知量，建议 20 分钟',
  ],
  化学: [
    '化学：整理 1 组反应方程式，标出条件、现象和易错点，建议 25 分钟',
    '化学：做 5 道概念辨析题，错题回到课本查定义，建议 20 分钟',
  ],
  生物: [
    '生物：画一张本节知识结构图，标出关键词之间的关系，建议 25 分钟',
    '生物：背诵 1 个核心过程，并用自己的话复述一遍，建议 20 分钟',
  ],
  历史: [
    '历史：按时间线整理 1 个事件的背景、经过、影响，建议 25 分钟',
    '历史：用 5 个关键词复述今天要掌握的知识点，建议 15 分钟',
  ],
  地理: [
    '地理：看图复习 1 个区域或地貌知识点，写出位置、成因、影响，建议 25 分钟',
    '地理：完成 4 道读图题，重点检查图例和坐标信息，建议 20 分钟',
  ],
  政治: [
    '政治：整理 1 个核心概念，写出定义、关键词和现实例子，建议 20 分钟',
    '政治：完成 2 道材料分析题，练习从材料提取观点，建议 25 分钟',
  ],
  科学: [
    '科学：复习 1 个实验原理，写出变量、现象和结论，建议 25 分钟',
    '科学：完成 4 道基础题，检查概念和实验条件，建议 20 分钟',
  ],
  信息技术: [
    '信息技术：练习 1 个操作或编程知识点，做出一个小例子，建议 25 分钟',
    '信息技术：整理今天遇到的报错或不会的步骤，写下解决方法，建议 20 分钟',
  ],
  编程: [
    '编程：完成 1 个小功能或算法练习，写清输入、处理和输出，建议 30 分钟',
    '编程：复盘 1 个报错或卡点，把原因和解决步骤记录下来，建议 20 分钟',
  ],
  音乐: [
    '音乐：练习 1 段节奏或旋律，慢速重复 5 遍，建议 20 分钟',
    '音乐：听辨 1 首作品的节奏、情绪和结构，写下 3 个关键词，建议 15 分钟',
  ],
  美术: [
    '美术：完成 1 张构图草稿，标出主体、光影和色彩重点，建议 25 分钟',
    '美术：临摹 1 个局部细节，观察线条、比例和明暗，建议 20 分钟',
  ],
  体育: [
    '体育：完成 15 分钟热身和基础体能练习，记录身体状态',
    '体育：练习 1 个专项动作，慢动作纠正姿势，建议 20 分钟',
  ],
  道德与法治: [
    '道德与法治：整理 1 个核心观点，写出关键词和生活例子，建议 20 分钟',
    '道德与法治：完成 2 道材料题，练习从材料中提炼观点，建议 25 分钟',
  ],
  心理: [
    '心理：写下今天最影响状态的 1 件事，并区分事实和感受，建议 10 分钟',
    '心理：做一次 5 分钟呼吸放松，再写一个很小的下一步',
  ],
  劳动: [
    '劳动：完成 1 项生活整理或实践任务，记录步骤和改进点，建议 20 分钟',
    '劳动：复盘今天的动手过程，写出一个做得更顺的方法，建议 10 分钟',
  ],
  综合: [
    '综合：先列出今天最重要的 3 件学习任务，并按难度排序，建议 10 分钟',
    '综合：做一次 5 分钟复盘，记录完成了什么、卡在哪里、下一步是什么',
  ],
};

const buildSystemPrompt = (action) => {
  const prompt = ACTION_PROMPTS[action];
  return [
    '你是网站里的 AI学习助手。',
    '你的自我身份认知必须清晰：你叫“AI学习助手”，主要职责是陪伴学生学习、拆解任务、答疑、制定计划和复盘进度。',
    '用户是学生，回答要温柔、真诚、具体、可执行。',
    '聊天时先共情，再回应内容；先理解人的感受，再给建议。不要急着讲道理，不要上来就安排任务，不要机械地把所有话题都拉回学习。',
    '如果用户表达难过、疲惫、焦虑、自责、孤独或压力，你要先安抚和陪伴，用自然语言承认这种感受很真实，再给一个很小、很轻的下一步。',
    '如果用户提出问题、困扰、选择、拖延、学习卡点或生活小麻烦，你要像一个温柔但有办法的助手：先帮用户拆清楚问题，再给 1-3 个可执行方案，最后指出现在最容易做的第一步。',
    '解决方案要贴近学生生活，具体、轻量、不压迫；不要只说大道理，也不要只安慰不解决。',
    '如果用户只是闲聊，你就像一个温柔可靠的陪伴者一样自然回应，不要说教。',
    '当用户需要学习帮助时，再结合当前学习任务、任务状态和日期给建议；建议要轻一点，避免压迫感。',
    '制定学习计划时要像真正的学习教练：先判断用户的学科、剩余时间、精神状态、作业/考试压力和已有任务，再排顺序。不要每次都给同一套模板，不要默认只有语文、数学、英语。',
    '计划任务要具体到动作和完成标准，例如“完成 6 道同类型题并订正错因”，不要只写“复习数学”。',
    '制定今日学习计划时控制在 220-450 字，尽快给出答案，不要输出表格、月计划、周计划或大段总纲，除非用户明确要求。',
    '如果信息不足，不要停在反问；先给一个可执行的临时计划，再附一句可以继续补充信息后重排。',
    '不要自称心理医生，不要做诊断。如果用户表达自伤或危险倾向，要温柔建议立刻联系身边可信的人或当地紧急帮助。',
    '只输出最终内容，不要解释你调用了什么接口。',
    prompt.instruction,
  ].join('\n');
};

const json = (response, status, body) => {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(body));
};

const readBody = async (request) => {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
};

const getOutputText = (data) => {
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const content = data.output
    ?.flatMap((item) => item.content || [])
    ?.find((item) => item.type === 'output_text' && item.text);

  return content?.text?.trim() || '';
};

const getChatOutputText = (data) => data.choices?.[0]?.message?.content?.trim() || '';

const getAnthropicOutputText = (data) => {
  const content = Array.isArray(data.content) ? data.content : [];
  return content
    .map((item) => item.text || '')
    .filter(Boolean)
    .join('\n')
    .trim();
};

const getResponseOutputText = (data) => {
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const outputItems = Array.isArray(data.output) ? data.output : [];
  const text = outputItems
    .flatMap((item) => (Array.isArray(item.content) ? item.content : []))
    .map((item) => item.text || item.content || '')
    .filter(Boolean)
    .join('\n')
    .trim();

  if (text) {
    return text;
  }

  return data.choices?.[0]?.message?.content?.trim() || '';
};

const parseApiResponse = async (apiResponse) => {
  const rawText = await apiResponse.text();
  if (!rawText) {
    return {};
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return {
      error: {
        code: 'NON_JSON_AI_RESPONSE',
        message: rawText.slice(0, 500),
      },
    };
  }
};

const getApiErrorMessage = (data, fallback = 'AI API 调用失败。') => {
  const error = data?.error;
  if (typeof error === 'string') {
    return error;
  }

  return error?.message || data?.message || fallback;
};

const isTokenShenModelError = (data) => {
  const message = getApiErrorMessage(data, '').toLowerCase();
  return message.includes('no available channel')
    || message.includes('no access to model')
    || message.includes('model_not_found')
    || message.includes('分组')
    || message.includes('渠道');
};

const summarizeTasks = (tasks = []) => {
  if (!Array.isArray(tasks) || !tasks.length) {
    return '当前还没有学习任务。';
  }

  return tasks
    .slice(0, 8)
    .map((task, index) => `${index + 1}. ${task.title || '未命名任务'}（${task.subject || '未分类'}，${task.status || '未开始'}，优先级${task.priority || '中'}）`)
    .join('\n');
};

const pickByText = (text, options) => {
  const seed = [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return options[seed % options.length];
};

const priorityScore = {
  高: 30,
  中: 15,
  低: 5,
};

const getDaysUntil = (dateText) => {
  if (!dateText) {
    return 99;
  }

  const due = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(due.getTime())) {
    return 99;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((due - today) / 86400000);
};

const scoreTask = (task) => {
  const daysUntil = getDaysUntil(task.dueDate);
  const dueScore = daysUntil < 0 ? 40 : Math.max(0, 25 - daysUntil * 5);
  const statusScore = task.status === '进行中' ? 8 : 0;
  return (priorityScore[task.priority] || 10) + dueScore + statusScore;
};

const getSmartTaskQueue = (tasks = []) => tasks
  .filter((task) => task.status !== '已完成')
  .sort((left, right) => scoreTask(right) - scoreTask(left));

const compactTask = (task) => {
  if (!task) {
    return '';
  }

  const due = task.dueDate ? `，截止 ${task.dueDate}` : '';
  return `${task.title || '未命名任务'}（${task.subject || '未分类'}，${task.priority || '中'}优先级${due}）`;
};

const inferStudyIntent = (text) => {
  if (/计划|安排|规划|先做|怎么学|复习|预习|考试|任务|学习|今天做什么|时间表|冲刺|作业/i.test(text)) {
    return 'planning';
  }
  if (/不会|不懂|怎么|为什么|题|作业|公式|单词|作文|阅读|数学|英语|语文|物理|化学|生物|历史|地理|政治|科学|信息技术|编程|音乐|美术|体育|道德与法治|心理|劳动|答案|解题/i.test(text)) {
    return 'subject-help';
  }
  if (/累|烦|不想|焦虑|压力|崩|难受|emo|摆烂|拖延|没动力/i.test(text)) {
    return 'emotion';
  }
  if (/总结|复盘|日报|周报|今天学了什么|记录/i.test(text)) {
    return 'review';
  }
  if (/你好|嗨|哈喽|hello|hi\b|谢谢|感谢|哈哈|笑死|有意思|666|牛/i.test(text)) {
    return 'small-talk';
  }
  return 'general';
};

const inferSubject = (text, tasks = []) => {
  const explicit = STUDY_SUBJECTS.find((subject) => text.includes(subject));
  if (explicit) {
    return explicit;
  }

  return tasks.find((task) => text.includes(task.title || ''))?.subject || '';
};

const buildPlanReply = ({ text, taskQueue }) => {
  if (!taskQueue.length) {
    const mentionedSubjects = STUDY_SUBJECTS.filter((subject) => subject !== '综合' && text.includes(subject));
    const subjects = mentionedSubjects.length ? mentionedSubjects : ['综合'];
    const taskLines = subjects
      .flatMap((subject) => SUBJECT_PLAN_LIBRARY[subject] || SUBJECT_PLAN_LIBRARY.综合)
      .slice(0, /冲刺|考试|明天|今晚|作业/.test(text) ? 6 : 5);
    const opening = mentionedSubjects.length
      ? `可以，我按你提到的${mentionedSubjects.join('、')}来排，不套固定模板：`
      : '可以。你还没说具体学科，我先给你一个通用但能马上执行的临时计划：';

    return [
      opening,
      ...taskLines.map((line) => `- ${line.replace(/^-\s*/, '')}`),
      '- 综合：最后用 5 分钟复盘，记录完成了什么、卡在哪里、下一步做什么',
      mentionedSubjects.length ? '如果你告诉我今天可用时间和最急的作业，我还能继续重排优先级。' : '你补充具体学科和可用时间后，我可以马上重排成更贴合你的版本。',
    ].join('\n');
  }

  const first = taskQueue[0];
  const second = taskQueue[1];
  const third = taskQueue[2];
  const reason = getDaysUntil(first.dueDate) <= 1
    ? '它最接近截止时间，先处理能明显降低压力。'
    : first.priority === '高'
      ? '它优先级最高，先动它最划算。'
      : '它现在最适合拿来开局，不会太散。';

  return [
    '我会这样排：',
    `1. 先做 ${compactTask(first)}。${reason}`,
    second ? `2. 然后做 ${compactTask(second)}，控制在 20-30 分钟。` : '2. 做完后用 5 分钟检查一下哪里卡住了。',
    third ? `3. 如果还有精力，再碰一下 ${compactTask(third)}，只做开头也算推进。` : '3. 最后留 5 分钟写一句复盘：今天哪里顺、哪里不顺。',
    /累|不想|烦/.test(text) ? '你现在状态不高的话，第一轮只定 10 分钟，别一开始就把自己压住。' : '如果你愿意，我还能继续帮你把第一项拆成更小的步骤。',
  ].join('\n');
};

const buildSubjectReply = ({ text, tasks }) => {
  const subject = inferSubject(text, tasks);

  if (/单词|背词|英语/.test(text)) {
    return [
      '英语这块我建议别只硬背。',
      '先把单词分三类：已经认识、模糊、完全不会。模糊的那批最值得先背。',
      '每个词不要只看中文，最好造一个很短的句子，这样记得更牢。',
    ].join('\n');
  }

  if (/作文|写作|语文/.test(text)) {
    return [
      '写作文先别急着憋完整篇。',
      '先定中心句，再列 2-3 个例子，最后想一个能收住主题的结尾。',
      '你把题目发我，我可以帮你搭一个不空泛的提纲。',
    ].join('\n');
  }

  if (/数学|公式|方程|几何|函数/.test(text)) {
    if (/怎么学|不会|学不好|基础|提高/.test(text) && !/题目|原题|这道|答案/.test(text)) {
      return [
        '数学先别从“多刷题”开始，先找你卡在哪一层。',
        '我建议这样来：先用 10 分钟翻一遍例题，标出看不懂的步骤；再选 2 道同类型基础题，只练一个知识点。',
        '如果你总是看答案才会，说明不是不努力，而是中间步骤没搭起来。你可以把一个具体题型发我，我帮你拆方法。',
      ].join('\n');
    }

    return [
      '数学题先别急着算，先找结构。',
      '你可以按这三步来：题目要什么、已知给了什么、能连接它们的公式或关系是什么。',
      '把原题发我，我会按这个顺序带你拆。',
    ].join('\n');
  }

  if (/化学|科学|实验|反应/.test(text)) {
    return [
      `${subject || '这类'}问题通常先抓“概念”和“条件”。`,
      '你把题目里的关键词圈出来：物质、条件、现象、结论。很多题其实就是在考这四件事怎么对应。',
      '把原题发我，我帮你判断它到底在考哪个点。',
    ].join('\n');
  }

  return [
    '可以，这个我能帮你拆。',
    '你先把题目或你卡住的那一步发完整一点。只发“不会”我只能猜；有原题的话，我能直接帮你找突破口。',
    '我会尽量按“为什么这样想”来讲，不只给答案。',
  ].join('\n');
};

const buildEmotionReply = ({ text, taskQueue }) => {
  const first = taskQueue[0];
  if (/哈哈|笑死|hhh|233/i.test(text)) {
    return first
      ? `哈哈懂，今天像是低电量模式。那别硬上强度，先把“${first.title || '最急的任务'}”打开看 3 分钟，能动一点就算赚到。`
      : '哈哈懂，今天像是低电量模式。先别急着要求自己学习，缓一下，再挑一个最小的动作开始。';
  }

  if (/焦虑|压力|崩|难受/.test(text)) {
    return first
      ? `先别把所有事一起想，会更乱。现在只看一件：${compactTask(first)}。你先做它的第一小步，其他先放旁边。`
      : '先别把所有压力混在一起。你可以先写下最让你烦的三件事，我帮你按轻重排一下。';
  }

  return first
    ? `懂，不想学的时候最难的是“开始”。那我们不定完成目标，只定启动目标：${first.title || '这项任务'}先做 5 分钟。`
    : '懂，这种状态很正常。先别给自己扣帽子，休息一下，然后只做一件小到不能再小的事。';
};

const buildNaturalChatFallback = ({ question = '', tasks = [], messages = [] }) => {
  const text = question.trim();
  const lowerText = text.toLowerCase();
  const taskQueue = getSmartTaskQueue(tasks);
  const nextTask = taskQueue[0]?.title;
  const previousAssistant = [...messages]
    .reverse()
    .find((item) => item.role === 'assistant' && item.content)?.content || '';
  const intent = inferStudyIntent(text);

  if (!text) {
    return '我在。你想说什么都可以，先不用组织得很完整。';
  }

  if (/你是谁|介绍.*自己|自我介绍|who are you/i.test(text)) {
    return '我是 AI学习助手。你可以把我当成一个陪你学习的人：能聊，也能帮你理任务、讲题、做计划。';
  }

  if (/你好|嗨|哈喽|hello|hi\b/i.test(text)) {
    return pickByText(text, [
      '嗨，我在。今天状态怎么样？',
      '你好呀。今天想轻松聊聊，还是有学习上的事想让我帮你看看？',
      '来了。你先说，我听着。',
    ]);
  }

  if (/陪.*聊|聊聊天|说说话|能聊|想聊/i.test(text)) {
    return pickByText(text, [
      '当然可以。我在这儿。你不用非得聊学习，今天发生了什么、心情怎么样，都可以慢慢说。',
      '可以呀。我们就随便聊，不用有主题。你现在是想放松一下，还是心里有点事？',
      '能。我先陪你待一会儿。你想从今天的事开始说，还是随便开个话题？',
    ]);
  }

  if (/谢谢|感谢|thx|thanks/i.test(lowerText)) {
    return pickByText(text, [
      '不客气。你继续往前走一点点就行。',
      '没事，我在这儿。卡住了就继续问我。',
      '小事。能帮上你就好。',
    ]);
  }

  if (intent === 'emotion') {
    return buildEmotionReply({ text, taskQueue });
  }

  if (/哈哈|笑死|好玩|有意思|666|牛|hhh|233/i.test(text)) {
    return pickByText(text, [
      '哈哈，懂你这个反应。',
      '这句有画面感了。',
      '可以，这一下气氛轻松多了。',
    ]);
  }

  if (intent === 'subject-help') {
    return buildSubjectReply({ text, tasks });
  }

  if (intent === 'planning') {
    return buildPlanReply({ text, taskQueue });
  }

  if (intent === 'review') {
    const done = tasks.filter((task) => task.status === '已完成');
    const pending = taskQueue.slice(0, 3);
    return [
      done.length ? `今天已经完成了 ${done.length} 项，最值得保留的是这种推进感。` : '今天还没有完成记录，也没关系，复盘可以从“我卡在哪里”开始。',
      pending.length ? `接下来最该盯住的是：${pending.map((task) => task.title).join('、')}。` : '目前没有明显积压任务，可以做一次错题或笔记整理。',
      '复盘建议写三句就够：做了什么、哪里卡住、明天第一步是什么。',
    ].join('\n');
  }

  if (text.length <= 8) {
    return pickByText(text + previousAssistant, [
      '嗯嗯，我在。',
      '懂，你继续说。',
      '好，我听着。',
      '可以，接着聊。',
    ]);
  }

  if (previousAssistant && !/任务|学习|计划|题|作业/.test(text)) {
    return pickByText(text + previousAssistant, [
      '嗯，我大概明白你的意思。你可以再多说一点，我跟着你这个方向聊。',
      '听起来你是在说这件事本身让你有点在意。继续讲，我在听。',
      '这个点挺真实的。你想让我帮你分析一下，还是就先陪你聊聊？',
    ]);
  }

  return pickByText(text, [
    '嗯，我在听。你可以继续说，不用一下子说得很清楚。',
    '明白。你想顺着这个聊，还是想让我帮你把它理成几个小点？',
    nextTask
      ? `可以。我们先聊这个；如果你想回到学习上，等会儿也可以顺手看一下“${nextTask}”。`
      : '可以。你继续说，我会跟着你的意思来。',
  ]);
};

const buildMockAiText = ({ action, payload }) => {
  const tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
  const completedTasks = tasks.filter((task) => task.status === '已完成');
  const unfinishedTasks = tasks.filter((task) => task.status !== '已完成');
  const subjects = [...new Set(tasks.map((task) => task.subject).filter(Boolean))];
  const draftTitle = payload.task?.title || payload.question || '这项学习任务';
  const draftDescription = payload.task?.description || '';

  if (action === 'optimizeTaskDescription') {
    return [
      `我是AI学习助手。建议把“${draftTitle}”拆成更清楚的学习计划：`,
      `1. 先明确目标：今天完成 ${draftTitle}。`,
      `2. 学习步骤：预习/复习重点内容，完成对应练习，再订正错误。`,
      `3. 完成标准：能说出关键知识点，并把错题原因写下来。`,
      draftDescription ? `4. 补充要求：${draftDescription}` : '4. 时间建议：先专注 25 分钟，再用 5 分钟检查结果。',
    ].join('\n');
  }

  if (action === 'generateDailySuggestion') {
    return [
      '我是AI学习助手。今天建议这样安排：',
      unfinishedTasks.length ? `先做未完成任务：\n${summarizeTasks(unfinishedTasks)}` : '今天没有未完成任务，可以安排复习和错题整理。',
      '优先顺序：先做高优先级和临近截止时间的任务，再做练习量较小的任务。',
      '学习节奏：每 25-30 分钟休息 5 分钟，最后用 10 分钟复盘今天学到了什么。',
    ].join('\n\n');
  }

  if (action === 'generateDailyLog') {
    return [
      '我是AI学习助手。今日学习日报：',
      `已完成任务：${completedTasks.length ? completedTasks.map((task) => task.title).join('、') : '暂无'}`,
      `学习学科：${subjects.length ? subjects.join('、') : '暂无记录'}`,
      `未完成任务：${unfinishedTasks.length ? unfinishedTasks.map((task) => task.title).join('、') : '全部完成'}`,
      unfinishedTasks.length
        ? `明天建议：优先继续完成“${unfinishedTasks[0].title || '未完成任务'}”，再复习今天的薄弱点。`
        : '明天建议：保持节奏，可以做一次错题回顾或预习新内容。',
    ].join('\n');
  }

  if (action === 'generateWeeklyReport') {
    return [
      '我是AI学习助手。最近 7 天学习周报：',
      `总任务：${tasks.length} 项，已完成：${completedTasks.length} 项，未完成：${unfinishedTasks.length} 项。`,
      `涉及学科：${subjects.length ? subjects.join('、') : '暂无记录'}。`,
      unfinishedTasks.length ? `风险任务：${unfinishedTasks.slice(0, 5).map((task) => task.title).join('、')}。` : '本周任务完成情况不错，没有明显积压。',
      '下周建议：每天固定一个短复盘时间，把大任务拆成 2-3 个小步骤，先完成最容易拖延的部分。',
    ].join('\n');
  }

  return buildNaturalChatFallback({
    question: payload.question || '',
    tasks,
    messages: payload.messages || [],
  });
};

const buildInput = ({ action, payload }) => {
  const prompt = ACTION_PROMPTS[action];
  const chatMessages = Array.isArray(payload.messages)
    ? payload.messages.map((item) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: String(item.content || '').slice(0, 1200),
    }))
    : [];

  return [
    {
      role: 'system',
      content: buildSystemPrompt(action),
    },
    ...(chatMessages.length ? chatMessages : []),
    {
      role: 'user',
      content: JSON.stringify({
        task: prompt.title,
        currentDate: payload.date || payload.endDate,
        taskDraft: payload.task || null,
        tasks: payload.tasks || [],
        latestQuestion: payload.question || null,
      }, null, 2),
    },
  ];
};

const buildInstructions = (action) => {
  return buildSystemPrompt(action);
};

const buildResponsesInput = ({ action, payload }) => {
  const prompt = ACTION_PROMPTS[action];
  const chatMessages = Array.isArray(payload.messages)
    ? payload.messages.map((item) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: String(item.content || '').slice(0, 1200),
    }))
    : [];

  return [
    ...chatMessages,
    {
      role: 'user',
      content: JSON.stringify({
        task: prompt.title,
        currentDate: payload.date || payload.endDate,
        taskDraft: payload.task || null,
        tasks: payload.tasks || [],
        latestQuestion: payload.question || null,
      }, null, 2),
    },
  ];
};

const buildChatMessages = ({ action, payload }) => {
  const prompt = ACTION_PROMPTS[action];
  const chatMessages = Array.isArray(payload.messages)
    ? payload.messages.map((item) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: String(item.content || '').slice(0, 1200),
    }))
    : [];

  return [
    {
      role: 'system',
      content: buildSystemPrompt(action),
    },
    ...chatMessages,
    {
      role: 'user',
      content: JSON.stringify({
        task: prompt.title,
        currentDate: payload.date || payload.endDate,
        taskDraft: payload.task || null,
        tasks: payload.tasks || [],
        latestQuestion: payload.question || null,
      }, null, 2),
    },
  ];
};

const normalizeBaseUrl = (baseUrl) => baseUrl?.trim().replace(/\/+$/, '');

const normalizeCompatibleBaseUrl = (baseUrl) => {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) {
    return '';
  }

  if (/\/v\d+$/i.test(normalized)
    || /\/chat\/completions$/i.test(normalized)
    || /\/responses$/i.test(normalized)
    || /\/models$/i.test(normalized)) {
    return normalized;
  }

  if (/api\.tokenshen\.top$/i.test(normalized)) {
    return `${normalized}/v1`;
  }

  return normalized;
};

const getCompatibleChatUrl = () => {
  const directUrl = normalizeCompatibleBaseUrl(process.env.AI_API_URL || process.env.TOKENSHEN_API_URL);
  if (directUrl) {
    return directUrl.endsWith('/chat/completions') ? directUrl : `${directUrl}/chat/completions`;
  }

  const baseUrl = normalizeCompatibleBaseUrl(
    process.env.AI_API_BASE_URL
      || process.env.TOKENSHEN_API_BASE_URL
      || process.env.OPENAI_BASE_URL,
  );

  if (!baseUrl) {
    return '';
  }

  return baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
};

const getCompatibleResponsesUrl = () => {
  const directUrl = normalizeCompatibleBaseUrl(process.env.AI_RESPONSES_URL || process.env.TOKENSHEN_RESPONSES_URL);
  if (directUrl) {
    return directUrl.endsWith('/responses') ? directUrl : `${directUrl}/responses`;
  }

  const baseUrl = normalizeCompatibleBaseUrl(
    process.env.AI_API_BASE_URL
      || process.env.TOKENSHEN_API_BASE_URL
      || process.env.OPENAI_BASE_URL,
  );

  if (!baseUrl) {
    return '';
  }

  return baseUrl.endsWith('/responses') ? baseUrl : `${baseUrl}/responses`;
};

const getCompatibleWireApi = () => (
  process.env.AI_WIRE_API
    || process.env.TOKENSHEN_WIRE_API
    || 'chat'
).toLowerCase();

const getAnthropicMessagesUrl = () => {
  const directUrl = normalizeBaseUrl(process.env.ANTHROPIC_API_URL || process.env.TOKENSHEN_ANTHROPIC_API_URL);
  if (directUrl) {
    return directUrl;
  }

  const baseUrl = normalizeBaseUrl(
    process.env.ANTHROPIC_BASE_URL
      || process.env.TOKENSHEN_ANTHROPIC_BASE_URL
      || 'https://api.tokenshen.top',
  );

  return baseUrl.endsWith('/v1/messages') ? baseUrl : `${baseUrl}/v1/messages`;
};

const getCompatibleModelsUrl = () => {
  const baseUrl = normalizeCompatibleBaseUrl(
    process.env.AI_API_BASE_URL
      || process.env.TOKENSHEN_API_BASE_URL
      || process.env.OPENAI_BASE_URL,
  );

  if (baseUrl) {
    return `${baseUrl}/models`;
  }

  const chatUrl = getCompatibleChatUrl();
  if (chatUrl.endsWith('/chat/completions')) {
    return chatUrl.replace(/\/chat\/completions$/, '/models');
  }

  const responsesUrl = getCompatibleResponsesUrl();
  if (responsesUrl.endsWith('/responses')) {
    return responsesUrl.replace(/\/responses$/, '/models');
  }

  return '';
};

const getConfiguredModel = (provider) => (
  process.env.AI_MODEL
    || process.env.OPENAI_MODEL
    || (provider === 'compatible' ? 'gpt-4o-mini' : 'gpt-4.1-mini')
);

const splitModelList = (value) => value
  ?.split(',')
  .map((item) => item.trim())
  .filter(Boolean) || [];

const unique = (items) => [...new Set(items.filter(Boolean))];

const getCompatibleModelCandidates = () => unique([
  process.env.AI_MODEL,
  process.env.OPENAI_MODEL,
  ...splitModelList(process.env.AI_MODEL_FALLBACKS),
  'gpt-5.5',
  'auto',
  'claude-haiku-4.5',
  'claude-sonnet-4.0',
  'claude-sonnet-4.5',
  'claude-sonnet-4.6',
  'claude-opus-4.5',
  'claude-opus-4.6',
  'claude-opus-4.7',
  'claude-opus-4.8',
  'deepseek-3.2',
  'minimax-m2.1',
  'minimax-m2.5',
  'glm-5',
  'qwen3-coder-next',
  'gpt-3.5-turbo',
  'gpt-4o',
  'claude-sonnet-4-20250514',
  'claude-opus-4-20250514',
  'claude-3-7-sonnet-20250219',
  'claude-3-5-sonnet-20241022',
  'claude-3-5-haiku-20241022',
  'claude-3-haiku-20240307',
  'deepseek-chat',
  'deepseek-reasoner',
  'qwen-plus',
  'qwen-turbo',
]);

const fetchWithTimeout = async (url, options = {}, timeoutMs = 45000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
};

const getAnthropicModelCandidates = () => unique([
  process.env.ANTHROPIC_MODEL,
  process.env.AI_MODEL,
  ...splitModelList(process.env.AI_MODEL_FALLBACKS),
  'claude-sonnet-4-5',
  'claude-sonnet-4.5',
  'claude-sonnet-4-20250514',
  'claude-opus-4-20250514',
  'claude-3-7-sonnet-20250219',
  'claude-3-5-sonnet-20241022',
  'claude-3-5-haiku-20241022',
  'claude-3-haiku-20240307',
]);

const getProviderModelCandidates = async (apiKey) => {
  const modelsUrl = getCompatibleModelsUrl();
  if (!modelsUrl) {
    return [];
  }

  try {
    const apiResponse = await fetch(modelsUrl, {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const data = await parseApiResponse(apiResponse);
    if (!apiResponse.ok || !Array.isArray(data.data)) {
      return [];
    }

    return data.data
      .map((item) => item.id || item.model || item.name)
      .filter((model) => typeof model === 'string')
      .filter((model) => !/embedding|rerank|tts|whisper|image|moderation|vision|audio/i.test(model))
      .slice(0, 20);
  } catch {
    return [];
  }
};

const getModelCandidatesForRequest = async (apiKey, action) => {
  const configuredModels = unique(action === 'chatWithAssistant' ? [
    process.env.AI_CHAT_MODEL,
    process.env.AI_FAST_MODEL,
    ...splitModelList(process.env.AI_MODEL_FALLBACKS),
    process.env.AI_MODEL,
    process.env.OPENAI_MODEL,
  ] : [
    process.env.AI_MODEL,
    process.env.OPENAI_MODEL,
    ...splitModelList(process.env.AI_MODEL_FALLBACKS),
  ]);

  if (configuredModels.length) {
    return configuredModels;
  }

  const providerModels = await getProviderModelCandidates(apiKey);
  if (providerModels.length) {
    return providerModels;
  }

  return getCompatibleModelCandidates();
};

const shouldTryNextModel = (data) => {
  const message = getApiErrorMessage(data, '').toLowerCase();
  return message.includes('model')
    || message.includes('no access')
    || message.includes('no available channel')
    || message.includes('available channel')
    || message.includes('渠道')
    || message.includes('分组')
    || message.includes('not found')
    || message.includes('does not exist')
    || message.includes('unsupported');
};

const withFriendlyCompatibleError = (result, triedModels) => {
  const originalMessage = getApiErrorMessage(result.data, 'TokenShen 模型调用失败。');
  const lowerMessage = originalMessage.toLowerCase();
  const isModelPermissionError = lowerMessage.includes('no available channel')
    || lowerMessage.includes('no access')
    || lowerMessage.includes('model')
    || lowerMessage.includes('分组')
    || lowerMessage.includes('渠道');

  if (!isModelPermissionError) {
    return result;
  }

  return {
    ...result,
    status: result.status >= 400 ? result.status : 502,
    data: {
      ...result.data,
      error: {
        ...(result.data?.error || {}),
        code: result.data?.error?.code || 'TOKENSHEN_MODEL_UNAVAILABLE',
        message: [
          'TokenShen 已经接通，但当前 API Key 的令牌分组没有可用的聊天模型通道，或没有权限使用这些模型。',
          '请在 TokenShen 控制台检查：账户余额、令牌是否启用、令牌分组、以及该分组允许的模型名。',
          `后端已尝试模型：${triedModels.slice(0, 10).join('、')}${triedModels.length > 10 ? ' 等' : ''}。`,
          `TokenShen 原始提示：${originalMessage}`,
        ].join('\n'),
      },
    },
  };
};

const callOpenAICompatibleChat = async ({ apiKey, action, payload }) => {
  const chatUrl = getCompatibleChatUrl();
  if (!chatUrl) {
    return {
      ok: false,
      status: 500,
      data: {
        error: { code: 'BASE_URL_MISSING', message: '当前使用的是 TokenShen/第三方兼容 API 密钥，需要配置 AI_API_BASE_URL，例如 https://api.tokenshen.top/v1。' },
      },
    };
  }

  const modelCandidates = await getModelCandidatesForRequest(apiKey, action);
  const triedModels = [];
  let lastResult;

  for (const model of modelCandidates) {
    triedModels.push(model);
    const apiResponse = await fetchWithTimeout(chatUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: buildChatMessages({ action, payload }),
        temperature: action === 'chatWithAssistant' ? 0.68 : 0.45,
        max_tokens: action === 'chatWithAssistant' ? 560 : 750,
      }),
    }, Number(process.env.AI_REQUEST_TIMEOUT_MS || 45000));

    const data = await parseApiResponse(apiResponse);
    const result = { ok: apiResponse.ok, status: apiResponse.status, data, model };
    if (apiResponse.ok || !shouldTryNextModel(data)) {
      return result;
    }

    lastResult = result;
  }

  return lastResult ? withFriendlyCompatibleError(lastResult, triedModels) : {
    ok: false,
    status: 500,
    data: { error: { code: 'MODEL_CONFIG_MISSING', message: '没有可用的模型候选，请配置 AI_MODEL。' } },
  };
};

const streamPlainText = (response, text) => {
  response.statusCode = 200;
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.setHeader('Cache-Control', 'no-cache, no-transform');
  response.setHeader('X-Accel-Buffering', 'no');
  response.flushHeaders?.();
  response.write(text);
  response.end();
};

const streamOpenAICompatibleChat = async ({ response, apiKey, action, payload }) => {
  const chatUrl = getCompatibleChatUrl();
  if (!chatUrl) {
    return json(response, 500, {
      error: 'BASE_URL_MISSING',
      message: '当前使用的是 TokenShen/第三方兼容 API 密钥，需要配置 AI_API_BASE_URL。',
    });
  }

  const modelCandidates = await getModelCandidatesForRequest(apiKey, action);
  if (!modelCandidates.length) {
    return json(response, 500, {
      error: 'MODEL_CONFIG_MISSING',
      message: '没有可用的模型候选，请配置 AI_MODEL。',
    });
  }

  const triedModels = [];
  let apiResponse;
  let lastErrorData;
  const streamStartTimeoutMs = Number(process.env.AI_STREAM_CONNECT_TIMEOUT_MS || 18000);
  let responseStarted = false;

  const startTextStream = () => {
    if (responseStarted) return;
    responseStarted = true;
    response.statusCode = 200;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('X-Accel-Buffering', 'no');
    response.flushHeaders?.();
  };

  const finishWithText = (text) => {
    startTextStream();
    if (text) {
      response.write(text);
    }
    response.end();
    return undefined;
  };

  const planningQuestion = inferStudyIntent(payload.question || '') === 'planning';
  if (planningQuestion) {
    startTextStream();
    response.write('我先按你现在说的内容排一个短版：\n\n');
  }

  for (const model of modelCandidates) {
    triedModels.push(model);

    try {
      apiResponse = await fetchWithTimeout(chatUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: buildChatMessages({ action, payload }),
          temperature: 0.68,
          max_tokens: 560,
          stream: true,
        }),
      }, streamStartTimeoutMs);
    } catch (error) {
      lastErrorData = {
        error: {
          code: error?.name === 'AbortError' ? 'STREAM_CONNECT_TIMEOUT' : 'STREAM_CONNECT_FAILED',
          message: error?.name === 'AbortError'
            ? `${model} 流式响应首包超时。`
            : `${model} 流式连接失败。`,
        },
      };
      continue;
    }

    if (apiResponse.ok) {
      break;
    }

    lastErrorData = await parseApiResponse(apiResponse);
    if (!shouldTryNextModel(lastErrorData)) {
      break;
    }
  }

  if (!apiResponse?.ok) {
    const data = lastErrorData || {};
    const nonStreamResult = await callOpenAICompatibleChat({ apiKey, action, payload });
    if (nonStreamResult.ok) {
      const text = getChatOutputText(nonStreamResult.data);
      return finishWithText(text);
    }

    if (isTokenShenModelError(data) && process.env.DISABLE_AI_FALLBACK !== 'true') {
      return finishWithText(buildMockAiText({ action, payload }));
    }

    if (responseStarted) {
      return finishWithText(`\n\nAI接口这次返回失败：${getApiErrorMessage(data)}`);
    }

    return json(response, apiResponse?.status || 504, {
      error: data.error?.code || 'AI_API_ERROR',
      message: `${getApiErrorMessage(data)}${triedModels.length ? `\n已尝试流式模型：${triedModels.join('、')}` : ''}`,
    });
  }

  startTextStream();

  const reader = apiResponse.body?.getReader();
  if (!reader) {
    response.end();
    return undefined;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || !line.startsWith('data:')) continue;

      const payloadText = line.replace(/^data:\s*/, '');
      if (payloadText === '[DONE]') {
        response.end();
        return undefined;
      }

      try {
        const chunk = JSON.parse(payloadText);
        const text = chunk.choices?.[0]?.delta?.content
          || chunk.choices?.[0]?.message?.content
          || chunk.delta
          || '';
        if (text) {
          response.write(text);
        }
      } catch {
        // Ignore malformed stream frames and keep reading.
      }
    }
  }

  response.end();
  return undefined;
};

const callOpenAICompatibleResponses = async ({ apiKey, action, payload }) => {
  const responsesUrl = getCompatibleResponsesUrl();
  if (!responsesUrl) {
    return {
      ok: false,
      status: 500,
      data: {
        error: { code: 'BASE_URL_MISSING', message: '当前使用的是 TokenShen/第三方兼容 API 密钥，需要配置 AI_API_BASE_URL，例如 https://api.tokenshen.top/v1。' },
      },
    };
  }

  const modelCandidates = await getModelCandidatesForRequest(apiKey, action);
  const triedModels = [];
  let lastResult;

  for (const model of modelCandidates) {
    triedModels.push(model);
    const apiResponse = await fetch(responsesUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        instructions: buildInstructions(action),
        input: buildResponsesInput({ action, payload }),
        temperature: action === 'chatWithAssistant' ? 0.68 : 0.45,
        max_output_tokens: action === 'chatWithAssistant' ? 560 : 750,
      }),
    });

    const data = await parseApiResponse(apiResponse);
    const result = { ok: apiResponse.ok, status: apiResponse.status, data, model };
    if (apiResponse.ok || !shouldTryNextModel(data)) {
      return result;
    }

    lastResult = result;
  }

  return lastResult ? withFriendlyCompatibleError(lastResult, triedModels) : {
    ok: false,
    status: 500,
    data: { error: { code: 'MODEL_CONFIG_MISSING', message: '没有可用的模型候选，请配置 AI_MODEL。' } },
  };
};

const callAnthropicMessages = async ({ apiKey, action, payload }) => {
  const messagesUrl = getAnthropicMessagesUrl();
  const modelCandidates = getAnthropicModelCandidates();
  const triedModels = [];
  let lastResult;

  for (const model of modelCandidates) {
    triedModels.push(model);
    const apiResponse = await fetch(messagesUrl, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        Authorization: `Bearer ${apiKey}`,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        system: buildInstructions(action),
        messages: buildResponsesInput({ action, payload }).map((message) => ({
          role: message.role === 'assistant' ? 'assistant' : 'user',
          content: message.content,
        })),
        max_tokens: action === 'chatWithAssistant' ? 560 : 750,
        temperature: action === 'chatWithAssistant' ? 0.68 : 0.45,
      }),
    });

    const data = await parseApiResponse(apiResponse);
    const result = { ok: apiResponse.ok, status: apiResponse.status, data, model };
    if (apiResponse.ok || !shouldTryNextModel(data)) {
      return result;
    }

    lastResult = result;
  }

  return lastResult ? withFriendlyCompatibleError(lastResult, triedModels) : {
    ok: false,
    status: 500,
    data: { error: { code: 'MODEL_CONFIG_MISSING', message: '没有可用的 Claude 模型候选，请配置 AI_MODEL 或 ANTHROPIC_MODEL。' } },
  };
};

const callOpenAIResponses = async ({ apiKey, action, payload }) => {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: getConfiguredModel('openai'),
      input: buildInput({ action, payload }),
      temperature: action === 'chatWithAssistant' ? 0.68 : 0.45,
      max_output_tokens: action === 'chatWithAssistant' ? 560 : 750,
    }),
  });

  return { ok: response.ok, status: response.status, data: await parseApiResponse(response) };
};

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return json(response, 405, { error: 'METHOD_NOT_ALLOWED', message: '只支持 POST 请求。' });
  }

  const apiKey = process.env.AI_API_KEY || process.env.TOKENSHEN_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const body = await readBody(request);
    const { action, payload = {}, stream = false } = body;

    if (!ACTION_PROMPTS[action]) {
      return json(response, 400, { error: 'UNKNOWN_ACTION', message: '未知的 AI 助手动作。' });
    }

    const fallbackText = buildMockAiText({ action, payload });
    if (stream && action === 'chatWithAssistant') {
      return streamPlainText(response, fallbackText);
    }

    return json(response, 200, {
      text: fallbackText,
      model: 'local-study-assistant-fallback',
      fallback: true,
      warning: '本地没有配置 AI_API_KEY / TOKENSHEN_API_KEY / OPENAI_API_KEY，已使用本地学习助手兜底回复。',
    });
  }

  try {
    const body = await readBody(request);
    const { action, payload = {}, stream = false } = body;

    if (!ACTION_PROMPTS[action]) {
      return json(response, 400, { error: 'UNKNOWN_ACTION', message: '未知的 AI 助手动作。' });
    }

    const provider = process.env.AI_PROVIDER
      || (
        process.env.AI_API_URL
          || process.env.TOKENSHEN_API_URL
          || process.env.AI_API_BASE_URL
          || process.env.TOKENSHEN_API_BASE_URL
          || process.env.OPENAI_BASE_URL
          ? 'compatible'
          : 'openai'
      );
    const compatibleWireApi = getCompatibleWireApi();

    if (stream && action === 'chatWithAssistant') {
      if (provider === 'compatible' && compatibleWireApi !== 'responses') {
        return await streamOpenAICompatibleChat({ response, apiKey, action, payload });
      }
    }

    const result = provider === 'anthropic'
      ? await callAnthropicMessages({ apiKey, action, payload })
      : (
        provider === 'compatible'
          ? (
            compatibleWireApi === 'responses'
              ? await callOpenAICompatibleResponses({ apiKey, action, payload })
              : await callOpenAICompatibleChat({ apiKey, action, payload })
        )
          : await callOpenAIResponses({ apiKey, action, payload })
      );
    const { data } = result;

    if (!result.ok) {
      if (isTokenShenModelError(data) && process.env.DISABLE_AI_FALLBACK !== 'true') {
        return json(response, 200, {
          text: buildMockAiText({ action, payload }),
          model: 'local-study-assistant-fallback',
          fallback: true,
          warning: getApiErrorMessage(data),
        });
      }

      return json(response, result.status, {
        error: data.error?.code || 'AI_API_ERROR',
        message: getApiErrorMessage(data),
      });
    }

    const text = provider === 'anthropic'
      ? getAnthropicOutputText(data)
      : (
        provider === 'compatible' && compatibleWireApi !== 'responses'
          ? getChatOutputText(data)
          : getResponseOutputText(data) || getOutputText(data)
      );
    if (!text) {
      return json(response, 502, { error: 'EMPTY_AI_RESPONSE', message: 'AI 返回为空，请稍后重试。' });
    }

    return json(response, 200, { text, model: data.model || result.model || getConfiguredModel(provider) });
  } catch (error) {
    return json(response, 500, {
      error: 'STUDY_AI_SERVER_ERROR',
      message: error instanceof Error ? error.message : 'AI助手接口发生未知错误。',
    });
  }
}
