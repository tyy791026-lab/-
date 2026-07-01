const levels = [
  {
    title: "测量工具配对",
    type: "match",
    knowledge: "不同物理量要选择对应的测量工具。",
    pairs: [
      { tool: "刻度尺", icon: "尺", use: "测量长度", hint: "长度通常用刻度尺测量。" },
      { tool: "秒表", icon: "秒", use: "测量时间", hint: "比赛计时和实验计时常用秒表。" },
      { tool: "温度计", icon: "℃", use: "测量温度", hint: "温度要看温度计的示数。" },
      { tool: "量筒", icon: "ml", use: "测量液体体积", hint: "液体体积常读量筒刻度。" },
      { tool: "天平", icon: "g", use: "测量质量", hint: "质量可以用天平测量。" }
    ]
  },
  {
    title: "单位换算挑战",
    type: "quiz",
    knowledge: "常见单位之间有固定进率。",
    scene: "unit",
    questions: [
      {
        text: "1 米 = 多少厘米？",
        options: ["10 厘米", "100 厘米", "1000 厘米"],
        answer: 1,
        hint: "1 米等于 100 厘米。"
      },
      {
        text: "1 千克 = 多少克？",
        options: ["10 克", "100 克", "1000 克"],
        answer: 2,
        hint: "千克到克要乘以 1000。"
      },
      {
        text: "250 毫升通常可以写成多少 mL？",
        options: ["25 mL", "250 mL", "2500 mL"],
        answer: 1,
        hint: "毫升的英文缩写是 mL，数值不变。"
      }
    ]
  },
  {
    title: "速度小车实验",
    type: "quiz",
    knowledge: "速度 = 路程 ÷ 时间。",
    scene: "speed",
    questions: [
      {
        text: "小车运动了 20 米，用时 5 秒，速度是多少？",
        options: ["2 米/秒", "4 米/秒", "10 米/秒"],
        answer: 1,
        hint: "20 ÷ 5 = 4，所以速度是 4 米/秒。"
      },
      {
        text: "小车 8 秒运动了 32 米，它的平均速度是多少？",
        options: ["4 米/秒", "24 米/秒", "40 米/秒"],
        answer: 0,
        hint: "用路程 32 米除以时间 8 秒。"
      },
      {
        text: "一名同学 6 秒跑了 18 米，平均速度是多少？",
        options: ["2 米/秒", "3 米/秒", "6 米/秒"],
        answer: 1,
        hint: "18 ÷ 6 = 3。"
      }
    ]
  },
  {
    title: "力与运动判断",
    type: "quiz",
    knowledge: "力可以改变物体的形状或运动状态。",
    scene: "force",
    questions: [
      {
        text: "推门时，门会打开，说明力可以改变物体的什么？",
        options: ["颜色", "形状或运动状态", "温度"],
        answer: 1,
        hint: "推门让门从静止变为转动，属于运动状态改变。"
      },
      {
        text: "用手拉弹簧，弹簧变长，说明力可以改变物体的什么？",
        options: ["形状", "质量", "声音大小"],
        answer: 0,
        hint: "弹簧变长是形状发生了改变。"
      },
      {
        text: "足球被踢出去后速度变大，主要说明力改变了足球的什么？",
        options: ["运动状态", "材料", "颜色"],
        answer: 0,
        hint: "速度大小或方向变化，都属于运动状态改变。"
      }
    ]
  },
  {
    title: "声音知识闯关",
    type: "quiz",
    knowledge: "声音传播需要介质，空气中声速约 340 米/秒。",
    scene: "sound",
    questions: [
      {
        text: "声音能在真空中传播吗？",
        options: ["能", "不能", "不确定"],
        answer: 1,
        hint: "真空没有传播声音所需的介质。"
      },
      {
        text: "声音在空气中的传播速度大约是：",
        options: ["340 米/秒", "34 米/秒", "3400 米/秒"],
        answer: 0,
        hint: "常温空气中的声速约为 340 米/秒。"
      },
      {
        text: "声音传播通常需要什么？",
        options: ["光线", "介质", "真空"],
        answer: 1,
        hint: "固体、液体、气体都可以作为传播声音的介质。"
      }
    ]
  }
];

const state = {
  score: 0,
  stars: 0,
  energy: 0,
  levelIndex: 0,
  questionIndex: 0,
  selectedTool: null,
  completedPairs: 0,
  records: []
};

const GAME_RESULTS_KEY = "game-results";

function saveResultForTeacher() {
  const totalAttempts = state.records.reduce((sum, record) => sum + (record?.attempts || 0), 0);
  const totalCorrect = state.records.reduce((sum, record) => sum + (record?.correct || 0), 0);
  const result = {
    id: crypto.randomUUID ? crypto.randomUUID() : `game-${Date.now()}`,
    studentName: "游戏玩家",
    className: "学生端",
    gameTitle: "物理闯关实验室",
    subject: "物理",
    score: state.score,
    energy: state.energy,
    stars: state.stars,
    totalStars: levels.length,
    totalAttempts,
    totalCorrect,
    totalMistakes: Math.max(0, totalAttempts - totalCorrect),
    accuracy: totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
    records: state.records.map((record) => ({
      title: record.title,
      correct: record.correct,
      attempts: record.attempts,
      score: record.score,
      star: record.star,
      mistakes: []
    })),
    finishedAt: new Date().toISOString()
  };

  try {
    const current = JSON.parse(window.localStorage.getItem(GAME_RESULTS_KEY) || "[]");
    window.localStorage.setItem(GAME_RESULTS_KEY, JSON.stringify([result, ...current]));
  } catch (error) {
    console.info("Unable to save game result.", error);
  }
}

const startScreen = document.querySelector("#startScreen");
const gameScreen = document.querySelector("#gameScreen");
const finishScreen = document.querySelector("#finishScreen");
const scoreValue = document.querySelector("#scoreValue");
const starValue = document.querySelector("#starValue");
const energyValue = document.querySelector("#energyValue");
const levelStrip = document.querySelector("#levelStrip");
const levelKicker = document.querySelector("#levelKicker");
const levelTitle = document.querySelector("#levelTitle");
const questionProgress = document.querySelector("#questionProgress");
const progressFill = document.querySelector("#progressFill");
const feedbackBanner = document.querySelector("#feedbackBanner");
const challengeStage = document.querySelector("#challengeStage");
const rulesPanel = document.querySelector("#rulesPanel");
const scoreModal = document.querySelector("#scoreModal");
const scoreBreakdown = document.querySelector("#scoreBreakdown");

let audioContext = null;

function showScreen(screen) {
  [startScreen, gameScreen, finishScreen].forEach((item) => {
    item.classList.toggle("is-active", item === screen);
  });
}

function updateScoreboard() {
  scoreValue.textContent = state.score;
  starValue.textContent = `${state.stars}/5`;
  energyValue.textContent = state.energy;
}

function ensureRecord(index) {
  if (!state.records[index]) {
    state.records[index] = {
      title: levels[index].title,
      correct: 0,
      attempts: 0,
      score: 0,
      star: false
    };
  }

  return state.records[index];
}

function awardCorrect() {
  const record = ensureRecord(state.levelIndex);
  state.score += 10;
  state.energy += 10;
  record.correct += 1;
  record.score += 10;
  updateScoreboard();
}

function awardStar() {
  const record = ensureRecord(state.levelIndex);
  if (record.star) {
    return;
  }

  record.star = true;
  state.stars += 1;
  updateScoreboard();
}

function playTone(kind) {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    if (kind === "correct") {
      oscillator.frequency.setValueAtTime(660, now);
      oscillator.frequency.exponentialRampToValueAtTime(990, now + 0.16);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      oscillator.start(now);
      oscillator.stop(now + 0.27);
      return;
    }

    if (kind === "win") {
      [523, 659, 784, 1046].forEach((frequency, index) => {
        const note = audioContext.createOscillator();
        const noteGain = audioContext.createGain();
        note.connect(noteGain);
        noteGain.connect(audioContext.destination);
        note.frequency.value = frequency;
        const start = now + index * 0.13;
        noteGain.gain.setValueAtTime(0.001, start);
        noteGain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        noteGain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
        note.start(start);
        note.stop(start + 0.2);
      });
      return;
    }

    oscillator.frequency.setValueAtTime(220, now);
    oscillator.frequency.exponentialRampToValueAtTime(165, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    oscillator.start(now);
    oscillator.stop(now + 0.24);
  } catch (error) {
    console.info("Audio is unavailable in this browser.", error);
  }
}

function showFeedback(kind, message) {
  feedbackBanner.hidden = false;
  feedbackBanner.className = `feedback-banner ${kind}`;
  feedbackBanner.textContent = message;
}

function hideFeedback() {
  feedbackBanner.hidden = true;
  feedbackBanner.textContent = "";
  feedbackBanner.className = "feedback-banner";
}

function renderLevelStrip() {
  levelStrip.innerHTML = levels
    .map((level, index) => {
      const classes = ["level-tab"];
      if (index === state.levelIndex) {
        classes.push("is-current");
      }
      if (state.records[index]?.star) {
        classes.push("is-complete");
      }
      return `<div class="${classes.join(" ")}">${index + 1}. ${level.title}</div>`;
    })
    .join("");
}

function updateLevelHeader() {
  const level = levels[state.levelIndex];
  levelKicker.textContent = `第 ${state.levelIndex + 1} 关`;
  levelTitle.textContent = level.title;

  if (level.type === "match") {
    questionProgress.textContent = `${state.completedPairs}/${level.pairs.length}`;
    progressFill.style.width = `${(state.completedPairs / level.pairs.length) * 100}%`;
  } else {
    questionProgress.textContent = `${state.questionIndex + 1}/${level.questions.length}`;
    progressFill.style.width = `${(state.questionIndex / level.questions.length) * 100}%`;
  }

  renderLevelStrip();
}

function createScene(scene) {
  if (scene === "speed") {
    return `
      <div class="scene-box scene-road" aria-hidden="true">
        <div class="car-large"></div>
      </div>
    `;
  }

  if (scene === "force") {
    return `
      <div class="scene-box scene-force" aria-hidden="true">
        <div class="door-demo"></div>
      </div>
    `;
  }

  if (scene === "sound") {
    return `
      <div class="scene-box scene-sound" aria-hidden="true">
        <div class="speaker"></div>
      </div>
    `;
  }

  return `
    <div class="scene-box" aria-hidden="true">
      <div class="blackboard" style="width: 82%; min-height: 170px; font-size: 25px;">
        <span>1 m = 100 cm</span>
        <span>1 kg = 1000 g</span>
        <span>温度单位：℃</span>
      </div>
    </div>
  `;
}

function renderQuiz() {
  const level = levels[state.levelIndex];
  const question = level.questions[state.questionIndex];
  hideFeedback();
  updateLevelHeader();

  challengeStage.innerHTML = `
    <div class="prompt-card">
      <div>
        <span class="knowledge-chip">${level.knowledge}</span>
        <h3 class="question-title">${question.text}</h3>
        <div class="answers-grid">
          ${question.options
            .map((option, index) => `<button class="answer-button" type="button" data-answer="${index}">${String.fromCharCode(65 + index)}. ${option}</button>`)
            .join("")}
        </div>
      </div>
      ${createScene(level.scene)}
    </div>
  `;
}

function handleQuizAnswer(button) {
  const level = levels[state.levelIndex];
  const question = level.questions[state.questionIndex];
  const answerIndex = Number(button.dataset.answer);
  const record = ensureRecord(state.levelIndex);
  record.attempts += 1;

  if (answerIndex !== question.answer) {
    button.classList.add("is-wrong");
    showFeedback("wrong", `再想一想！${question.hint}`);
    playTone("wrong");
    return;
  }

  challengeStage.querySelectorAll(".answer-button").forEach((answerButton) => {
    answerButton.disabled = true;
  });
  button.classList.add("is-correct");
  awardCorrect();
  showFeedback("correct", "太棒了！");
  playTone("correct");

  window.setTimeout(() => {
    state.questionIndex += 1;
    if (state.questionIndex >= level.questions.length) {
      completeLevel();
    } else {
      renderQuiz();
    }
  }, 900);
}

function shuffleList(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function createMixedMatchOrder(pairs) {
  const tools = shuffleList(pairs);
  let targets = shuffleList(pairs);
  let attempts = 0;

  while (targets.some((pair, index) => pair.tool === tools[index]?.tool) && attempts < 12) {
    targets = shuffleList(pairs);
    attempts += 1;
  }

  if (targets.some((pair, index) => pair.tool === tools[index]?.tool)) {
    targets = [...targets.slice(1), targets[0]];
  }

  return { tools, targets };
}

function renderMatch() {
  const level = levels[state.levelIndex];
  const { tools, targets } = createMixedMatchOrder(level.pairs);
  hideFeedback();
  updateLevelHeader();

  challengeStage.innerHTML = `
    <span class="knowledge-chip">${level.knowledge}</span>
    <p class="match-hint">工具和用途已经打乱，请先观察用途，再选择合适的测量工具。</p>
    <div class="match-layout">
      <div class="tools-bank" aria-label="测量工具">
        ${tools
          .map(
            (pair) => `
              <div class="tool-card" draggable="true" data-tool="${pair.tool}">
                <span class="tool-icon">${pair.icon}</span>
                <span>${pair.tool}</span>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="targets-list" aria-label="用途">
        ${targets
          .map(
            (pair) => `
              <div class="drop-zone" data-use="${pair.use}" data-answer="${pair.tool}">
                <span class="target-use">${pair.use}</span>
                <span class="target-answer">等待配对</span>
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function chooseTool(toolCard) {
  challengeStage.querySelectorAll(".tool-card").forEach((card) => {
    card.classList.remove("is-selected");
  });
  state.selectedTool = toolCard.dataset.tool;
  toolCard.classList.add("is-selected");
  showFeedback("correct", `已选择：${state.selectedTool}`);
}

function checkMatch(zone, toolName) {
  if (!toolName || zone.classList.contains("is-correct")) {
    return;
  }

  const level = levels[state.levelIndex];
  const pair = level.pairs.find((item) => item.use === zone.dataset.use);
  const record = ensureRecord(state.levelIndex);
  record.attempts += 1;

  if (zone.dataset.answer !== toolName) {
    zone.classList.add("is-wrong");
    showFeedback("wrong", `再想一想！${pair.hint}`);
    playTone("wrong");
    window.setTimeout(() => zone.classList.remove("is-wrong"), 450);
    return;
  }

  const toolCard = challengeStage.querySelector(`.tool-card[data-tool="${CSS.escape(toolName)}"]`);
  if (toolCard) {
    toolCard.classList.add("is-used");
    toolCard.draggable = false;
  }

  zone.classList.add("is-correct");
  zone.querySelector(".target-answer").textContent = toolName;
  state.completedPairs += 1;
  state.selectedTool = null;
  awardCorrect();
  showFeedback("correct", "太棒了！");
  playTone("correct");
  updateLevelHeader();

  if (state.completedPairs >= level.pairs.length) {
    window.setTimeout(completeLevel, 700);
  }
}

function completeLevel() {
  awardStar();
  hideFeedback();
  renderLevelStrip();
  progressFill.style.width = "100%";
  questionProgress.textContent = "完成";

  const isLastLevel = state.levelIndex === levels.length - 1;
  challengeStage.innerHTML = `
    <div class="level-complete">
      <div class="star-burst">★</div>
      <h3>${levels[state.levelIndex].title}完成</h3>
      <p>${isLastLevel ? "所有实验任务已经完成。" : "获得 1 颗星，继续解锁下一项实验。"}</p>
      <button class="next-button" type="button" id="nextLevelButton">${isLastLevel ? "完成闯关" : "进入下一关"}</button>
    </div>
  `;
  playTone(isLastLevel ? "win" : "correct");
}

function startLevel(index) {
  state.levelIndex = index;
  state.questionIndex = 0;
  state.completedPairs = 0;
  state.selectedTool = null;
  ensureRecord(index);
  showScreen(gameScreen);

  if (levels[index].type === "match") {
    renderMatch();
  } else {
    renderQuiz();
  }
}

function resetGame() {
  state.score = 0;
  state.stars = 0;
  state.energy = 0;
  state.levelIndex = 0;
  state.questionIndex = 0;
  state.selectedTool = null;
  state.completedPairs = 0;
  state.records = [];
  updateScoreboard();
  hideFeedback();
}

function finishGame() {
  document.querySelector("#finalScore").textContent = state.score;
  document.querySelector("#finalStars").textContent = `${state.stars}/5`;
  document.querySelector("#finalEnergy").textContent = state.energy;
  document.querySelector("#encourageText").textContent =
    state.stars >= 5 ? "你已经集齐 5 颗星，实验室为你点亮全部能量。" : "继续练习，下一次可以拿到更多星星。";
  saveResultForTeacher();
  showScreen(finishScreen);
  playTone("win");
}

function showScoreModal() {
  scoreBreakdown.innerHTML = state.records
    .map(
      (record, index) => `
        <div class="breakdown-row">
          <span>${index + 1}. ${record.title}</span>
          <strong>${record.score} 分 · ${record.correct} 次正确 · ${record.star ? "★" : "未获星"}</strong>
        </div>
      `
    )
    .join("");
  scoreModal.hidden = false;
}

document.querySelector("#startGameButton").addEventListener("click", () => {
  resetGame();
  startLevel(0);
});

document.querySelector("#viewRulesButton").addEventListener("click", () => {
  rulesPanel.hidden = !rulesPanel.hidden;
});

document.querySelector("#restartButton").addEventListener("click", () => {
  resetGame();
  startLevel(0);
});

document.querySelector("#reviewButton").addEventListener("click", showScoreModal);

document.querySelector("#exitButton").addEventListener("click", () => {
  window.location.href = "/student/app#game";
});

document.querySelector("#closeModalButton").addEventListener("click", () => {
  scoreModal.hidden = true;
});

scoreModal.addEventListener("click", (event) => {
  if (event.target === scoreModal) {
    scoreModal.hidden = true;
  }
});

challengeStage.addEventListener("click", (event) => {
  const answerButton = event.target.closest(".answer-button");
  if (answerButton) {
    handleQuizAnswer(answerButton);
    return;
  }

  const nextButton = event.target.closest("#nextLevelButton");
  if (nextButton) {
    if (state.levelIndex === levels.length - 1) {
      finishGame();
    } else {
      startLevel(state.levelIndex + 1);
    }
    return;
  }

  const toolCard = event.target.closest(".tool-card:not(.is-used)");
  if (toolCard) {
    chooseTool(toolCard);
    return;
  }

  const dropZone = event.target.closest(".drop-zone");
  if (dropZone) {
    checkMatch(dropZone, state.selectedTool);
  }
});

challengeStage.addEventListener("dragstart", (event) => {
  const toolCard = event.target.closest(".tool-card:not(.is-used)");
  if (!toolCard) {
    return;
  }

  event.dataTransfer.setData("text/plain", toolCard.dataset.tool);
  event.dataTransfer.effectAllowed = "move";
});

challengeStage.addEventListener("dragover", (event) => {
  const dropZone = event.target.closest(".drop-zone");
  if (!dropZone) {
    return;
  }

  event.preventDefault();
  dropZone.classList.add("is-hovered");
});

challengeStage.addEventListener("dragleave", (event) => {
  const dropZone = event.target.closest(".drop-zone");
  if (dropZone) {
    dropZone.classList.remove("is-hovered");
  }
});

challengeStage.addEventListener("drop", (event) => {
  const dropZone = event.target.closest(".drop-zone");
  if (!dropZone) {
    return;
  }

  event.preventDefault();
  dropZone.classList.remove("is-hovered");
  checkMatch(dropZone, event.dataTransfer.getData("text/plain"));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    scoreModal.hidden = true;
  }
});

updateScoreboard();
