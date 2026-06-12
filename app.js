const STORAGE_KEY = "englishFluencyTracker.v2";

const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const todayKey = () => toDateKey(new Date());

const addDays = (dateKey, days) => {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
};

const nextReviewDelay = (reviewCount) => {
  if (reviewCount <= 1) return 1;
  if (reviewCount === 2) return 3;
  if (reviewCount === 3) return 7;
  return 14;
};

const tasks = [
  { id: "listening", title: "Listening", icon: "L", note: "Listen to simple English or IELTS audio." },
  { id: "shadowing", title: "Shadowing", icon: "S", note: "Repeat sentences and copy rhythm." },
  { id: "vocabulary", title: "Vocabulary", icon: "V", note: "Add and review useful words." },
  { id: "speaking", title: "Speaking", icon: "P", note: "Answer IELTS Part 1 questions aloud." },
  { id: "writing", title: "Writing", icon: "W", note: "Write a short paragraph or IELTS answer." },
  { id: "review", title: "Review", icon: "R", note: "Review mistakes, words, and shadowing." }
];

const sampleState = {
  plan: {},
  logs: [],
  vocabulary: [
    {
      id: "vocab-1",
      word: "motivated",
      chinese: "有动力的",
      example: "I'm very motivated to learn English.",
      own: "",
      status: "New",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey()
    },
    {
      id: "vocab-2",
      word: "interview",
      chinese: "面试",
      example: "I have an interview tomorrow.",
      own: "",
      status: "New",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey()
    },
    {
      id: "vocab-3",
      word: "CV",
      chinese: "简历",
      example: "I seem to have spilt tea over your CV.",
      own: "",
      status: "New",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey()
    }
  ],
  mistakes: [
    {
      id: "mistake-1",
      original: "other countries people",
      correct: "people from other countries",
      explanation: "英语里通常说 people from other countries，而不是 other countries people。",
      type: "word order",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey()
    },
    {
      id: "mistake-2",
      original: "free-barrier",
      correct: "without barriers / easily and confidently",
      explanation: "Free-barrier 不是自然的英文表达，可以说 without barriers 或 easily and confidently。",
      type: "word choice",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey()
    },
    {
      id: "mistake-3",
      original: "you very motivated",
      correct: "you're very motivated",
      explanation: "形容词前需要 be 动词，所以要说 you're very motivated。",
      type: "grammar",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey()
    }
  ],
  shadowing: [
    {
      id: "shadow-1",
      original: "I seem to have spilt tea over your CV.",
      chinese: "我好像把茶洒到你的简历上了。",
      chunking: "I seem to have / spilt tea / over your CV.",
      note: "\"to have\" sounds like \"tuh-uv\".",
      practiceCount: 0,
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey(),
      smooth: false,
      unclear: false
    },
    {
      id: "shadow-2",
      original: "The reason I want to learn English is that I want to communicate with people from other countries.",
      chinese: "我想学英语的原因是，我想和来自其他国家的人交流。",
      chunking: "The reason I want to learn English / is that / I want to communicate / with people from other countries.",
      note: "\"want to\" may sound like \"wanna\" in fast speech.",
      practiceCount: 0,
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey(),
      smooth: false,
      unclear: false
    }
  ],
  writingExamples: [
    {
      id: "writing-1",
      title: "Why I want to learn English",
      date: todayKey(),
      topic: "English learning goals",
      original: "My biggest challenge in learning English is listening. I don't fully understand wait, fast, and fast speech. Sometimes I can read the sentence, but I can't hear every word clearly. I want to improve my listening and speaking skills. I'm very motivated because I want to speak English fluently.",
      corrected: "I want to learn English for a few reasons. My biggest challenge in learning English is listening. I don't fully understand weak forms and fast speech. Sometimes I can read the sentence, but I can't hear every word clearly. I want to improve my listening and speaking skills. I’m very motivated because I want to speak English fluently. My goal is to communicate easily and confidently with people around the world.",
      explanation: "The phrase “wait, fast” is incorrect. The correct phrase is “weak forms and fast speech”. “Weak forms” means 弱读, and “fast speech” means 快速语流. The corrected version also adds a clear opening sentence and a stronger final goal sentence.",
      useful: "1. I want to learn English for a few reasons.\n2. My biggest challenge in learning English is listening.\n3. I don't fully understand weak forms and fast speech.\n4. Sometimes I can read the sentence, but I can't hear every word clearly.\n5. My goal is to communicate easily and confidently with people around the world.",
      vocabulary: "1. challenge = 挑战\n2. weak forms = 弱读\n3. fast speech = 快速语流\n4. fluently = 流利地\n5. confidently = 自信地",
      reviewCount: 0,
      lastReviewed: "",
      nextReview: todayKey(),
      status: "New"
    }
  ]
};

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) return normalizeState(saved);
  } catch {
    return structuredClone(sampleState);
  }
  return structuredClone(sampleState);
}

function normalizeState(saved) {
  return {
    plan: saved.plan || {},
    logs: saved.logs || [],
    vocabulary: (saved.vocabulary || []).map(normalizeVocab),
    mistakes: (saved.mistakes || []).map(normalizeMistake),
    shadowing: (saved.shadowing || []).map(normalizeShadow),
    writingExamples: (saved.writingExamples && saved.writingExamples.length ? saved.writingExamples : sampleState.writingExamples).map(normalizeWriting)
  };
}

function normalizePlanFor(dateKey) {
  const plan = state.plan[dateKey] || {};
  if (!plan.details) plan.details = {};
  return plan;
}

function normalizeVocab(item) {
  return {
    ...item,
    reviewCount: Number(item.reviewCount) || 0,
    lastReviewed: item.lastReviewed || "",
    nextReview: item.nextReview || todayKey()
  };
}

function normalizeMistake(item) {
  return {
    ...item,
    reviewCount: Number(item.reviewCount) || 0,
    lastReviewed: item.lastReviewed || "",
    nextReview: item.nextReview || todayKey()
  };
}

function normalizeShadow(item) {
  return {
    ...item,
    practiceCount: Number(item.practiceCount) || 0,
    reviewCount: Number(item.reviewCount) || 0,
    lastReviewed: item.lastReviewed || "",
    nextReview: item.nextReview || todayKey(),
    smooth: Boolean(item.smooth),
    unclear: Boolean(item.unclear)
  };
}

function normalizeWriting(item) {
  return {
    ...item,
    reviewCount: Number(item.reviewCount) || 0,
    lastReviewed: item.lastReviewed || "",
    nextReview: item.nextReview || todayKey(),
    status: item.status || "New"
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(dateKey) {
  const date = new Date(`${dateKey}T00:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" });
}

function todayPlan() {
  const key = todayKey();
  if (!state.plan[key]) state.plan[key] = {};
  return normalizePlanFor(key);
}

function completedTasksFor(dateKey) {
  const plan = state.plan[dateKey] || {};
  return tasks.filter((task) => plan[task.id]).length;
}

function studyDates() {
  const dates = new Set();
  Object.keys(state.plan).forEach((date) => {
    if (completedTasksFor(date) > 0) dates.add(date);
  });
  state.logs.forEach((log) => {
    if (log.date) dates.add(log.date);
  });
  return [...dates].sort();
}

function currentStreak() {
  let count = 0;
  const cursor = new Date(`${todayKey()}T00:00:00`);
  while (count < 500) {
    const key = toDateKey(cursor);
    if (!studyDates().includes(key)) break;
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function totalStudyHours() {
  const loggedHours = state.logs.reduce((sum, log) => sum + (Number(log.hours) || 0), 0);
  if (loggedHours > 0) return loggedHours.toFixed(1);
  const taskHours = Object.keys(state.plan).reduce((sum, date) => {
    return sum + completedTasksFor(date) * 0.5;
  }, 0);
  return taskHours.toFixed(1);
}

function renderNavigation() {
  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => {
      showSection(button.dataset.section);
    });
  });

  document.querySelectorAll("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => showSection(button.dataset.jump));
  });
}

function renderDashboard() {
  const today = todayKey();
  const done = completedTasksFor(today);
  document.getElementById("todayDate").textContent = formatDate(today);
  document.getElementById("todayPlanStatus").textContent = `${done} / ${tasks.length} tasks`;
  document.getElementById("statToday").textContent = formatDate(today);
  document.getElementById("statStreak").textContent = `${currentStreak()} days`;
  document.getElementById("statStudyDays").textContent = studyDates().length;
  document.getElementById("statStudyHours").textContent = totalStudyHours();
  document.getElementById("statVocabulary").textContent = state.vocabulary.length;
  document.getElementById("statMistakes").textContent = state.mistakes.length;
  document.getElementById("statShadowing").textContent = state.shadowing.length;
  document.getElementById("statWritingExamples").textContent = state.writingExamples.length;

  document.getElementById("dashboardTasks").innerHTML = tasks.map((task) => {
    const checked = todayPlan()[task.id];
    const detail = todayPlan().details[task.id];
    return `
      <div class="compact-row">
        <span>${task.title}${detail ? `<small>${escapeHtml(detail)}</small>` : ""}</span>
        <strong>${checked ? "Done" : "Not yet"}</strong>
      </div>
    `;
  }).join("");

  const recent = [...state.logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  document.getElementById("recentLogs").innerHTML = recent.length
    ? recent.map((log) => `<div class="compact-row"><span>${escapeHtml(log.date)}</span><strong>${escapeHtml(log.speaking || "Study log")}</strong></div>`).join("")
    : `<p class="empty">No study logs yet.</p>`;

  document.getElementById("recentVocabulary").innerHTML = state.vocabulary.length
    ? state.vocabulary.slice(0, 5).map((item) => `
      <div class="compact-row">
        <span>${escapeHtml(item.word)}<small>${escapeHtml(item.chinese)} · Next: ${escapeHtml(item.nextReview || todayKey())}</small></span>
        <strong>${escapeHtml(item.status || "New")}</strong>
      </div>
    `).join("")
    : `<p class="empty">No vocabulary yet.</p>`;

  document.getElementById("recentShadowing").innerHTML = state.shadowing.length
    ? state.shadowing.slice(0, 4).map((item) => `
      <div class="compact-row">
        <span>${escapeHtml(item.original)}<small>${escapeHtml(item.chinese)} · Practiced ${item.practiceCount || 0} times</small></span>
        <strong>${item.smooth ? "Smooth" : "Practice"}</strong>
      </div>
    `).join("")
    : `<p class="empty">No shadowing sentences yet.</p>`;

  document.getElementById("recentWritingExamples").innerHTML = state.writingExamples.length
    ? state.writingExamples.slice(0, 4).map((item) => `
      <div class="compact-row">
        <span>${escapeHtml(item.title)}<small>${escapeHtml(item.topic)} · Next: ${escapeHtml(item.nextReview || todayKey())}</small></span>
        <strong>${escapeHtml(item.status || "New")}</strong>
      </div>
    `).join("")
    : `<p class="empty">No writing examples yet.</p>`;
}

function renderPlan() {
  const plan = todayPlan();
  document.getElementById("taskGrid").innerHTML = tasks.map((task) => `
    <article class="task-card ${plan[task.id] ? "done" : ""}">
      <div class="task-icon">${task.icon}</div>
      <h3>${task.title}</h3>
      <p class="item-meta">${task.note}</p>
      <label class="plan-detail">
        Specific task
        <input type="text" data-task-detail="${task.id}" value="${escapeHtml(plan.details[task.id] || "")}" placeholder="${escapeHtml(taskPlaceholder(task.id))}">
      </label>
      <label class="task-check">
        <input type="checkbox" data-task="${task.id}" ${plan[task.id] ? "checked" : ""}>
        Completed today
      </label>
    </article>
  `).join("");

  document.querySelectorAll("[data-task]").forEach((input) => {
    input.addEventListener("change", () => {
      todayPlan()[input.dataset.task] = input.checked;
      saveState();
    });
  });

  document.querySelectorAll("[data-task-detail]").forEach((input) => {
    input.addEventListener("change", () => {
      todayPlan().details[input.dataset.taskDetail] = input.value.trim();
      saveState();
    });
  });
}

function taskPlaceholder(taskId) {
  return {
    listening: "BBC English at Work Episode 1",
    shadowing: "I seem to have spilt tea over your CV.",
    vocabulary: "motivated, interview, CV",
    speaking: "Why do you want to learn English?",
    writing: "Write 5 sentences about why I want to learn English.",
    review: "Review due words, mistakes, and shadowing."
  }[taskId];
}

function reviewItems() {
  const today = todayKey();
  const isDue = (item) => !item.nextReview || item.nextReview <= today;
  const vocab = [...state.vocabulary]
    .filter(isDue)
    .sort((a, b) => {
      if (a.status === "Mastered" && b.status !== "Mastered") return 1;
      if (a.status !== "Mastered" && b.status === "Mastered") return -1;
      return (a.nextReview || today).localeCompare(b.nextReview || today) || (a.reviewCount || 0) - (b.reviewCount || 0);
    });

  const mistakes = [...state.mistakes]
    .filter(isDue)
    .sort((a, b) => (a.nextReview || today).localeCompare(b.nextReview || today) || (a.reviewCount || 0) - (b.reviewCount || 0));

  const shadowing = [...state.shadowing]
    .filter(isDue)
    .sort((a, b) => (a.nextReview || today).localeCompare(b.nextReview || today) || (a.reviewCount || 0) - (b.reviewCount || 0));

  const writing = [...state.writingExamples]
    .filter(isDue)
    .sort((a, b) => {
      if (a.status === "Mastered" && b.status !== "Mastered") return 1;
      if (a.status !== "Mastered" && b.status === "Mastered") return -1;
      return (a.nextReview || today).localeCompare(b.nextReview || today) || (a.reviewCount || 0) - (b.reviewCount || 0);
    });

  return { vocab, mistakes, shadowing, writing };
}

function renderReviewToday() {
  const items = reviewItems();
  document.getElementById("reviewSummary").innerHTML = `
    <div class="review-card"><span>Words</span><strong>${items.vocab.length}</strong></div>
    <div class="review-card"><span>Mistakes</span><strong>${items.mistakes.length}</strong></div>
    <div class="review-card"><span>Sentences</span><strong>${items.shadowing.length}</strong></div>
    <div class="review-card"><span>Writing</span><strong>${items.writing.length}</strong></div>
  `;

  document.getElementById("reviewVocabList").innerHTML = items.vocab.length ? items.vocab.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.word)}</h3>
          <p class="item-meta">${escapeHtml(item.chinese)} · ${escapeHtml(item.example)}</p>
        </div>
        <span class="badge ${item.status === "Learning" ? "yellow" : "blue"}">${escapeHtml(item.status)}</span>
      </div>
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
        <span class="badge blue">Next: ${escapeHtml(item.nextReview || todayKey())}</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="speak" data-text="${escapeHtml(item.word)}">Pronounce word</button>
        <button class="secondary-button" data-action="speak" data-text="${escapeHtml(item.example)}">Pronounce example</button>
        <button class="secondary-button" data-action="review" data-type="vocab" data-id="${item.id}">Reviewed</button>
        <button class="secondary-button" data-action="edit" data-type="vocab" data-id="${item.id}">Edit</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No vocabulary to review yet.</p>`;

  document.getElementById("reviewMistakeList").innerHTML = items.mistakes.length ? items.mistakes.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.original)}</h3>
          <p class="item-meta">${escapeHtml(item.correct)}</p>
        </div>
        <span class="badge rose">${escapeHtml(item.type)}</span>
      </div>
      ${detail("Chinese explanation", item.explanation)}
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
        <span class="badge blue">Next: ${escapeHtml(item.nextReview || todayKey())}</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="review" data-type="mistake" data-id="${item.id}">Reviewed</button>
        <button class="secondary-button" data-action="edit" data-type="mistake" data-id="${item.id}">Edit</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No mistakes to review yet.</p>`;

  document.getElementById("reviewShadowList").innerHTML = items.shadowing.length ? items.shadowing.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.original)}</h3>
          <p class="item-meta">${escapeHtml(item.chinese)}</p>
        </div>
        <span class="badge">Reviewed ${item.reviewCount} times</span>
      </div>
      ${detail("Chunking", item.chunking)}
      ${detail("Pronunciation", item.note)}
      <div class="badge-row">
        <span class="badge">Practiced ${item.practiceCount} times</span>
        <span class="badge ${item.smooth ? "" : "yellow"}">${item.smooth ? "Smooth" : "Not smooth yet"}</span>
        <span class="badge ${item.unclear ? "rose" : "blue"}">${item.unclear ? "Still unclear" : "Can hear it"}</span>
        <span class="badge blue">Next: ${escapeHtml(item.nextReview || todayKey())}</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="review" data-type="shadow" data-id="${item.id}">Reviewed</button>
        <button class="secondary-button" data-action="practice" data-type="shadow" data-id="${item.id}">I practiced once</button>
        <button class="secondary-button" data-action="edit" data-type="shadow" data-id="${item.id}">Edit</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No shadowing sentences to review yet.</p>`;

  document.getElementById("reviewWritingList").innerHTML = items.writing.length ? items.writing.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="item-meta">${escapeHtml(item.topic)} · ${escapeHtml(item.date)}</p>
        </div>
        <span class="badge ${item.status === "Mastered" ? "" : item.status === "Learning" ? "yellow" : "blue"}">${escapeHtml(item.status)}</span>
      </div>
      ${detail("Corrected version", item.corrected)}
      ${detail("Useful sentences", item.useful)}
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
        <span class="badge blue">Next: ${escapeHtml(item.nextReview || todayKey())}</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="review" data-type="writing" data-id="${item.id}">Mark as reviewed</button>
        <button class="secondary-button" data-action="mastered" data-type="writing" data-id="${item.id}">Mark as mastered</button>
        <button class="secondary-button" data-action="edit" data-type="writing" data-id="${item.id}">Edit</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No writing examples to review yet.</p>`;
}

function renderLogs() {
  const list = document.getElementById("logList");
  const logs = [...state.logs].sort((a, b) => b.date.localeCompare(a.date));
  list.innerHTML = logs.length ? logs.map((log) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(log.date)}</h3>
          <p class="item-meta">${escapeHtml(log.listening || "No listening material")}</p>
        </div>
        <div class="badge-row">
          <span class="badge blue">${Number(log.comprehension) || 0}% listening</span>
          <span class="badge">${Number(log.hours) || 0} hours</span>
        </div>
      </div>
      <div class="detail-grid">
        ${detail("New words", log.words)}
        ${detail("Useful sentences", log.sentences)}
        ${detail("Shadowing", log.shadowing)}
        ${detail("Speaking topic", log.speaking)}
        ${detail("Writing practice", log.writing)}
        ${detail("Notes", log.notes)}
      </div>
      ${actions("log", log.id)}
    </article>
  `).join("") : `<p class="empty">No study logs yet. Add today's study record above.</p>`;
}

function renderVocabulary() {
  document.getElementById("vocabList").innerHTML = state.vocabulary.length ? state.vocabulary.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.word)} = ${escapeHtml(item.chinese)}</h3>
          <p class="item-meta">${escapeHtml(item.example)}</p>
        </div>
        <span class="badge ${item.status === "Mastered" ? "" : item.status === "Learning" ? "yellow" : "blue"}">${escapeHtml(item.status)}</span>
      </div>
      <div class="detail-grid">
        ${detail("My own sentence", item.own || "Add your own sentence.")}
        ${detail("Last reviewed date", item.lastReviewed || "Not reviewed yet")}
        ${detail("Next review date", item.nextReview || todayKey())}
      </div>
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="speak" data-text="${escapeHtml(item.word)}">Pronounce word</button>
        <button class="secondary-button" data-action="speak" data-text="${escapeHtml(item.example)}">Pronounce example</button>
        <button class="secondary-button" data-action="review" data-type="vocab" data-id="${item.id}">Reviewed</button>
        <button class="secondary-button" data-action="edit" data-type="vocab" data-id="${item.id}">Edit</button>
        <button class="danger-button" data-action="delete" data-type="vocab" data-id="${item.id}">Delete</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No vocabulary yet.</p>`;
}

function renderMistakes() {
  document.getElementById("mistakeList").innerHTML = state.mistakes.length ? state.mistakes.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.original)} -> ${escapeHtml(item.correct)}</h3>
          <p class="item-meta">${escapeHtml(item.explanation)}</p>
        </div>
        <span class="badge rose">${escapeHtml(item.type)}</span>
      </div>
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
        <span class="badge blue">Last: ${escapeHtml(item.lastReviewed || "Not reviewed yet")}</span>
        <span class="badge yellow">Next: ${escapeHtml(item.nextReview || todayKey())}</span>
      </div>
      ${actions("mistake", item.id, true, "Reviewed")}
    </article>
  `).join("") : `<p class="empty">No mistakes yet.</p>`;
}

function renderShadowing() {
  document.getElementById("shadowList").innerHTML = state.shadowing.length ? state.shadowing.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.original)}</h3>
          <p class="item-meta">${escapeHtml(item.chinese)}</p>
        </div>
        <span class="badge">Practiced ${item.practiceCount} times</span>
      </div>
      <div class="detail-grid">
        ${detail("Chunking", item.chunking)}
        ${detail("Weak form or pronunciation note", item.note)}
        ${detail("Last reviewed date", item.lastReviewed || "Not reviewed yet")}
        ${detail("Next review date", item.nextReview || todayKey())}
      </div>
      <div class="status-checks">
        <label><input type="checkbox" data-action="toggle-shadow" data-field="smooth" data-id="${item.id}" ${item.smooth ? "checked" : ""}> I can say it smoothly</label>
        <label><input type="checkbox" data-action="toggle-shadow" data-field="unclear" data-id="${item.id}" ${item.unclear ? "checked" : ""}> I still can't hear it clearly</label>
      </div>
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
        <span class="badge ${item.smooth ? "" : "yellow"}">${item.smooth ? "Smooth" : "Not smooth yet"}</span>
        <span class="badge ${item.unclear ? "rose" : "blue"}">${item.unclear ? "Still unclear" : "Can hear it"}</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="practice" data-type="shadow" data-id="${item.id}">I practiced once</button>
        <button class="secondary-button" data-action="review" data-type="shadow" data-id="${item.id}">Reviewed</button>
        <button class="secondary-button" data-action="edit" data-type="shadow" data-id="${item.id}">Edit</button>
        <button class="danger-button" data-action="delete" data-type="shadow" data-id="${item.id}">Delete</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No shadowing sentences yet.</p>`;
}

function renderWritingExamples() {
  document.getElementById("writingList").innerHTML = state.writingExamples.length ? state.writingExamples.map((item) => `
    <article class="item-card">
      <div class="item-head">
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="item-meta">${escapeHtml(item.topic)} · ${escapeHtml(item.date)}</p>
        </div>
        <span class="badge ${item.status === "Mastered" ? "" : item.status === "Learning" ? "yellow" : "blue"}">${escapeHtml(item.status)}</span>
      </div>
      <div class="detail-grid">
        ${detail("My original writing", item.original)}
        ${detail("Corrected version", item.corrected)}
        ${detail("Chinese explanation", item.explanation)}
        ${detail("Useful sentences", item.useful)}
        ${detail("Vocabulary from the writing", item.vocabulary)}
        ${detail("Last reviewed date", item.lastReviewed || "Not reviewed yet")}
        ${detail("Next review date", item.nextReview || todayKey())}
      </div>
      <div class="badge-row">
        <span class="badge">Reviewed ${item.reviewCount} times</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button" data-action="review" data-type="writing" data-id="${item.id}">Mark as reviewed</button>
        <button class="secondary-button" data-action="mastered" data-type="writing" data-id="${item.id}">Mark as mastered</button>
        <button class="secondary-button" data-action="edit" data-type="writing" data-id="${item.id}">Edit</button>
        <button class="danger-button" data-action="delete" data-type="writing" data-id="${item.id}">Delete</button>
      </div>
    </article>
  `).join("") : `<p class="empty">No writing examples yet.</p>`;
}

function detail(title, value) {
  return `<div class="detail"><strong>${title}</strong><p>${escapeHtml(value || "-")}</p></div>`;
}

function actions(type, id, review = false, reviewLabel = "Review +1") {
  return `
    <div class="card-actions">
      ${review ? `<button class="secondary-button" data-action="review" data-type="${type}" data-id="${id}">${reviewLabel}</button>` : ""}
      <button class="secondary-button" data-action="edit" data-type="${type}" data-id="${id}">Edit</button>
      <button class="danger-button" data-action="delete" data-type="${type}" data-id="${id}">Delete</button>
    </div>
  `;
}

function bindForms() {
  document.getElementById("resetPlan").addEventListener("click", () => {
    state.plan[todayKey()] = {};
    saveState();
  });

  document.getElementById("completeReviewTask").addEventListener("click", () => {
    todayPlan().review = true;
    saveState();
    showSection("dashboard");
  });

  document.getElementById("logDate").value = todayKey();
  document.getElementById("logForm").addEventListener("submit", saveLog);
  document.getElementById("syncPlanToLog").addEventListener("click", syncPlanToLog);
  document.getElementById("syncVocabToLog").addEventListener("click", syncVocabToLog);
  document.getElementById("syncShadowToLog").addEventListener("click", syncShadowToLog);
  document.getElementById("syncReviewToLog").addEventListener("click", syncReviewToLog);
  document.getElementById("vocabForm").addEventListener("submit", saveVocab);
  document.getElementById("mistakeForm").addEventListener("submit", saveMistake);
  document.getElementById("shadowForm").addEventListener("submit", saveShadow);
  document.getElementById("writingForm").addEventListener("submit", saveWriting);

  document.getElementById("clearLogForm").addEventListener("click", clearLogForm);
  document.getElementById("clearVocabForm").addEventListener("click", clearVocabForm);
  document.getElementById("clearMistakeForm").addEventListener("click", clearMistakeForm);
  document.getElementById("clearShadowForm").addEventListener("click", clearShadowForm);
  document.getElementById("clearWritingForm").addEventListener("click", clearWritingForm);
  document.getElementById("exportData").addEventListener("click", exportData);
  document.getElementById("importData").addEventListener("change", importData);

  document.body.addEventListener("click", handleCardAction);
}

function saveLog(event) {
  event.preventDefault();
  const item = {
    id: document.getElementById("logId").value || makeId("log"),
    date: document.getElementById("logDate").value,
    hours: document.getElementById("logHours").value,
    listening: document.getElementById("logListening").value.trim(),
    comprehension: document.getElementById("logComprehension").value,
    words: document.getElementById("logWords").value.trim(),
    sentences: document.getElementById("logSentences").value.trim(),
    shadowing: document.getElementById("logShadowing").value.trim(),
    speaking: document.getElementById("logSpeaking").value.trim(),
    writing: document.getElementById("logWriting").value.trim(),
    notes: document.getElementById("logNotes").value.trim()
  };
  upsert("logs", item);
  clearLogForm();
  saveState();
}

function syncPlanToLog() {
  const details = todayPlan().details || {};
  setValue("logListening", details.listening || "");
  setValue("logSpeaking", details.speaking || "");
  setValue("logWriting", details.writing || "");
  appendValue("logWords", details.vocabulary || "");
  appendValue("logShadowing", details.shadowing || "");
  appendValue("logNotes", details.review ? `Review plan: ${details.review}` : "");
}

function syncVocabToLog() {
  const words = state.vocabulary.slice(0, 12).map((item) => `${item.word} = ${item.chinese}`).join("\n");
  appendValue("logWords", words);
}

function syncShadowToLog() {
  const sentences = state.shadowing.slice(0, 8).map((item) => item.original).join("\n");
  appendValue("logShadowing", sentences);
  appendValue("logSentences", sentences);
}

function syncReviewToLog() {
  const due = reviewItems();
  const parts = [
    due.vocab.length ? `Vocabulary reviewed: ${due.vocab.map((item) => item.word).join(", ")}` : "",
    due.mistakes.length ? `Mistakes reviewed: ${due.mistakes.map((item) => item.correct).join("; ")}` : "",
    due.shadowing.length ? `Shadowing practiced: ${due.shadowing.map((item) => item.original).join(" / ")}` : "",
    due.writing.length ? `Writing examples reviewed: ${due.writing.map((item) => item.title).join(", ")}` : ""
  ].filter(Boolean);
  appendValue("logNotes", parts.join("\n"));
}

function setValue(id, value) {
  if (!value) return;
  document.getElementById(id).value = value;
}

function appendValue(id, value) {
  if (!value) return;
  const field = document.getElementById(id);
  field.value = field.value ? `${field.value}\n${value}` : value;
}

function saveVocab(event) {
  event.preventDefault();
  const existing = state.vocabulary.find((item) => item.id === document.getElementById("vocabId").value);
  const item = {
    id: document.getElementById("vocabId").value || makeId("vocab"),
    word: document.getElementById("vocabWord").value.trim(),
    chinese: document.getElementById("vocabChinese").value.trim(),
    example: document.getElementById("vocabExample").value.trim(),
    own: document.getElementById("vocabOwn").value.trim(),
    status: document.getElementById("vocabStatus").value,
    reviewCount: existing?.reviewCount || 0,
    lastReviewed: existing?.lastReviewed || "",
    nextReview: existing?.nextReview || todayKey()
  };
  upsert("vocabulary", item);
  clearVocabForm();
  saveState();
}

function saveMistake(event) {
  event.preventDefault();
  const existing = state.mistakes.find((item) => item.id === document.getElementById("mistakeId").value);
  const item = {
    id: document.getElementById("mistakeId").value || makeId("mistake"),
    original: document.getElementById("mistakeOriginal").value.trim(),
    correct: document.getElementById("mistakeCorrect").value.trim(),
    explanation: document.getElementById("mistakeExplanation").value.trim(),
    type: document.getElementById("mistakeType").value,
    reviewCount: existing?.reviewCount || 0,
    lastReviewed: existing?.lastReviewed || "",
    nextReview: existing?.nextReview || todayKey()
  };
  upsert("mistakes", item);
  clearMistakeForm();
  saveState();
}

function saveShadow(event) {
  event.preventDefault();
  const existing = state.shadowing.find((item) => item.id === document.getElementById("shadowId").value);
  const item = {
    id: document.getElementById("shadowId").value || makeId("shadow"),
    original: document.getElementById("shadowOriginal").value.trim(),
    chinese: document.getElementById("shadowChinese").value.trim(),
    chunking: document.getElementById("shadowChunking").value.trim(),
    note: document.getElementById("shadowNote").value.trim(),
    practiceCount: existing?.practiceCount || 0,
    reviewCount: existing?.reviewCount || 0,
    lastReviewed: existing?.lastReviewed || "",
    nextReview: existing?.nextReview || todayKey(),
    smooth: existing?.smooth || false,
    unclear: existing?.unclear || false
  };
  upsert("shadowing", item);
  clearShadowForm();
  saveState();
}

function saveWriting(event) {
  event.preventDefault();
  const existing = state.writingExamples.find((item) => item.id === document.getElementById("writingId").value);
  const item = {
    id: document.getElementById("writingId").value || makeId("writing"),
    title: document.getElementById("writingTitle").value.trim(),
    date: document.getElementById("writingDate").value,
    topic: document.getElementById("writingTopic").value.trim(),
    original: document.getElementById("writingOriginal").value.trim(),
    corrected: document.getElementById("writingCorrected").value.trim(),
    explanation: document.getElementById("writingExplanation").value.trim(),
    useful: document.getElementById("writingUseful").value.trim(),
    vocabulary: document.getElementById("writingVocabulary").value.trim(),
    reviewCount: existing?.reviewCount || 0,
    lastReviewed: existing?.lastReviewed || "",
    nextReview: existing?.nextReview || todayKey(),
    status: document.getElementById("writingStatus").value
  };
  upsert("writingExamples", item);
  clearWritingForm();
  saveState();
}

function upsert(collection, item) {
  const index = state[collection].findIndex((entry) => entry.id === item.id);
  if (index >= 0) state[collection][index] = item;
  else state[collection].unshift(item);
}

function handleCardAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, type, id } = button.dataset;
  if (action === "speak") {
    speakText(button.dataset.text || "");
    return;
  }

  if (action === "toggle-shadow") {
    const item = state.shadowing.find((entry) => entry.id === id);
    if (!item) return;
    item[button.dataset.field] = button.checked;
    saveState();
    return;
  }

  const collection = collectionFor(type);
  const item = state[collection].find((entry) => entry.id === id);
  if (!item) return;

  if (action === "delete") {
    state[collection] = state[collection].filter((entry) => entry.id !== id);
    saveState();
  }

  if (action === "review") {
    markReviewed(item);
    if (type === "writing" && item.status === "New") item.status = "Learning";
    saveState();
  }

  if (action === "mastered") {
    item.status = "Mastered";
    markReviewed(item);
    saveState();
  }

  if (action === "practice") {
    item.practiceCount += 1;
    saveState();
  }

  if (action === "edit") fillEditForm(type, item);
}

function speakText(text) {
  if (!text || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.82;
  window.speechSynthesis.speak(utterance);
}

function markReviewed(item) {
  item.reviewCount = (Number(item.reviewCount) || 0) + 1;
  item.lastReviewed = todayKey();
  item.nextReview = addDays(todayKey(), nextReviewDelay(item.reviewCount));
}

function collectionFor(type) {
  return {
    log: "logs",
    vocab: "vocabulary",
    mistake: "mistakes",
    shadow: "shadowing",
    writing: "writingExamples"
  }[type];
}

function fillEditForm(type, item) {
  if (type === "log") {
    document.getElementById("logId").value = item.id;
    document.getElementById("logDate").value = item.date;
    document.getElementById("logHours").value = item.hours || "";
    document.getElementById("logListening").value = item.listening;
    document.getElementById("logComprehension").value = item.comprehension;
    document.getElementById("logWords").value = item.words;
    document.getElementById("logSentences").value = item.sentences;
    document.getElementById("logShadowing").value = item.shadowing;
    document.getElementById("logSpeaking").value = item.speaking;
    document.getElementById("logWriting").value = item.writing;
    document.getElementById("logNotes").value = item.notes;
    showSection("log");
  }
  if (type === "vocab") {
    document.getElementById("vocabId").value = item.id;
    document.getElementById("vocabWord").value = item.word;
    document.getElementById("vocabChinese").value = item.chinese;
    document.getElementById("vocabExample").value = item.example;
    document.getElementById("vocabOwn").value = item.own;
    document.getElementById("vocabStatus").value = item.status;
    showSection("vocabulary");
  }
  if (type === "mistake") {
    document.getElementById("mistakeId").value = item.id;
    document.getElementById("mistakeOriginal").value = item.original;
    document.getElementById("mistakeCorrect").value = item.correct;
    document.getElementById("mistakeExplanation").value = item.explanation;
    document.getElementById("mistakeType").value = item.type;
    showSection("mistakes");
  }
  if (type === "shadow") {
    document.getElementById("shadowId").value = item.id;
    document.getElementById("shadowOriginal").value = item.original;
    document.getElementById("shadowChinese").value = item.chinese;
    document.getElementById("shadowChunking").value = item.chunking;
    document.getElementById("shadowNote").value = item.note;
    showSection("shadowing");
  }
  if (type === "writing") {
    document.getElementById("writingId").value = item.id;
    document.getElementById("writingTitle").value = item.title;
    document.getElementById("writingDate").value = item.date;
    document.getElementById("writingTopic").value = item.topic;
    document.getElementById("writingOriginal").value = item.original;
    document.getElementById("writingCorrected").value = item.corrected;
    document.getElementById("writingExplanation").value = item.explanation;
    document.getElementById("writingUseful").value = item.useful;
    document.getElementById("writingVocabulary").value = item.vocabulary;
    document.getElementById("writingStatus").value = item.status;
    showSection("writingExamples");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSection(sectionId) {
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.section === sectionId));
  document.querySelectorAll(".panel").forEach((panel) => panel.classList.toggle("active", panel.id === sectionId));
}

function clearLogForm() {
  document.getElementById("logForm").reset();
  document.getElementById("logId").value = "";
  document.getElementById("logDate").value = todayKey();
}

function clearVocabForm() {
  document.getElementById("vocabForm").reset();
  document.getElementById("vocabId").value = "";
}

function clearMistakeForm() {
  document.getElementById("mistakeForm").reset();
  document.getElementById("mistakeId").value = "";
}

function clearShadowForm() {
  document.getElementById("shadowForm").reset();
  document.getElementById("shadowId").value = "";
}

function clearWritingForm() {
  document.getElementById("writingForm").reset();
  document.getElementById("writingId").value = "";
  document.getElementById("writingDate").value = todayKey();
}

function exportData() {
  const payload = JSON.stringify({
    app: "English Fluency Tracker",
    version: 3,
    exportedAt: new Date().toISOString(),
    data: state
  }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `english-fluency-tracker-${todayKey()}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function importData(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const imported = JSON.parse(reader.result);
      const data = imported.data || imported;
      state = normalizeState(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      clearLogForm();
      clearVocabForm();
      clearMistakeForm();
      clearShadowForm();
      clearWritingForm();
      renderAll();
      showSection("dashboard");
    } catch {
      alert("Sorry, this JSON file could not be imported.");
    } finally {
      event.target.value = "";
    }
  });
  reader.readAsText(file);
}

function renderAll() {
  renderDashboard();
  renderReviewToday();
  renderPlan();
  renderLogs();
  renderVocabulary();
  renderMistakes();
  renderShadowing();
  renderWritingExamples();
}

function init() {
  renderNavigation();
  bindForms();
  document.getElementById("writingDate").value = todayKey();
  renderAll();
}

init();
