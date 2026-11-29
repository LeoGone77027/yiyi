import { questions, sections } from './bank.js';

const app = document.querySelector('#app');
const routeTitle = document.querySelector('#current-page');
const byId = new Map(questions.map(question => [question.id, question]));
const sectionPairs = Object.entries(sections);
const pageNames = { home: '练习概览', bank: '分科题库', play: '做题', mistakes: '错题本', history: '练习记录' };
const activityKey = 'toefl-focus.activity.v1';
const draftKey = 'toefl-focus.draft.';
const alphabet = 'ABCD';
const shortTitles = {
  l01: '会后笔记', l02: '教学楼入口', l03: '沿海沼泽', l04: '书店营业时间', l05: '摄影步行活动', l06: '分散练习与记忆',
  w01: '协调志愿者排班', w02: '志愿服务能否换学分', w03: '申请有可用屏幕的自习室', w04: '城市预算如何分配',
  s01: '独自学习还是小组学习', s02: '想学的新技能', s03: '访客证提醒', s04: '领票安排',
};
const dateFormat = new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

let storageError = false;
let stopExercise = () => {};
let refreshPage = false;

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    storageError = true;
    return null;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    storageError = true;
    const notice = document.querySelector('#storage-warning');
    if (notice) notice.hidden = false;
  }
}

function readActivity() {
  try {
    const saved = JSON.parse(readStored(activityKey) || '[]');
    return Array.isArray(saved) ? saved.filter(record =>
      record && byId.has(record.id) && Number.isFinite(record.at) &&
      record.at > 0 && record.at <= 8.64e15 && ['correct', 'incorrect', 'complete'].includes(record.status)) : [];
  } catch {
    return [];
  }
}

let activity = readActivity();

function saveAttempt(question, status) {
  activity = [{ id: question.id, status, at: Date.now() }, ...activity].slice(0, 500);
  writeStored(activityKey, JSON.stringify(activity));
}

function latestAttempts() {
  const latest = new Map();
  for (const record of activity) {
    if (!latest.has(record.id)) latest.set(record.id, record);
  }
  return latest;
}

function unresolved() {
  return [...latestAttempts().values()].filter(record => record.status === 'incorrect').map(record => byId.get(record.id));
}

function route(name, params = {}) {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value));
  return '#' + name + (search.size ? '?' + search : '');
}

function getRoute() {
  const [name, query] = location.hash.slice(1).split('?');
  return { page: Object.hasOwn(pageNames, name) ? name : 'home', query: new URLSearchParams(query) };
}

function bankFilters(query) {
  const section = query.get('section');
  const level = query.get('level');
  return { section: Object.hasOwn(sections, section) ? section : '', level: ['基础', '进阶'].includes(level) ? level : '' };
}

function filteredQuestions({ section, level }) {
  return questions.filter(question => (!section || question.section === section) && (!level || question.level === level));
}

function questionLink(question, context = {}) {
  return escape(route('play', { id: question.id, ...context }));
}

function title(question) {
  return shortTitles[question.id] || question.material.title + ' · ' + question.prompt;
}

function label(status) {
  return { correct: '正确', incorrect: '答错', complete: '已完成' }[status] || '开始练习';
}

function heading(name, description) {
  return '<div class="page-heading"><h1>' + name + '</h1><p>' + description + '</p></div>';
}

function empty(icon, name, description, action = '', link = '#bank') {
  return '<div class="panel empty"><span class="empty-icon" aria-hidden="true">' + icon + '</span><strong>' + name +
    '</strong><p>' + description + '</p>' + (action ? '<a href="' + link + '" class="text-link">' + action + '</a>' : '') + '</div>';
}

function subjectCard(id, section) {
  const count = questions.filter(question => question.section === id).length;
  return '<a class="subject-card" href="' + route('bank', {section: id}) + '">' +
    '<div class="subject-top"><span class="subject-icon ' + section.color + '" aria-hidden="true"><i class="symbol ' + section.icon + '"></i></span>' +
    '<span class="count">' + count + ' 道样题</span></div><h3>' + section.name + '<small lang="en">' + section.en + '</small></h3>' +
    '<p>' + section.description + '</p></a>';
}

function stat(icon, name, value) {
  return '<div class="stat"><span class="stat-icon" aria-hidden="true">' + icon + '</span><div><span class="stat-label">' +
    name + '</span><strong>' + value + '</strong></div></div>';
}

function item(question, context = {}, record) {
  const section = sections[question.section];
  const status = record?.status || '';
  const metadata = [section.name, question.type, record ? dateFormat.format(record.at) : question.level];
  return '<a class="item" href="' + questionLink(question, context) + '"><div class="item-main"><div class="item-title">' +
    escape(title(question)) + '</div><div class="item-meta">' + metadata.map(escape).join(' · ') +
    '</div></div><span class="item-end ' + status + '">' + label(status) + '</span></a>';
}

function home() {
  const latest = latestAttempts();
  const objective = activity.filter(record => record.status !== 'complete');
  const accuracy = objective.length ? Math.round(100 * objective.filter(record => record.status === 'correct').length / objective.length) + '%' : '—';
  const next = questions.find(question => !latest.has(question.id)) || questions[0];
  return heading('练习概览', '按科目练习、看解析，回顾掌握情况。') +
    '<section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><div class="hero-kicker" lang="en">TOEFL iBT · 2026</div>' +
    '<h2 id="hero-title">今天，练哪一科？</h2><p>从一道题开始，听说读写各练一项技能。</p>' +
    '<a href="' + questionLink(next, {section: next.section}) + '" class="button primary">' + (activity.length && latest.size < questions.length ? '继续练习' : '开始练习') + '</a></div>' +
    '<div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><span class="orbit-center">✦</span><span class="orbit-node"></span><span class="orbit-node"></span></div></section>' +
    '<div class="stats">' + stat('▤', '题库样题', questions.length) + stat('✓', '已练题目', latest.size) + stat('◎', '客观题正确率', accuracy) + '</div>' +
    '<div class="dashboard-grid"><section><div class="section-heading"><h2>分科练习</h2><a href="#bank" class="text-link">全部题目</a></div>' +
    '<div class="subject-grid">' + sectionPairs.map(([id, section]) => subjectCard(id, section)).join('') + '</div></section>' +
    '<section><div class="section-heading"><h2>最近练习</h2><a href="#history" class="text-link">查看记录</a></div>' +
    (activity.length ? '<div class="items compact">' + activity.slice(0, 4).map(record => item(byId.get(record.id), {}, record)).join('') + '</div>' :
      empty('▥', '还没有练习记录', '完成一道题后，进度会显示在这里。')) + '</section></div>';
}

function bank(query) {
  const filters = bankFilters(query);
  const available = filteredQuestions(filters);
  const choice = (value, name, picked) => '<option value="' + escape(value) + '"' + (value === picked ? ' selected' : '') + '>' + escape(name) + '</option>';
  const random = available[Math.floor(Math.random() * available.length)];
  return heading('分科题库', '根据科目和难度挑选原创样题。') +
    '<div class="filter-bar"><form id="filters"><label for="section-filter">科目</label><select id="section-filter" name="section">' +
    choice('', '全部科目', filters.section) + sectionPairs.map(([id, section]) => choice(id, section.name, filters.section)).join('') +
    '</select><label for="level-filter">难度</label><select id="level-filter" name="level">' +
    choice('', '全部难度', filters.level) + ['基础', '进阶'].map(level => choice(level, level, filters.level)).join('') +
    '</select></form><output>' + available.length + ' 道题</output>' +
    (random ? '<a class="button primary" href="' + questionLink(random, filters) + '">随机练一题</a>' : '') + '</div>' +
    (available.length ? '<div class="items">' + available.map(question => item(question, filters, latestAttempts().get(question.id))).join('') +
      '</div>' : empty('▤', '没有符合条件的题目', '试试切换科目或难度。'));
}

function mistakes() {
  const wrong = unresolved();
  return heading('错题本', '收录最近一次答错的客观题，重练答对后自动移出。') +
    (wrong.length ? '<div class="filter-bar"><a class="button primary" href="' + questionLink(wrong[0], {mode: 'mistakes'}) +
      '">开始重练</a><output>' + wrong.length + ' 道待重练</output></div><div class="items">' +
      wrong.map(question => item(question, {mode: 'mistakes'}, latestAttempts().get(question.id))).join('') + '</div>' :
      empty('◇', '暂时没有待重练的错题', '答错的阅读或听力题会出现在这里。', '去分科练习'));
}

function history() {
  return heading('练习记录', '查看在当前浏览器完成的最近 500 次练习。') +
    (activity.length ? '<div class="items">' + activity.map(record => item(byId.get(record.id), {}, record)).join('') + '</div>' :
      empty('▥', '还没有练习记录', '做完一道题后，就能在这里回顾。', '去分科练习'));
}

function clockText(seconds) {
  return Math.floor(seconds / 60).toString().padStart(2, '0') + ':' + (seconds % 60).toString().padStart(2, '0');
}

function audioPanel(question) {
  return '<h2>题目音频</h2><audio class="audio" id="question-audio" controls preload="metadata" aria-label="题目音频" src="./audio/' +
    question.id + '.wav">当前浏览器不支持音频控件。</audio><p class="muted">英文合成语音，可重复播放。</p>' +
    '<details id="audio-transcript" hidden><summary>查看原文</summary><p class="material" lang="en">' + escape(question.audio) + '</p></details>';
}

function exercise(question, query) {
  const back = query.get('mode') === 'mistakes' ? '#mistakes' : escape(route('bank', bankFilters(query)));
  let context = '';
  if (question.material) {
    context = '<h2 lang="en">' + escape(question.material.title) + '</h2><p class="material" lang="en">' + escape(question.material.text) + '</p>';
  } else if (question.audio) {
    context = audioPanel(question);
  }

  const options = question.choices ? '<fieldset class="choice-list" aria-label="备选答案">' +
    question.choices.map((choice, index) => '<label class="choice" lang="en"><input type="radio" name="response" value="' + index +
      '" required><span class="letter">' + alphabet[index] + '</span><span>' + escape(choice) + '</span></label>').join('') + '</fieldset>' : '';
  const word = question.accepted ? '<div class="answers"><label for="word-response">填写完整单词</label>' +
    '<input type="text" id="word-response" name="word" lang="en" spellcheck="false" autocapitalize="off" maxlength="80" required></div>' : '';
  const writing = question.section === 'writing' ? '<div class="answers"><label for="essay-response">练习作答</label>' +
    '<textarea id="essay-response" maxlength="15000" spellcheck="false" lang="en" required></textarea><output id="word-count">0 词</output></div>' : '';
  const speaking = question.section === 'speaking' ? '<p class="muted">录音可在本页回听，切换题目后会清除。也可以直接开口练习。</p>' +
    '<div class="action-row"><button class="button" id="record" type="button">开始录音</button><audio class="audio" id="playback" controls aria-label="回听录音" hidden></audio></div>' +
    '<p class="rec-status muted" id="record-status" role="status"></p>' : '';
  const prompts = (question.tasks ? '<ul>' + question.tasks.map(task => '<li>' + escape(task) + '</li>').join('') + '</ul>' : '') +
    (question.posts ? question.posts.map(post => '<div class="post"><strong>' + escape(post.name) + '</strong><p>' + escape(post.text) + '</p></div>').join('') : '');
  const contextPanel = context ? '<section class="panel question-panel">' + context + '</section>' : '';
  return '<div class="exercise-bar"><a href="' + back + '" class="text-link">' + (back === '#mistakes' ? '返回错题本' : '返回题库') + '</a>' +
    '<div><span class="tag">' + sections[question.section].name + ' · ' + question.type + '</span><span class="tag">' + question.level + '</span>' +
    '<button type="button" id="timer-toggle" class="button quiet">开始计时 <span class="timer">' + clockText(question.seconds) +
    '</span></button></div></div><div class="exercise' + (context ? '' : ' single') + '">' + contextPanel +
    '<section class="panel question-panel"><h2>作答</h2><div class="prompt" lang="en"><p>' + escape(question.prompt) + '</p>' + prompts + '</div>' +
    '<form id="answer-form">' + options + word + writing + speaking +
    '<div class="action-row"><button id="submit" class="button primary">' + (options || word ? '提交答案' : '完成练习') + '</button></div>' +
    '<div id="answer-feedback" tabindex="-1" hidden></div></form></section></div>';
}

function nextAction(question, query) {
  const filters = bankFilters(query);
  const mode = query.get('mode') === 'mistakes' ? 'mistakes' : '';
  const pool = mode ? unresolved() : filteredQuestions({ section: filters.section || question.section, level: filters.level });
  const index = pool.findIndex(other => other.id === question.id);
  const next = index < 0 ? pool[0] : pool[(index + 1) % pool.length];
  const context = mode ? { mode } : { section: filters.section || question.section, level: filters.level };
  return '<div class="action-row">' +
    (next && next.id !== question.id ? '<a class="button primary" href="' + questionLink(next, context) + '">下一题</a>' : '') +
    '<button type="button" class="button" id="retry">再练此题</button>' +
    '<a class="button quiet" href="' + (mode ? '#mistakes' : escape(route('bank', filters))) + '">' + (mode ? '返回错题本' : '返回题库') + '</a></div>';
}

function bindExercise(question, query) {
  const timer = document.querySelector('#timer-toggle');
  const essay = document.querySelector('#essay-response');
  const audio = document.querySelector('#question-audio');
  const transcript = document.querySelector('#audio-transcript');
  const rec = document.querySelector('#record');
  const feedback = document.querySelector('#answer-feedback');
  let sessionActive = true;
  let submitted = false;
  let timerKey = 0;
  let recorder;
  let media;
  let playbackUrl;

  if (audio) {
    const audioError = () => {
      audio.insertAdjacentHTML('afterend', '<p class="warning" role="status">音频无法加载，可打开原文继续练习。</p>');
      transcript.hidden = false;
    };
    if (audio.error) audioError();
    else audio.addEventListener('error', audioError, {once: true});
  }

  function stopRecording() {
    if (recorder?.state === 'recording') recorder.stop();
    media?.getTracks().forEach(track => track.stop());
  }

  function startTimer() {
    if (timerKey || submitted) return;
    const finishAt = Date.now() + question.seconds * 1000;
    timer.disabled = true;
    timer.innerHTML = '剩余 <span class="timer"></span>';
    const display = timer.querySelector('.timer');
    function tick() {
      const seconds = Math.max(0, Math.ceil((finishAt - Date.now()) / 1000));
      display.textContent = clockText(seconds);
      if (seconds === 0) {
        clearInterval(timerKey);
        timerKey = 0;
        timer.textContent = '练习时间到';
        stopRecording();
      }
    }
    timerKey = setInterval(tick, 250);
    tick();
  }

  timer.addEventListener('click', startTimer);

  if (essay) {
    const count = document.querySelector('#word-count');
    function updateWords() {
      const words = essay.value.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu);
      count.textContent = (words?.length || 0) + ' 词';
    }
    essay.value = readStored(draftKey + question.id) || '';
    updateWords();
    essay.addEventListener('input', () => {
      writeStored(draftKey + question.id, essay.value);
      updateWords();
    });
  }

  if (rec) {
    const meter = document.querySelector('#record-status');
    const playback = document.querySelector('#playback');
    rec.addEventListener('click', async () => {
      if (recorder?.state === 'recording') {
        stopRecording();
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        meter.textContent = '当前浏览器无法录音，可以直接开口练习。';
        return;
      }
      rec.disabled = true;
      try {
        media = await navigator.mediaDevices.getUserMedia({audio: true});
        if (!sessionActive || submitted) {
          stopRecording();
          return;
        }
        const pieces = [];
        recorder = new MediaRecorder(media);
        recorder.ondataavailable = ({data}) => { if (data.size) pieces.push(data); };
        recorder.onstop = () => {
          if (!sessionActive) return;
          rec.textContent = '重新录音';
          if (submitted) rec.disabled = true;
          if (!pieces.length) {
            meter.textContent = '没有可回听的录音，请打开麦克风后重试。';
            return;
          }
          if (playbackUrl) URL.revokeObjectURL(playbackUrl);
          playbackUrl = URL.createObjectURL(new Blob(pieces, {type: recorder.mimeType}));
          playback.src = playbackUrl;
          playback.hidden = false;
          meter.textContent = '录音已完成，可回听。';
        };
        recorder.start();
        startTimer();
        rec.textContent = '停止录音';
        meter.textContent = '正在录音。';
      } catch {
        stopRecording();
        meter.textContent = '麦克风不可用或权限受限，可以直接开口练习。';
      } finally {
        if (sessionActive && !submitted) rec.disabled = false;
      }
    });
  }

  document.querySelector('#answer-form').addEventListener('submit', event => {
    event.preventDefault();
    if (submitted) return;
    if (essay && !essay.value.trim()) {
      essay.value = '';
      essay.focus();
      return;
    }
    const response = new FormData(event.currentTarget);
    const isObjective = Boolean(question.choices || question.accepted);
    const answer = question.choices ? Number(response.get('response')) : String(response.get('word') || '').trim().toLowerCase();
    const correct = question.choices ? answer === question.answer : question.accepted?.includes(answer);
    submitted = true;
    clearInterval(timerKey);
    timer.disabled = true;
    timer.textContent = '已结束';
    stopRecording();
    if (rec) rec.disabled = true;
    if (essay) essay.readOnly = true;
    document.querySelector('#submit').hidden = true;
    if (transcript) transcript.hidden = false;

    const status = isObjective ? (correct ? 'correct' : 'incorrect') : 'complete';
    saveAttempt(question, status);

    if (isObjective) {
      const correctAnswer = question.choices ? alphabet[question.answer] + '. ' + question.choices[question.answer] : question.accepted[0];
      feedback.innerHTML = '<div class="feedback ' + status + '"><h3>' + (correct ? '回答正确' : '回答有误') +
        '</h3><p>正确答案 <strong lang="en">' + escape(correctAnswer) + '</strong></p><p>' + escape(question.explanation) + '</p></div>';
      document.querySelectorAll('.choice input').forEach(input => {
        input.disabled = true;
        if (Number(input.value) === question.answer) input.parentElement.classList.add('correct');
        else if (input.checked) input.parentElement.classList.add('incorrect');
      });
      const word = document.querySelector('#word-response');
      if (word) word.readOnly = true;
    } else {
      feedback.innerHTML = '<div class="feedback"><h3>参考作答</h3><p class="material" lang="en">' + escape(question.sample) +
        '</p><h3 class="post">自查清单</h3><ul>' + question.checklist.map(entry => '<li>' + escape(entry) + '</li>').join('') + '</ul></div>';
    }
    feedback.insertAdjacentHTML('beforeend', nextAction(question, query));
    feedback.hidden = false;
    document.querySelector('#retry').addEventListener('click', render);
    feedback.focus();
  });

  stopExercise = () => {
    sessionActive = false;
    clearInterval(timerKey);
    stopRecording();
    if (playbackUrl) URL.revokeObjectURL(playbackUrl);
  };
}

function render() {
  stopExercise();
  stopExercise = () => {};
  const { page, query } = getRoute();
  const question = page === 'play' ? byId.get(query.get('id')) : null;
  const nav = page === 'play' ? (query.get('mode') === 'mistakes' ? 'mistakes' : 'bank') : page;
  routeTitle.textContent = pageNames[page];
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (nav === link.dataset.nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const content = {
    home, bank: () => bank(query), mistakes, history,
    play: () => question ? exercise(question, query) : empty('◇', '找不到这道题', '请从题库选择一道题。', '查看题库'),
  };
  app.innerHTML = '<p class="notice" id="storage-warning" role="status"' + (storageError ? '' : ' hidden') +
    '>浏览器无法保存新记录，本次更改可能仅在当前页面有效。</p>' + content[page]();

  if (page === 'bank') {
    document.querySelector('#filters').addEventListener('change', ({currentTarget, target}) => {
      const values = Object.fromEntries(new FormData(currentTarget));
      refreshPage = target.id;
      location.hash = route('bank', values);
    });
  }
  if (question) bindExercise(question, query);

  if (refreshPage) {
    document.getElementById(refreshPage)?.focus({preventScroll: true});
    refreshPage = false;
  } else if (location.hash) {
    window.scrollTo(0, 0);
    app.focus({preventScroll: true});
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('storage', event => {
  if (event.key === activityKey) {
    activity = readActivity();
    if (getRoute().page !== 'play') render();
  }
});
render();
