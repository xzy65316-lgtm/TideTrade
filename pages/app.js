(() => {
  "use strict";

  const params = new URLSearchParams(location.search);
  const alternate = window.HUILU_INTRO;
  const selectedIntro = Boolean(alternate) && params.get("course") === "intro";
  const raw = selectedIntro ? alternate : window.COURSE;
  const list = value => Array.isArray(value) ? value : [];
  const words = value => typeof value === "string" ? value.trim() : "";
  const hasId = item => item && typeof item.id === "string" && item.id.trim() !== "";
  const unique = items => [...new Map(items.filter(hasId).map(item => [item.id, item])).values()];
  const lessons = unique(list(raw?.lessons)).map(lesson => ({
    ...lesson,
    title: words(lesson.title) || lesson.id,
    sources: list(lesson.sources).filter(id => typeof id === "string"),
    questions: list(lesson.questions)
  }));
  const photos = unique(list(raw?.photos)).map(photo => ({ ...photo, title: words(photo.title) || photo.id }));
  const photoById = new Map(photos.map(photo => [photo.id, photo]));
  const courseTitle = words(raw?.title) || "国际金融";
  const page = document.querySelector("#page");
  const dialog = document.querySelector("#photo-dialog");
  const courseId = words(raw?.id);
  const storageKey = "huilu-international-finance.v1" + (courseId && courseId !== "intro" ? "." + courseId : "") + (raw?.photoStatus ? ".demo" : "");
  const svgNS = "http://www.w3.org/2000/svg";
  const nav = [...document.querySelectorAll(".navigation button")];

  let storageWorks = true;
  let storageMessage = "";
  let state = readState();
  let currentView = "study";
  let quiz = null;
  let libraryQuery = "";
  let libraryCategory = "";
  let photoOpener = null;
  let cleanupPhotoZoom = null;

  if (alternate) {
    const switcher = document.querySelector("#course-switch");
    switcher.href = selectedIntro ? "index.html?mode=study" : "index.html?course=intro";
    switcher.textContent = selectedIntro ? "切换到教材版" : "切换到先修版";
    switcher.hidden = false;
  }

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS(svgNS, "svg");
    const use = document.createElementNS(svgNS, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#i-" + name);
    svg.append(use);
    return svg;
  }

  function button(label, action, tone = "secondary", symbol) {
    const control = element("button", "button " + tone);
    control.type = "button";
    if (symbol) control.append(icon(symbol));
    control.append(document.createTextNode(label));
    control.addEventListener("click", action);
    return control;
  }

  function actionRow(...controls) {
    const group = element("div", "actions");
    group.append(...controls);
    return group;
  }

  function readState() {
    const initial = { byId: new Map(), feedback: "" };
    let stored;
    try {
      stored = localStorage.getItem(storageKey);
    } catch {
      storageWorks = false;
      storageMessage = "浏览器无法使用本机存储。导出学习记录可保留本次作答数据。";
      return initial;
    }
    if (stored === null) return initial;
    try {
      const parsed = JSON.parse(stored);
      const entries = list(parsed?.lessons).filter(hasId).map(record => [record.id, record]);
      return { byId: new Map(entries), feedback: words(parsed?.feedback) };
    } catch {
      storageMessage = "原有学习记录无法读取，本次从空白记录开始。";
      return initial;
    }
  }

  function persist() {
    if (!storageWorks) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ lessons: [...state.byId.values()], feedback: state.feedback }));
    } catch {
      storageWorks = false;
      storageMessage = "浏览器无法写入本机存储。导出学习记录可保留本次作答数据。";
    }
    updateStorageNotice();
  }

  function recordFor(lesson, create = false) {
    let record = state.byId.get(lesson.id);
    if (!record && create) {
      record = { id: lesson.id, passedAt: null, questions: {} };
      state.byId.set(lesson.id, record);
    }
    if (record && (!record.questions || typeof record.questions !== "object")) record.questions = {};
    return record;
  }

  function questionRecord(lesson, index) {
    return recordFor(lesson)?.questions[index];
  }

  function isPassed(lesson) {
    return hasQuiz(lesson) && lesson.questions.every((_, index) => questionRecord(lesson, index)?.cleared === true);
  }

  function validQuestion(question) {
    return question && words(question.q) && Array.isArray(question.options) && question.options.length >= 2 &&
      question.options.every(option => typeof option === "string") && Number.isInteger(question.answer) &&
      question.answer >= 0 && question.answer < question.options.length;
  }

  function hasQuiz(lesson) {
    return lesson.questions.length > 0 && lesson.questions.every(validQuestion);
  }

  function wrongQuestions() {
    return lessons.flatMap(lesson => lesson.questions.flatMap((question, index) =>
      validQuestion(question) && questionRecord(lesson, index)?.wrong ? [{ lesson, index, question }] : []
    ));
  }

  function completedCount() {
    return lessons.filter(isPassed).length;
  }

  function updateStorageNotice() {
    document.querySelector("#storage-indicator").textContent = storageWorks ? "离线 · 本机保存" : "离线 · 本次临时保存";
    const old = page.querySelector(".storage-notice");
    if (storageMessage && !old) {
      const notice = element("div", "notice storage-notice");
      notice.setAttribute("role", "status");
      notice.append(icon("info"), document.createTextNode(storageMessage));
      page.prepend(notice);
    }
  }

  function updateNav(view) {
    const section = view === "lesson" || view === "quiz" || view === "complete" ? "study" :
      view === "review-quiz" ? "review" : view;
    nav.forEach(control => {
      if (control.dataset.view === section) control.setAttribute("aria-current", "page");
      else control.removeAttribute("aria-current");
    });
    const wrong = wrongQuestions().length;
    const count = document.querySelector("#nav-wrong");
    count.hidden = wrong === 0;
    count.textContent = wrong;
  }

  function render(view, content, focus = true) {
    currentView = view;
    page.replaceChildren(content);
    updateNav(view);
    updateStorageNotice();
    if (focus) {
      const heading = page.querySelector("h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      window.scrollTo(0, 0);
    }
  }

  function header(title, description, label) {
    const head = element("header", "page-header");
    const text = element("div");
    if (label) text.append(element("p", "eyebrow", label));
    text.append(element("h1", "", title));
    if (description) text.append(element("p", "", description));
    head.append(text);
    return head;
  }

  function blank(title, description, symbol, control) {
    const panel = element("section", "empty");
    panel.append(iconTile(symbol), element("h2", "", title), element("p", "", description));
    if (control) panel.append(control);
    return panel;
  }

  function iconTile(symbol, className = "section-icon") {
    const tile = element("div", className);
    tile.append(icon(symbol));
    return tile;
  }

  function progress(value, max, label) {
    const bar = element("progress");
    bar.max = Math.max(max, 1);
    bar.value = value;
    bar.setAttribute("aria-label", label);
    return bar;
  }

  function back(label, action) {
    const bar = element("div", "backbar");
    bar.append(button(label, action, "text", "back"));
    return bar;
  }

  function showStudy(focus = true) {
    quiz = null;
    const content = document.createDocumentFragment();
    const head = header("国际金融考前复习", words(raw?.subtitle) || "按专题阅读讲解、练习考试题型。");
    head.classList.add("study-heading");
    content.append(head);
    if (!lessons.length) {
      content.append(blank("课程尚未导入", "课程文件载入后，这里会显示专题目录。", "book"));
      render("study", content, focus);
      return;
    }

    const layout = element("div", "study-layout");
    const main = element("div", "study-main");
    const side = element("aside", "study-side");
    side.setAttribute("aria-label", "复习计划与进度");
    const recommended = lessons.find(lesson => hasQuiz(lesson) && !isPassed(lesson));
    if (recommended) main.append(studyCase(recommended));
    main.append(studyDirectory(recommended));
    side.append(studyProgress(), studySchedule());
    if (courseId === "textbook-v1") side.append(studyQuestions());
    layout.append(main, side);
    content.append(layout);
    render("study", content, focus);
  }

  function studyCase(lesson) {
    const index = nextUnanswered(lesson);
    const question = lesson.questions[index];
    const panel = element("section", "study-case");
    const firstExchange = lesson.id === "fx-quotes" && index === 0;
    const context = firstExchange ? "同一笔 1,000 美元的货款，昨天能换 7,100 元，今天能换 7,250 元。" : words(lesson.scene);
    panel.append(element("p", "eyebrow", lesson.title + " · 情境题"), element("p", "case-context", context));
    const title = element("h2", "", firstExchange ? "哪种货币相对贬值了？" : question.q);
    title.id = "preview-question";
    panel.append(title);

    let selected = null;
    const submit = button("提交答案", () => startQuiz(lesson, undefined, selected), "primary");
    submit.disabled = true;
    const options = questionChoices(question, index => {
      selected = index;
      submit.disabled = false;
    });
    options.setAttribute("aria-labelledby", title.id);
    panel.append(options, actionRow(submit, button("先看讲解", () => showLesson(lesson), "secondary")));
    return panel;
  }

  function studyDirectory(recommended) {
    const section = element("section", "study-directory");
    const heading = element("div", "section-heading");
    heading.append(element("h2", "", "专题目录"), element("span", "muted", lessons.length + " 个专题"));
    const rows = element("ol", "topic-list");
    lessons.forEach((lesson, index) => {
      const passed = isPassed(lesson);
      const started = Boolean(recordFor(lesson));
      const status = passed ? "已完成" : started ? "学习中" : "待学习";
      const row = element("li");
      const link = element("button", "topic-row");
      link.type = "button";
      const description = element("span", "topic-name");
      description.append(element("strong", "", lesson.title));
      if (words(lesson.chapter)) description.append(element("small", "", "教材" + lesson.chapter));
      const flag = element("span", "topic-status", status);
      link.append(element("span", "topic-number", String(index + 1).padStart(2, "0")), description, flag, icon("arrow"));
      if (lesson === recommended) link.classList.add("is-current");
      if (passed) flag.classList.add("is-complete");
      link.addEventListener("click", () => showLesson(lesson));
      row.append(link);
      rows.append(row);
    });
    section.append(heading, rows);
    return section;
  }

  function studyProgress() {
    const panel = element("section", "study-panel progress-panel");
    const count = completedCount();
    const label = element("div", "section-heading");
    label.append(element("h2", "", "学习进度"), element("span", "progress-total", count + " / " + lessons.length));
    const reviewCount = wrongQuestions().length;
    panel.append(label, progress(count, lessons.length, "已完成专题数"),
      button(reviewCount ? "复习 " + reviewCount + " 道错题" : "查看学习记录", reviewCount ? showReview : showRecords, "text"));
    return panel;
  }

  function studySchedule() {
    const panel = element("section", "study-panel study-plan");
    panel.append(element("h2", "", "每天 1 小时"));
    const rhythm = element("ol", "study-rhythm");
    [["回想", 5], ["学专题与练题", 40], ["回顾错题", 10], ["口头复述", 5]].forEach(([label, minutes]) => {
      const step = element("li");
      step.append(element("span", "", label), element("strong", "", minutes + " 分钟"));
      rhythm.append(step);
    });
    panel.append(rhythm);

    const days = list(raw?.plan);
    if (days.length) {
      const schedule = element("details", "study-days");
      schedule.append(element("summary", "", "七天复习计划"));
      const scheduleList = element("ol");
      days.forEach(day => {
        const item = element("li");
        item.append(element("strong", "", day.title), element("p", "", day.task));
        const links = list(day.lessons).map(id => lessons.find(lesson => lesson.id === id)).filter(Boolean);
        if (links.length) {
          item.append(actionRow(...links.map(lesson => button(lesson.title, () => showLesson(lesson), "text"))));
        }
        scheduleList.append(item);
      });
      schedule.append(scheduleList);
      panel.append(schedule);
    }
    return panel;
  }

  function studyQuestions() {
    const panel = element("section", "study-panel problem-index");
    panel.append(element("h2", "", "从一个问题开始"));
    const topics = [
      ["bop-ledger", "海外客户付了款，为什么账上要记两笔？"],
      ["currency-options", "汇价高过执行价，为什么行权还可能亏钱？"],
      ["corporate-fx-risk", "投标结果还没出，能先控制汇率风险吗？"]
    ];
    const items = element("ul");
    topics.forEach(([id, question]) => {
      const lesson = lessons.find(item => item.id === id);
      if (!lesson) return;
      const item = element("li");
      item.append(button(question, () => showLesson(lesson), "text", "arrow"));
      items.append(item);
    });
    panel.append(items);
    return panel;
  }

  function lessonSection(title, body, symbol, tone = "") {
    const section = element("section", "lesson-card " + tone);
    const details = element("div");
    details.append(element("h2", "", title), body);
    section.append(iconTile(symbol), details);
    return section;
  }

  function optionChart() {
    const chart = document.querySelector("#option-chart-template").content.cloneNode(true);
    const slider = chart.querySelector("#option-price");
    const price = chart.querySelector("#option-value");
    const toggles = [...chart.querySelectorAll("[data-kind]")];
    const curve = chart.querySelector("[data-curve]");
    const cursor = chart.querySelector("[data-cursor]");
    const point = chart.querySelector("[data-point]");
    const balance = chart.querySelector("[data-balance]");
    const exercise = chart.querySelector("[data-exercise]");
    const profit = chart.querySelector("[data-profit]");
    const even = chart.querySelector("[data-even]");
    const strike = 700;
    const premium = 10;
    const contract = 1000;
    const x = cents => 48 + (cents - 660) * 6;
    const y = yuan => 145 - yuan * 0.37;
    const display = cents => (cents / 100).toFixed(2);
    let direction = 1;

    function update() {
      const spot = Math.round(Number(slider.value) * 100);
      const valueAt = cents => (Math.max((cents - strike) * direction, 0) - premium) * contract / 100;
      const breakEven = strike + premium * direction;
      const outcome = valueAt(spot);
      const priceGap = (spot - strike) * direction;
      price.textContent = display(spot);
      slider.setAttribute("aria-valuetext", display(spot) + " 元／美元");
      curve.setAttribute("d", [660, strike, 740].map((cents, index) =>
        (index ? "L" : "M") + x(cents) + " " + y(valueAt(cents))).join(" "));
      cursor.setAttribute("d", "M" + x(spot) + " 24V183");
      point.setAttribute("cx", x(spot));
      point.setAttribute("cy", y(outcome));
      balance.setAttribute("cx", x(breakEven));
      exercise.textContent = priceGap > 0 ? "行权" : priceGap < 0 ? "放弃行权" : "平价，行权价值为 0";
      profit.textContent = (outcome < 0 ? "−" : outcome > 0 ? "+" : "") + Math.abs(outcome) + " 元";
      even.textContent = display(breakEven) + " 元／美元";
    }

    toggles.forEach(toggle => toggle.addEventListener("click", () => {
      direction = toggle.dataset.kind === "call" ? 1 : -1;
      toggles.forEach(control => control.setAttribute("aria-pressed", String(control === toggle)));
      update();
    }));
    slider.addEventListener("input", update);
    update();
    return chart;
  }

  function showLesson(lesson) {
    quiz = null;
    const reader = element("div", "reader");
    const number = lessons.indexOf(lesson) + 1;
    const passed = isPassed(lesson);
    const context = ["专题 " + number, words(lesson.chapter), passed ? "已完成" : ""].filter(Boolean).join(" · ");
    reader.append(back("返回专题目录", showStudy), header(lesson.title, null, context));
    const lessonSections = [
      ["案例背景", lesson.scene, "record", "scene"],
      ["概念讲解", lesson.concept, "book", ""],
      ["算例", lesson.example, "record", ""],
      ["教材批注重点", lesson.focus, "flag", "focus-topic"],
      ["补充考点", lesson.supplement, "info", ""]
    ];
    lessonSections.forEach(([label, text, symbol, tone]) => {
      if (words(text)) reader.append(lessonSection(label, element("p", "", text), symbol, tone));
      if (label === "算例" && lesson.id === "currency-options") reader.append(optionChart());
    });
    const sources = [...new Set(lesson.sources)].map(id => photoById.get(id)).filter(Boolean);
    const materials = element("div");
    if (sources.length) {
      const links = element("div", "source-links");
      sources.forEach(photo => links.append(button(photo.title, () => openPhoto(photo), "secondary", "image")));
      materials.append(links);
    }
    if (!sources.length || sources.length < new Set(lesson.sources).size) {
      const message = !sources.length ? photos.length ? "本专题暂无关联教材原图。" :
        words(raw?.photoStatus) || "教材原图尚未导入。" : "部分关联原图尚未导入。";
      materials.append(element("p", "muted", message));
    }
    reader.append(lessonSection("教材原图", materials, "book"));
    if (hasQuiz(lesson)) {
      const label = passed ? "再练一遍" : recordFor(lesson) ? "继续答题" : "开始答题";
      reader.append(actionRow(button(label, () => startQuiz(lesson), "primary", "arrow")));
    } else {
      reader.append(element("p", "notice", "本专题题目尚未完整导入。"));
    }
    render("lesson", reader);
  }

  function nextUnanswered(lesson) {
    return lesson.questions.findIndex((_, index) => !questionRecord(lesson, index)?.cleared);
  }

  function startQuiz(lesson, reviewIndex, selected = null) {
    const inReview = Number.isInteger(reviewIndex);
    const repeat = !inReview && isPassed(lesson);
    quiz = {
      lesson,
      mode: inReview ? "review" : repeat ? "repeat" : "lesson",
      index: inReview ? reviewIndex : repeat ? 0 : Math.max(0, nextUnanswered(lesson)),
      selected,
      result: null
    };
    if (selected === null) showQuiz();
    else checkAnswer(true);
  }

  function checkAnswer(fromHome = false) {
    if (!quiz || quiz.selected === null || quiz.result) return;
    const { lesson, index, selected, mode } = quiz;
    const question = lesson.questions[index];
    const correct = selected === question.answer;
    const lessonRecord = recordFor(lesson, true);
    const now = new Date().toISOString();
    const record = lessonRecord.questions[index] || {
      firstAnswer: selected,
      firstCorrect: correct,
      firstAnsweredAt: now,
      attempts: 0,
      cleared: false,
      wrong: false
    };
    record.attempts += 1;
    record.lastAnsweredAt = now;
    if (correct) {
      record.cleared = true;
      if (mode === "review") record.wrong = false;
    } else {
      record.wrong = true;
    }
    lessonRecord.questions[index] = record;
    const firstPass = !lessonRecord.passedAt && isPassed(lesson);
    if (firstPass) lessonRecord.passedAt = now;
    persist();
    quiz.result = correct ? "correct" : "wrong";
    showQuiz(fromHome === true);
    const feedback = page.querySelector(".answer-feedback");
    feedback.focus({ preventScroll: true });
  }

  function advanceQuiz() {
    if (!quiz?.result) return;
    if (quiz.result === "wrong") {
      quiz.selected = null;
      quiz.result = null;
      showQuiz(false);
      page.querySelector(".quiz-option")?.focus();
      return;
    }
    if (quiz.mode === "review") {
      showReview();
      return;
    }
    let next = quiz.index + 1;
    if (quiz.mode === "lesson") {
      next = nextUnanswered(quiz.lesson);
    }
    if (next < 0 || next >= quiz.lesson.questions.length) {
      showComplete(quiz.lesson, quiz.mode === "repeat");
      return;
    }
    quiz.index = next;
    quiz.selected = null;
    quiz.result = null;
    showQuiz();
  }

  function questionChoices(question, onSelect, selected = null, result = null) {
    const choices = element("div", "quiz-options");
    choices.setAttribute("role", "group");
    question.options.forEach((option, optionIndex) => {
      const choice = element("button", "quiz-option");
      choice.type = "button";
      choice.disabled = Boolean(result);
      choice.classList.toggle("is-selected", selected === optionIndex);
      if (selected === optionIndex && result) choice.classList.add("is-" + result);
      choice.setAttribute("aria-pressed", String(selected === optionIndex));
      choice.append(element("span", "option-letter", optionIndex < 26 ? String.fromCharCode(65 + optionIndex) : optionIndex + 1),
        element("span", "", option));
      choice.addEventListener("click", () => {
        [...choices.children].forEach((node, choiceIndex) => {
          const active = choiceIndex === optionIndex;
          node.classList.toggle("is-selected", active);
          node.setAttribute("aria-pressed", String(active));
        });
        onSelect(optionIndex);
      });
      choices.append(choice);
    });
    return choices;
  }

  function showQuiz(focus = true) {
    const { lesson, index, selected, result, mode } = quiz;
    const isReview = mode === "review";
    const number = index + 1;
    const total = lesson.questions.length;
    const question = lesson.questions[index];
    const reader = element("div", "reader");
    reader.append(
      isReview ? back("返回错题复习", showReview) : back("返回专题讲解", () => showLesson(lesson)),
      header(isReview ? "错题复习" : lesson.title, null, isReview ? lesson.title : "专题 " + (lessons.indexOf(lesson) + 1) + " · 练习")
    );
    const card = element("section", "quiz-card");
    const meta = element("div", "quiz-meta");
    meta.append(element("span", "eyebrow", "第 " + number + " 题" + (isReview ? "" : " / 共 " + total + " 题")),
      element("span", "muted", "单选题"));
    card.append(meta);
    if (!isReview) card.append(progress(number - (result === "correct" ? 0 : 1), total, "答题进度"));
    const title = element("h2", "", question.q);
    title.id = "question-title";
    card.append(title);
    const submit = button("提交答案", () => checkAnswer(), "primary", "check");
    submit.disabled = selected === null;
    const choices = questionChoices(question, index => {
      quiz.selected = index;
      submit.disabled = false;
    }, selected, result);
    choices.setAttribute("aria-labelledby", title.id);
    card.append(choices);
    if (result) {
      const feedback = element("div", "answer-feedback is-" + result);
      feedback.tabIndex = -1;
      feedback.setAttribute("role", "status");
      const correct = result === "correct";
      const message = correct ? isReview ? "答对了，已移出错题本" : "回答正确" : "这题还没答对";
      feedback.append(element("strong", "", message),
        element("p", "", words(question.why) || (correct ? "已记录本题。" : "回看题目条件后再试一次。")));
      const finished = mode === "lesson" ? isPassed(lesson) : number === total;
      const label = !correct ? "重试本题" : isReview ? "返回错题列表" : finished ? "查看练习结果" : "下一题";
      card.append(feedback, actionRow(button(label, advanceQuiz, "primary", correct ? "arrow" : "review")));
    } else {
      card.append(actionRow(submit));
    }
    reader.append(card);
    render(isReview ? "review-quiz" : "quiz", reader, focus);
  }

  function showComplete(lesson, repeat) {
    quiz = null;
    const reader = element("div", "reader");
    reader.append(header(lesson.title, null, "练习结果"));
    const panel = element("section", "completion");
    panel.append(element("h2", "", repeat ? "复习完成" : "专题练习完成"));
    const { firstAnswered, firstCorrect } = lessonStats(lesson);
    const wrong = wrongQuestions().filter(item => item.lesson === lesson).length;
    panel.append(element("p", "", "首答 " + firstCorrect + " / " + firstAnswered + " 题正确 · " + wrong + " 道待复习"));
    const next = lessons.find(item => !isPassed(item) && hasQuiz(item));
    const buttons = [];
    if (wrong) buttons.push(button("复习错题", showReview, "primary", "review"));
    if (next) buttons.push(button("阅读下一专题", () => showLesson(next), wrong ? "secondary" : "primary", "arrow"));
    buttons.push(button("查看知识导图", showGraph, "secondary", "graph"), button("返回专题目录", showStudy, "secondary"));
    panel.append(actionRow(...buttons));
    reader.append(panel);
    render("complete", reader);
  }

  function showReview() {
    quiz = null;
    const items = wrongQuestions();
    const content = document.createDocumentFragment();
    content.append(header("错题复习", "复练答对后，题目会移出错题本。"));
    if (!items.length) {
      content.append(blank("暂无待复习错题", "专题练习中答错的题会收录到这里。", "review",
        button("查看专题目录", showStudy, "secondary", "book")));
    } else {
      const results = element("div", "review-list");
      items.forEach(({ lesson, index, question }) => {
        const row = element("article", "review-card");
        const details = element("div");
        details.append(element("p", "eyebrow", lesson.title + " · 第 " + (index + 1) + " 题"), element("h2", "", question.q));
        row.append(details, button("复练", () => startQuiz(lesson, index), "secondary", "arrow"));
        results.append(row);
      });
      content.append(results);
    }
    render("review", content);
  }

  function localPhotoSource(source) {
    const value = words(source);
    if (!value || /^[\\/]{2}/.test(value)) return "";
    try {
      const url = new URL(value, location.href);
      return url.protocol === "file:" && !url.host ? url.href : "";
    } catch {
      return "";
    }
  }

  function openPhoto(photo) {
    photoOpener = document.activeElement;
    document.querySelector("#photo-title").textContent = photo.title;
    document.querySelector("#photo-note").textContent = [photoMetadata(photo), words(photo.note)].filter(Boolean).join("\n");
    const stage = document.querySelector("#photo-stage");
    stage.replaceChildren();
    const source = localPhotoSource(photo.src);
    if (source) {
      const image = element("img");
      image.alt = photo.title;
      image.draggable = false;
      image.addEventListener("load", () => {
        if (dialog.open && image.parentNode === stage && typeof window.Panzoom === "function") {
          enablePhotoZoom(stage, image);
        }
      }, { once: true });
      image.addEventListener("error", () => {
        if (image.parentNode === stage) stage.replaceChildren(element("p", "notice", "找不到教材原图，请检查本地资料文件。"));
      }, { once: true });
      image.src = source;
      stage.append(image);
    } else {
      stage.append(element("p", "notice", "教材原图文件尚不可用。"));
    }
    dialog.showModal();
  }

  function enablePhotoZoom(stage, image) {
    const viewport = element("div", "photo-viewport");
    stage.append(viewport);
    viewport.append(image);
    const zoom = window.Panzoom(image, {
      minScale: 1, maxScale: 5, canvas: true, panOnlyWhenZoomed: true, pinchAndPan: true, cursor: "grab"
    });
    const minus = button("缩小", () => zoom.zoomOut());
    const plus = button("放大", () => zoom.zoomIn());
    const reset = button("复位", () => zoom.reset());
    const scaleText = element("output", "photo-scale");
    const toolbar = actionRow(minus, plus, reset, scaleText);
    toolbar.classList.add("photo-zoom-tools");
    toolbar.setAttribute("role", "group");
    toolbar.setAttribute("aria-label", "原图缩放");
    stage.prepend(toolbar);

    function updateControls() {
      const scale = zoom.getScale();
      const value = Math.round(scale * 100) + "%";
      if (scaleText.textContent !== value) scaleText.textContent = value;
      minus.disabled = scale <= 1;
      plus.disabled = scale >= 5;
    }
    viewport.addEventListener("wheel", zoom.zoomWithWheel, { passive: false });
    image.addEventListener("panzoomchange", updateControls);
    updateControls();
    cleanupPhotoZoom = () => {
      zoom.destroy();
      viewport.removeEventListener("wheel", zoom.zoomWithWheel);
      image.removeEventListener("panzoomchange", updateControls);
      cleanupPhotoZoom = null;
    };
  }

  function searchText(value) {
    return String(value ?? "").normalize("NFKC").toLowerCase();
  }

  function photoMetadata(photo) {
    return [Number.isInteger(photo.pdfPage) ? "PDF 第 " + photo.pdfPage + " 页" : "",
      words(photo.bookPage) ? "书页 " + photo.bookPage : "", words(photo.category)].filter(Boolean).join(" · ");
  }

  function photoMatches(photo, query) {
    const chapters = lessons.filter(lesson => lesson.sources.includes(photo.id));
    const combined = searchText([photo.id, photo.title, photo.note, photo.src, photoMetadata(photo), ...list(photo.topics),
      ...chapters.flatMap(lesson => [lesson.title, lesson.concept])].filter(Boolean).join(" "));
    const normalized = searchText(query).trim();
    const pageLookup = normalized.match(/(pdf|书页|教材页)\s*(?:第\s*)?(\d+)\s*页?/);
    if (pageLookup) {
      const pageNumber = Number(pageLookup[2]);
      const printed = String(photo.bookPage || "").match(/\d+/g)?.map(Number) || [];
      const matches = pageLookup[1] === "pdf" ? photo.pdfPage === pageNumber :
        printed.length > 0 && pageNumber >= printed[0] && pageNumber <= printed[printed.length - 1];
      if (!matches) return false;
    }
    const pageNumbers = [...combined.matchAll(/(?:第\s*)?(\d+)\s*页|(?:^|[^a-z\d])p\.?\s*(\d+)(?!\d)/g)].map(match => match[1] || match[2]);
    const remaining = pageLookup ? normalized.replace(pageLookup[0], "") : normalized;
    return remaining.split(/\s+/).filter(Boolean).every(term => {
      const pageTerm = term.match(/^(?:第|p\.?)?(\d+)(?:页)?$/);
      if (!pageTerm) return combined.includes(term);
      if (pageNumbers.includes(pageTerm[1])) return true;
      return combined.split(/\D+/).includes(pageTerm[1]);
    });
  }

  function showLibrary() {
    const content = document.createDocumentFragment();
    content.append(header("教材原图", "按书页、PDF 序号或考点查找本地原图。"));
    if (!photos.length) {
      const status = words(raw?.photoStatus);
      content.append(blank(status || "教材原图尚未导入", status ? "可在专题目录查看讲解与自编练习。" :
        "导入教材索引及图片后，这里会显示可查看的原图。", "book"));
      render("library", content);
      return;
    }
    const label = element("label", "search-label");
    const field = element("div", "search-field");
    const input = element("input");
    input.type = "search";
    input.placeholder = "例如：第 12 页、汇率";
    input.value = libraryQuery;
    field.append(icon("search"), input);
    label.append(element("span", "", "搜索页码或考点"), field);
    const filterRow = element("div", "library-filters");
    filterRow.append(label);
    const categories = [...new Set(photos.map(photo => words(photo.category)).filter(Boolean))];
    const filter = element("select");
    if (categories.length) {
      const filterLabel = element("label", "search-label");
      ["", ...categories].forEach(category => {
        const option = element("option", "", category || "全部类型");
        option.value = category;
        filter.append(option);
      });
      filter.value = libraryCategory;
      filterLabel.append(element("span", "", "资料类型"), filter);
      filterRow.append(filterLabel);
    }
    const tally = element("p", "search-count");
    tally.setAttribute("role", "status");
    const results = element("div", "photo-list");

    function updateResults() {
      libraryQuery = input.value;
      libraryCategory = filter.value;
      const matching = photos.filter(photo => (!libraryCategory || photo.category === libraryCategory) && photoMatches(photo, libraryQuery));
      tally.textContent = matching.length + " / " + photos.length + " 张原图";
      results.replaceChildren(...matching.map(photo => {
        const tile = element("button", "photo-tile");
        tile.type = "button";
        const info = element("span");
        info.append(element("strong", "", photo.title));
        if (photoMetadata(photo)) info.append(element("small", "photo-meta", photoMetadata(photo)));
        if (words(photo.note)) info.append(element("small", "", photo.note));
        tile.append(iconTile("image"), info);
        tile.addEventListener("click", () => openPhoto(photo));
        return tile;
      }));
      if (!matching.length) results.append(blank("没有匹配的原图", "可换用其他页码或考点名称。", "search"));
    }

    input.addEventListener("input", updateResults);
    filter.addEventListener("change", updateResults);
    updateResults();
    content.append(filterRow, tally, results);
    render("library", content);
  }

  function knowledgePoints(lesson) {
    return words(lesson.concept)
      .split(/\r?\n+/)
      .map(line => line.trim().replace(/^(?:[-–•·*]\s*|[（(]?[\d一二三四五六七八九十]+[、.)）]\s*)/, ""))
      .filter(Boolean);
  }

  function conceptTerms(lesson) {
    return knowledgePoints(lesson).flatMap(point => {
      const explicit = [...point.matchAll(/【([^】]+)】|「([^」]+)」|「?([^\s，。；：:]{2,14})」?(?=是指)/g)];
      const heading = point.match(/^([^。；：:]{2,20})[：:]/);
      return [...new Set([...explicit.map(match => match[1] || match[2] || match[3]), ...(heading ? [heading[1]] : [])])];
    }).filter(term => term.length >= 2 && term.length <= 20);
  }

  function crossChapterLinks() {
    const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
    const custom = list(raw?.connections);
    if (custom.length) return custom.flatMap(([from, to, reason]) => {
      if (!byId.has(from) || !byId.has(to)) return [];
      return [byId.get(from).title + " ↔ " + byId.get(to).title + " · " + reason];
    });
    const links = [];
    lessons.forEach((lesson, index) => {
      lessons.slice(index + 1).forEach(other => {
        const sharedPhotos = [...new Set(lesson.sources)].filter(id => other.sources.includes(id) && photoById.has(id));
        const a = knowledgePoints(lesson).join("\n");
        const b = knowledgePoints(other).join("\n");
        const terms = [...new Set([...conceptTerms(lesson).filter(term => b.includes(term)),
          ...conceptTerms(other).filter(term => a.includes(term))])];
        if (!terms.length && !sharedPhotos.length) return;
        const reasons = [];
        if (terms.length) reasons.push("共同涉及" + terms.map(term => "「" + term + "」").join("、"));
        if (sharedPhotos.length) reasons.push("共用教材原图 " + sharedPhotos.map(id => photoById.get(id).title).join("、"));
        links.push(lesson.title + " ↔ " + other.title + " · " + reasons.join("。"));
      });
    });
    return links;
  }

  function showGraph() {
    const content = document.createDocumentFragment();
    const head = header("知识导图", "按专题查公式、概念和它们之间的关系。");
    if (lessons.length) {
      const print = button("打印思维导图", () => window.print(), "primary", "print");
      print.classList.add("no-print");
      head.append(print);
    }
    content.append(head);
    if (!lessons.length) {
      content.append(blank("课程尚未导入", "课程载入后，章节会显示在这里。", "graph"));
      render("graph", content);
      return;
    }
    const root = element("div", "graph-root");
    root.append(element("h2", "", courseTitle));
    const branches = element("ol", "graph-branches");
    lessons.forEach((lesson, index) => {
      const branch = element("li", "graph-chapter");
      const title = element("div", "graph-chapter-head");
      const caption = element("div");
      caption.append(element("h3", "", lesson.title));
      if (words(lesson.chapter)) caption.append(element("p", "graph-reference", lesson.chapter));
      title.append(element("span", "graph-number", index + 1), caption);
      branch.append(title);
      const points = element("ul", "graph-points");
      const concepts = knowledgePoints(lesson);
      (concepts.length ? concepts : ["本专题暂无概念讲解。"]).forEach(point => points.append(element("li", "", point)));
      branch.append(points);
      branches.append(branch);
    });
    content.append(root, branches);
    const links = crossChapterLinks();
    if (links.length) {
      const related = element("section", "graph-links");
      const items = element("ul");
      links.forEach(link => items.append(element("li", "", link)));
      related.append(element("h2", "", "章节关联"), items);
      content.append(related);
    }
    render("graph", content);
  }

  function lessonStats(lesson) {
    let answered = 0;
    let correct = 0;
    let attempts = 0;
    const questions = lesson.questions.flatMap((_, index) => {
      const entry = questionRecord(lesson, index);
      if (typeof entry?.firstCorrect !== "boolean") return [];
      answered++;
      if (entry.firstCorrect) correct++;
      attempts += entry.attempts || 0;
      return [{ ...entry, questionIndex: index }];
    });
    return {
      lessonId: lesson.id,
      title: lesson.title,
      passed: isPassed(lesson),
      passedAt: isPassed(lesson) ? recordFor(lesson)?.passedAt ?? null : null,
      questionCount: lesson.questions.length,
      firstAnswered: answered,
      firstCorrect: correct,
      attempts,
      questions
    };
  }

  function exportData(kind, status) {
    const exportedAt = new Date().toISOString();
    const payload = {
      schemaVersion: 1,
      kind,
      courseTitle,
      ...(courseId ? { courseId } : {}),
      exportedAt,
      wrong: wrongQuestions().map(({ lesson, index }) => ({ lessonId: lesson.id, questionIndex: index })),
      lessons: lessons.map(lessonStats)
    };
    if (kind === "feedback") payload.feedback = state.feedback;
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2) + "\n"], { type: "application/json" }));
    const link = element("a");
    link.href = url;
    link.download = "huilu-" + kind + "-" + exportedAt.slice(0, 10) + ".json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = "已发起 JSON 文件下载。";
  }

  function showRecords() {
    const content = document.createDocumentFragment();
    content.append(header("学习记录", "首答按每题第一次提交统计，重试与复练计入作答次数。"));
    const stats = lessons.map(lessonStats);
    const answered = stats.reduce((sum, row) => sum + row.firstAnswered, 0);
    const correct = stats.reduce((sum, row) => sum + row.firstCorrect, 0);
    const attempts = stats.reduce((sum, row) => sum + row.attempts, 0);
    const grid = element("div", "record-grid");
    const accuracy = answered ? Math.round(correct / answered * 100) + "%" : "—";
    const summary = [
      ["已完成", completedCount() + " / " + lessons.length, "专题"],
      ["首答正确率", accuracy, "答对 " + correct + " / 首答 " + answered + " 题"],
      ["累计作答", attempts, "次提交"],
      ["待复练", wrongQuestions().length, "道错题"]
    ];
    summary.forEach(([name, value, note]) => {
      const card = element("section", "data-card");
      card.append(element("h3", "", name), element("p", "stat-number", value), element("p", "", note));
      grid.append(card);
    });
    content.append(grid);

    if (stats.length) {
      const chapterCard = element("section", "data-card");
      chapterCard.append(element("h2", "", "按专题查看"));
      const table = element("table", "record-table");
      const scroll = element("div", "table-scroll");
      scroll.tabIndex = 0;
      scroll.setAttribute("role", "region");
      scroll.setAttribute("aria-label", "专题记录表");
      const head = table.createTHead().insertRow();
      ["专题", "完成状态", "首答正确 / 已首答", "作答次数"].forEach(title => {
        const cell = element("th", "", title);
        cell.scope = "col";
        head.append(cell);
      });
      const rows = table.createTBody();
      stats.forEach(stat => {
        const row = rows.insertRow();
        [stat.title, stat.passed ? "已完成" : stat.firstAnswered ? "学习中" : "未开始",
          stat.firstCorrect + " / " + stat.firstAnswered, stat.attempts].forEach(value => row.append(element("td", "", value)));
      });
      scroll.append(table);
      chapterCard.append(scroll);
      content.append(chapterCard);
    }

    const exportCard = element("section", "data-card");
    const label = element("label", "feedback-label", "试用反馈（可选）");
    const feedback = element("textarea", "feedback-input");
    feedback.id = "feedback";
    feedback.maxLength = 4000;
    feedback.value = state.feedback;
    label.htmlFor = feedback.id;
    feedback.placeholder = "记录一处卡住的地方，或想复练的考点。";
    feedback.addEventListener("input", () => {
      state.feedback = feedback.value;
      persist();
    });
    const status = element("p", "export-status");
    status.setAttribute("role", "status");
    exportCard.append(element("h2", "", "导出记录与反馈"), element("p", "", "两个 JSON 文件都包含当前错题的专题 ID 和题目索引。"),
      label, feedback, actionRow(
        button("学习记录 JSON", () => exportData("records", status), "secondary", "download"),
        button("试用反馈 JSON", () => exportData("feedback", status), "secondary", "download")), status);
    content.append(exportCard);
    render("records", content);
  }

  const views = { study: showStudy, review: showReview, graph: showGraph, library: showLibrary, records: showRecords };
  document.querySelectorAll("[data-view]").forEach(control => control.addEventListener("click", () => {
    if (currentView !== control.dataset.view) views[control.dataset.view]();
  }));
  dialog.addEventListener("close", () => {
    cleanupPhotoZoom?.();
    document.querySelector("#photo-stage").replaceChildren();
    photoOpener?.focus();
    photoOpener = null;
  });
  const initialLesson = lessons.find(lesson => lesson.id === params.get("lesson"));
  if (initialLesson) {
    showLesson(initialLesson);
  } else if (params.get("mode") === "graph") {
    showGraph();
  } else if (params.get("mode") === "study" || params.has("lesson") || params.get("course") === "intro" || !window.HuiluGame) {
    showStudy(false);
  } else {
    document.querySelector(".app-shell").hidden = true;
    document.querySelector(".skip-link").setAttribute("href", "#game-root");
    document.body.classList.add("game-mode");
    const root = document.querySelector("#game-root");
    root.hidden = false;
    window.HuiluGame.mount(root);
  }
})();
