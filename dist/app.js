import { activeQuestions, questions, sections } from './bank.js';
import { officialFormat, officialListening, officialResources } from './resources.js';
import { officialAudioPanel, bindOfficialAudio } from './official-audio.js';
import { bindCoachSettings, coachReady, gradeAnswer, openCoachSettings, transcribeAnswer } from './coach.js';
import { months, monthName, makeMonthlyGroups, importedQuestions, importMonthlyFile, downloadTemplate,
  collections, saveToCollection, removeFromCollection } from './monthly.js';

const app = document.querySelector('#app');
const routeTitle = document.querySelector('#current-page');
const byId = new Map(questions.map(question => [question.id, question]));
const activeIds = new Set(activeQuestions.map(question => question.id));
const monthlyGroups = makeMonthlyGroups(activeQuestions);
let imported = [];
function syncImports() {
  imported = importedQuestions();
  for (const question of imported) {
    byId.set(question.id, question);
    activeIds.add(question.id);
  }
}
syncImports();
const typesBySection = Object.fromEntries(Object.keys(sections).map(section =>
  [section, [...new Set(activeQuestions.filter(question => question.section === section).map(question => question.type))]]));
const sectionPairs = Object.entries(sections);
const pageNames = { home: '练习概览', bank: '分科题库', play: '做题', mistakes: '错题本', history: '练习记录',
  resources: '备考资源', 'speaking-audio': 'ETS 口语原声', monthly: '每月题集', month: '题集详情', detail: '题目详情', collections: '我的收藏' };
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
  return [...latestAttempts().values()].filter(record => record.status === 'incorrect' && activeIds.has(record.id)).map(record => byId.get(record.id));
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
  const type = query.get('type');
  const page = Number(query.get('p'));
  return {
    section: Object.hasOwn(sections, section) ? section : '',
    level: ['基础', '进阶'].includes(level) ? level : '',
    type: typesBySection[section]?.includes(type) ? type : '',
    p: Number.isInteger(page) && page > 1 ? page : '',
  };
}

function filteredQuestions({ section, level, type }) {
  return activeQuestions.filter(question => (!section || question.section === section) && (!level || question.level === level) &&
    (!type || question.type === type));
}

function questionLink(question, context = {}) {
  if (!question.examDate && question.section === 'listening') return '#bank?section=listening';
  if (!question.examDate && question.type === '听后复述') return '#speaking-audio';
  return escape(route('play', { id: question.id, ...context }));
}

function title(question) {
  return question.title || shortTitles[question.id] || (question.material ? question.material.title + ' · ' : '') + question.prompt;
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
  const count = activeQuestions.filter(question => question.section === id).length;
  return '<a class="subject-card" href="' + route('bank', {section: id}) + '">' +
    '<div class="subject-top"><span class="subject-icon ' + section.color + '" aria-hidden="true"><i class="symbol ' + section.icon + '"></i></span>' +
    '<span class="count">' + (id === 'listening' ? 'ETS 原声' : count + ' 道题') + '</span></div><h3>' + section.name + '<small lang="en">' + section.en + '</small></h3>' +
    '<p>' + section.description + '</p></a>';
}

function stat(icon, name, value) {
  return '<div class="stat"><span class="stat-icon" aria-hidden="true">' + icon + '</span><div><span class="stat-label">' +
    name + '</span><strong>' + value + '</strong></div></div>';
}

function item(question, context = {}, record, destination = 'play') {
  const section = sections[question.section];
  const status = record?.status || '';
  const metadata = [section.name, question.type, record ? dateFormat.format(record.at) : question.level];
  if (!record && question.examDate) metadata.unshift(question.examDate);
  const href = destination === 'detail' ? detailLink(question, context) : questionLink(question, context);
  return '<a class="item" href="' + href + '"><div class="item-main"><div class="item-title">' +
    escape(title(question)) + '</div><div class="item-meta">' + metadata.map(escape).join(' · ') +
    '</div></div><span class="item-end ' + status + '">' + (destination === 'detail' ? '题目详情' : label(status)) + '</span></a>';
}

function home() {
  const latest = latestAttempts();
  const objective = activity.filter(record => record.status !== 'complete');
  const accuracy = objective.length ? Math.round(100 * objective.filter(record => record.status === 'correct').length / objective.length) + '%' : '—';
  const next = activeQuestions.find(question => !latest.has(question.id)) || activeQuestions[0];
  const hasUnfinished = activeQuestions.some(question => !latest.has(question.id));
  return heading('练习概览', '按科目练习、看解析，回顾掌握情况。') +
    '<section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><div class="hero-kicker" lang="en">TOEFL iBT · 2026</div>' +
    '<h2 id="hero-title">今天，练哪一科？</h2><p>从一道题开始，听说读写各练一项技能。</p>' +
    '<div class="action-row hero-actions"><a href="' + questionLink(next, {section: next.section}) + '" class="button primary">' +
    (activity.length && hasUnfinished ? '继续练习' : '开始练习') + '</a><a href="#bank?section=listening" class="button quiet">ETS 原声听力</a></div></div>' +
    '<div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><span class="orbit-center">✦</span><span class="orbit-node"></span><span class="orbit-node"></span></div></section>' +
    '<div class="stats">' + stat('▤', '站内原创题', activeQuestions.length) + stat('✓', '已练题目', latest.size) + stat('◎', '客观题正确率', accuracy) + '</div>' +
    '<div class="dashboard-grid"><section><div class="section-heading"><h2>分科练习</h2><a href="#bank" class="text-link">全部题目</a></div>' +
    '<div class="subject-grid">' + sectionPairs.map(([id, section]) => subjectCard(id, section)).join('') + '</div></section>' +
    '<section><div class="section-heading"><h2>最近练习</h2><a href="#history" class="text-link">查看记录</a></div>' +
    (activity.length ? '<div class="items compact">' + activity.slice(0, 4).map(record => item(byId.get(record.id), {}, record)).join('') + '</div>' :
      empty('▥', '还没有练习记录', '完成一道题后，进度会显示在这里。')) + '</section></div>';
}

function bank(query) {
  const filters = bankFilters(query);
  if (filters.section === 'listening') return officialAudioPanel();
  const available = filteredQuestions(filters);
  const latest = latestAttempts();
  const types = typesBySection[filters.section] || [];
  const limit = 24;
  const lastPage = Math.max(1, Math.ceil(available.length / limit));
  const page = Math.min(filters.p || 1, lastPage);
  const shown = available.slice((page - 1) * limit, page * limit);
  const pager = lastPage > 1 ? '<nav class="bank-pager" aria-label="题库分页">' +
    (page > 1 ? '<a class="button quiet" href="' + escape(route('bank', { ...filters, p: page - 1 })) + '">上一页</a>' : '') +
    '<span>第 ' + page + ' / ' + lastPage + ' 页</span>' +
    (page < lastPage ? '<a class="button quiet" href="' + escape(route('bank', { ...filters, p: page + 1 })) + '">下一页</a>' : '') + '</nav>' : '';
  const choice = (value, name, picked) => '<option value="' + escape(value) + '"' + (value === picked ? ' selected' : '') + '>' + escape(name) + '</option>';
  const random = available[Math.floor(Math.random() * available.length)];
  return heading('分科题库', '按 2026 新题型练习。' + (filters.section === 'speaking' ? '口语可录音、转写和批改。' : '')) +
    (filters.section === 'speaking' ? '<div class="filter-bar"><a class="text-link" href="#speaking-audio">ETS 口语原声与练习卷</a></div>' : '') +
    '<div class="filter-bar"><form id="filters"><label for="section-filter">科目</label><select id="section-filter" name="section">' +
    choice('', '全部科目', filters.section) + sectionPairs.map(([id, section]) => choice(id, section.name, filters.section)).join('') +
    '</select><label for="level-filter">难度</label><select id="level-filter" name="level">' +
    choice('', '全部难度', filters.level) + ['基础', '进阶'].map(level => choice(level, level, filters.level)).join('') +
    '</select>' + (types.length ? '<label for="type-filter">题型</label><select id="type-filter" name="type">' +
      choice('', '全部题型', filters.type) + types.map(type => choice(type, type, filters.type)).join('') + '</select>' : '') +
    '</form><output>' + available.length + ' 道题</output>' +
    (random ? '<a class="button primary" href="' + questionLink(random, filters) + '">随机练一题</a>' : '') + '</div>' +
    (shown.length ? '<div class="items">' + shown.map(question => item(question, filters, latest.get(question.id))).join('') +
      '</div>' + pager : empty('▤', '没有符合条件的题目', '试试切换题型或难度。'));
}

function officialLink([name, url]) {
  return '<a class="button quiet" href="' + escape(url) + '" target="_blank" rel="noopener">' + escape(name) + '</a>';
}

function resources() {
  const cards = officialResources.map(resource => '<article class="panel resource-card"><h3>' + resource.title + '</h3><p class="muted">' +
    resource.description + '</p><div class="action-row">' + resource.links.map(officialLink).join('') + '</div></article>').join('');
  return heading('备考资源', 'ETS 新版托福官方练习入口 · 核对于 2026 年 11 月 29 日') +
    '<section class="panel format-panel"><h2>2026 年托福改革</h2>' +
    '<p>新版自 2026 年 1 月 21 日启用。阅读和听力采用多阶段自适应。听力有四种题型，ETS 列出的听力基准时间约 29 分钟，实际题量和时长可能因自适应而变化。</p>' +
    '<p>总分与各单项采用 1–6 分制。过渡期成绩单还提供可比的 0–120 总分。</p>' +
    '<div class="action-row">' + officialLink(['ETS 考试结构', officialFormat]) + officialLink(['ETS 听力说明', officialListening]) + '</div></section>' +
    '<section class="resource-section"><div class="section-heading"><h2>ETS 免费练习</h2></div><div class="resource-grid">' + cards + '</div></section>' +
    '<section class="panel format-panel resource-section"><h2>ETS 原声练习</h2><p>在站内播放 ETS 原始听力音轨或口语提示音轨，再对照官方试卷。</p>' +
    '<div class="action-row"><a href="#bank?section=listening" class="button primary">开始听力练习</a><a href="#speaking-audio" class="button quiet">ETS 口语原声</a></div></section>';
}

function mistakes() {
  const wrong = unresolved();
  return heading('错题本', '收录最近一次答错的客观题，重练答对后自动移出。') +
    (wrong.length ? '<div class="filter-bar"><a class="button primary" href="' + questionLink(wrong[0], {mode: 'mistakes'}) +
      '">开始重练</a><output>' + wrong.length + ' 道待重练</output></div><div class="items">' +
      wrong.map(question => item(question, {mode: 'mistakes'}, latestAttempts().get(question.id))).join('') + '</div>' :
      empty('◇', '暂时没有待重练的错题', '答错的站内客观题会出现在这里。', '去分科练习'));
}

function history() {
  return heading('练习记录', '查看在当前浏览器完成的最近 500 次练习。') +
    (activity.length ? '<div class="items">' + activity.map(record => item(byId.get(record.id), {}, record)).join('') + '</div>' :
      empty('▥', '还没有练习记录', '做完一道题后，就能在这里回顾。', '去分科练习'));
}

function monthContext(query) {
  const value = query.get('month');
  return {
    month: months.includes(value) ? value : months[0],
    origin: query.get('origin') === 'imported' ? 'imported' : '',
    skill: Object.hasOwn(sections, query.get('skill')) ? query.get('skill') : '',
  };
}

function detailLink(question, context = {}) {
  return escape(route('detail', { id: question.id, ...context }));
}

function monthQuestions(month, origin) {
  return origin === 'imported' ? imported.filter(question => question.examDate.startsWith(month))
    .sort((a, b) => b.examDate.localeCompare(a.examDate)) : monthlyGroups.get(month) || [];
}

function monthlyIndex() {
  return heading('每月题集', '按月份打开题集，筛选科目，再进入单题详情。') +
    '<div class="archive-toolbar"><a href="#collections" class="button quiet">我的收藏</a>' +
    '<a href="#resources" class="text-link">ETS 官方练习</a></div>' +
    '<section class="archive-grid" aria-label="2026 年题集">' + months.map(month => {
      const practice = monthQuestions(month, '');
      const personal = monthQuestions(month, 'imported');
      const included = new Set([...practice, ...personal].map(question => question.section));
      return '<article class="panel archive-card"><a class="archive-title" href="' + route('month', {month}) + '">' +
        monthName(month) + '<span class="text-link">打开题集</span></a><div class="archive-tags">' +
        sectionPairs.filter(([id]) => included.has(id)).map(([, section]) => '<span class="tag">' + section.name + '</span>').join('') +
        '<span class="tag archive-count">' + practice.length + ' 道原创题</span></div>' +
        '<a class="archive-source" href="' + route('month', {month, origin:'imported'}) + '">真题资料 · ' +
        (personal.length ? personal.length + ' 道个人导入' : '待导入') + '</a></article>';
    }).join('') + '</section>';
}

function importControls() {
  return '<div class="panel import-panel"><h2>导入本月资料</h2>' +
    '<p class="muted">选择你已获授权的 JSON。题目按填写的考试日期归档，来源信息会显示在题目详情，记录保存在本机。</p>' +
    '<div class="action-row"><label for="month-import">选择 JSON</label><input id="month-import" type="file" accept=".json,application/json">' +
    '<button type="button" class="button quiet" id="month-template">下载导入模板</button></div><p id="month-result" role="status" class="muted"></p></div>';
}

function monthPage(query) {
  const context = monthContext(query);
  const {month, origin, skill} = context;
  const set = monthQuestions(month, origin);
  const visible = skill ? set.filter(question => question.section === skill) : set;
  const counts = Object.fromEntries(sectionPairs.map(([id]) => [id, set.filter(question => question.section === id).length]));
  const chip = (name, value, count) => '<a class="button archive-chip' + (skill === value ? ' primary' : ' quiet') +
    '" href="' + route('month', {...context, skill:value}) + '">' + name + ' ' + count + '</a>';
  const latest = latestAttempts();
  const list = visible.length ? sectionPairs.filter(([id]) => !skill || id === skill).map(([id, section]) => {
    const group = visible.filter(question => question.section === id);
    return group.length ? '<section class="resource-section"><div class="section-heading"><h2>' + section.name + ' · ' + group.length +
      '</h2></div><div class="items">' + group.map(question => item(question, context, latest.get(question.id), 'detail')).join('') + '</div></section>' : '';
  }).join('') : empty('▤', '这组暂无题目', origin ? '请导入带考试日期和来源的资料。' : '听力可在 ETS 原声页配合官方试卷练习。');
  return '<div class="archive-toolbar"><a href="#monthly" class="text-link">返回每月题集</a><a href="#collections" class="text-link">我的收藏</a></div>' +
    '<section class="panel format-panel archive-cover"><h1>' + monthName(month) + '题集</h1><p>' +
    (origin ? '个人导入的资料按所填考试日期显示，来源由导入者提供。' : '原创题按月编排，适用于 2026 新版练习。') +
    '</p><p>共 <strong>' + set.length + '</strong> 道题</p><div class="action-row">' +
    '<a class="button ' + (origin ? 'quiet' : 'primary') + '" href="' + route('month', {month}) + '">原创月练</a>' +
    '<a class="button ' + (origin ? 'primary' : 'quiet') + '" href="' + route('month', {month, origin:'imported'}) + '">真题资料</a>' +
    '<a class="button quiet" href="#bank?section=listening">ETS 原声听力</a></div></section>' +
    (origin ? importControls() : '') + '<section class="resource-section"><div class="section-heading"><h2>可练习题目 · ' + set.length +
    '</h2></div><div class="archive-tags">' + chip('全部', '', set.length) + sectionPairs.map(([id, section]) => chip(section.name, id, counts[id])).join('') +
    '</div></section>' + list;
}

function bindMonthImport() {
  const input = document.querySelector('#month-import');
  if (!input) return;
  const status = document.querySelector('#month-result');
  document.querySelector('#month-template').addEventListener('click', downloadTemplate);
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    status.textContent = '正在读取题目…';
    try {
      const added = await importMonthlyFile(file);
      if (!added.length) { status.textContent = '文件中的题目已经导入。'; return; }
      syncImports();
      const month = added[0].examDate.slice(0, 7);
      const target = route('month', {month, origin:'imported'});
      if (location.hash === target) render();
      else location.hash = target;
    } catch (error) {
      status.textContent = error.message;
    } finally {
      input.value = '';
    }
  });
}

function questionDetail(question, query) {
  if (!question) return empty('◇', '找不到这道题', '可以从每月题集重新选择。', '返回每月题集', '#monthly');
  const hasMonth = months.includes(query.get('month'));
  const context = hasMonth ? monthContext(query) : {};
  const back = hasMonth ? route('month', context) : '#collections';
  const records = activity.filter(record => record.id === question.id);
  const options = Object.keys(collections()).map(name => '<option value="' + escape(name) + '">' + escape(name) + '</option>').join('');
  const preview = question.material?.text || question.prompt;
  const blanks = question.accepted ? (question.material?.text.match(/_{2,}/g)?.length || 1) + ' 空' : '';
  const source = question.examDate ? '<p>考试日期 ' + escape(question.examDate) + ' · 个人导入 · 来源待核实</p><p><a class="text-link" href="' +
    escape(question.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escape(question.sourceName) + '</a></p>' : '<p>2026 新版原创练习</p>';
  return '<div class="archive-toolbar"><a class="text-link" href="' + back + '">' + (hasMonth ? '返回题集' : '返回收藏') + '</a></div>' +
    heading(escape(title(question)), '') +
    '<section class="panel format-panel detail-card"><h2>题目信息</h2>' + source + '<p class="material" lang="en">' + escape(preview) + '</p>' +
    '<div class="archive-tags detail-meta"><span class="tag">' + sections[question.section].name + '</span><span class="tag">' + escape(question.type) +
    '</span><span class="tag">' + clockText(question.seconds) + '</span>' + (blanks ? '<span class="tag">' + blanks + '</span>' : '') + '</div>' +
    '<div class="action-row"><a class="button primary" href="' + questionLink(question, context) + '">开始答题</a></div></section>' +
    '<section class="panel format-panel resource-section"><h2>收藏到题集</h2><form id="collection-form" class="action-row">' +
    '<label for="collection-select">现有题集</label><select id="collection-select">' + options + '</select>' +
    '<label for="collection-name">或新建题集</label><input id="collection-name" type="text" maxlength="40" placeholder="输入题集名称">' +
    '<button class="button primary">保存收藏</button></form><p id="collection-status" class="muted" role="status"></p></section>' +
    '<section class="resource-section"><div class="section-heading"><h2>练习记录</h2></div>' +
    (records.length ? '<div class="items">' + records.map(record => '<div class="item"><span>' + dateFormat.format(record.at) +
      '</span><span class="item-end ' + record.status + '">' + label(record.status) + '</span></div>').join('') + '</div>' :
      '<p class="muted">暂无练习记录，点击开始答题完成第一次练习。</p>') + '</section>';
}

function bindQuestionDetail(question) {
  document.querySelector('#collection-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const status = document.querySelector('#collection-status');
    const input = document.querySelector('#collection-name');
    const select = document.querySelector('#collection-select');
    try {
      const name = saveToCollection(input.value.trim() || select.value, question.id);
      if (![...select.options].some(option => option.value === name)) select.add(new Option(name, name));
      select.value = name;
      input.value = '';
      status.textContent = '已收藏到“' + name + '”。';
    } catch (error) { status.textContent = error.message; }
  });
}

function collectionPage() {
  const all = collections();
  return heading('我的收藏', '从题集详情收藏题目，随时回来重练。') +
    '<div class="archive-toolbar"><a href="#monthly" class="text-link">返回每月题集</a></div>' +
    Object.entries(all).map(([name, ids]) => {
      const saved = (Array.isArray(ids) ? ids : []).map(id => byId.get(id)).filter(Boolean);
      return '<section class="resource-section"><div class="section-heading"><h2>' + escape(name) + ' · ' + saved.length + '</h2></div>' +
        (saved.length ? '<div class="items">' + saved.map(question => '<article class="item"><a class="item-main" href="' +
          detailLink(question) + '"><div class="item-title">' + escape(title(question)) + '</div><p class="item-meta">' + escape(question.type) +
          '</p></a><button type="button" class="button quiet" data-remove-id="' + escape(question.id) + '" data-remove-set="' + escape(name) +
          '">移出收藏</button></article>').join('') + '</div>' : '<p class="muted">暂未收藏题目。</p>') + '</section>';
    }).join('');
}

function bindCollections() {
  for (const button of document.querySelectorAll('[data-remove-id]')) {
    button.addEventListener('click', () => {
      try {
        removeFromCollection(button.dataset.removeSet, button.dataset.removeId);
        render();
      } catch { button.textContent = '无法移出，请重试'; }
    });
  }
}

function clockText(seconds) {
  return Math.floor(seconds / 60).toString().padStart(2, '0') + ':' + (seconds % 60).toString().padStart(2, '0');
}

function sentenceEditor() {
  return '<div class="sentence-editor"><p class="muted">按顺序选择词块，点击已选词块可移回。</p>' +
    '<div class="pieces" id="selected-pieces" aria-label="已选词块"></div><div class="pieces" id="available-pieces" aria-label="可选词块"></div>' +
    '<div class="action-row"><button type="button" class="button quiet" id="reset-pieces">清空顺序</button></div></div>';
}

function coachPanel(isSpeaking) {
  return '<section class="coach-panel" aria-labelledby="coach-title"><div class="section-heading"><h2 id="coach-title">' +
    (isSpeaking ? '口语分析' : '写作批改') + '</h2><button type="button" id="open-coach" class="button quiet">DeepSeek 设置</button></div>' +
    '<p class="muted">' + (isSpeaking ? '转写录音后可以校对，再按内容和语言获得 0–5 分的练习评分。可以直接填写转写。' :
     '按本题量表评估原稿，并生成高分改写、主题词汇和可复用句式。') + '</p>' +
    (isSpeaking ? '<div class="answers coach-input"><label for="speech-transcript">口语转写</label>' +
      '<textarea id="speech-transcript" lang="en" maxlength="12000" placeholder="转写会出现在这里，也可粘贴自己的口语答案。"></textarea></div>' : '') +
    '<div class="action-row">' + (isSpeaking ? '<button type="button" class="button" id="transcribe" disabled>转写录音</button>' : '') +
    '<button type="button" class="button primary" id="grade">' + (isSpeaking ? '分析口语答案' : '评分并润色') + '</button></div>' +
    '<p class="rec-status muted" id="coach-feedback-status" role="status"></p><div id="coach-result" hidden></div></section>';
}

function exercise(question, query) {
  const filters = bankFilters(query);
  const fromMonth = months.includes(query.get('month'));
  const back = fromMonth ? detailLink(question, monthContext(query)) : query.get('mode') === 'mistakes' ?
    '#mistakes' : escape(route('bank', { ...filters, section: filters.section || question.section }));
  const context = (question.material ? '<h2 lang="en">' + escape(question.material.title) + '</h2><p class="material" lang="en">' +
    escape(question.material.text) + '</p>' : '') + (question.audioUrl ? '<h2>导入资料音频</h2><audio class="audio" controls preload="none" crossorigin="anonymous" src="' +
    escape(question.audioUrl) + '" aria-label="题目音频"></audio>' : question.section === 'listening' ?
    '<a class="text-link" target="_blank" rel="noopener noreferrer" href="' + escape(question.sourceUrl) + '">查看音频资料来源</a>' : '');

  const options = question.choices ? '<fieldset class="choice-list" aria-label="备选答案">' +
    question.choices.map((choice, index) => '<label class="choice" lang="en"><input type="radio" name="response" value="' + index +
      '" required><span class="letter">' + alphabet[index] + '</span><span>' + escape(choice) + '</span></label>').join('') + '</fieldset>' : '';
  const word = question.accepted ? '<div class="answers"><label for="word-response">填写完整单词</label>' +
    '<input type="text" id="word-response" name="word" lang="en" spellcheck="false" autocapitalize="off" maxlength="80" required></div>' : '';
  const sentence = question.pieces ? sentenceEditor() : '';
  const writing = question.section === 'writing' && !question.pieces ? '<div class="answers"><label for="essay-response">练习作答</label>' +
    '<textarea id="essay-response" maxlength="15000" spellcheck="false" lang="en" required></textarea><output id="word-count">0 词</output></div>' : '';
  const speaking = question.section === 'speaking' ? '<p class="muted">录制或打开自己的录音，在本页回听。</p>' +
    '<div class="action-row"><button class="button" id="record" type="button">开始录音</button><audio class="audio" id="playback" controls aria-label="回听录音" hidden></audio></div>' +
    '<div class="action-row"><label for="speaking-file">打开录音文件</label><input id="speaking-file" type="file" accept="audio/*,.webm,.m4a,.ogg,.wav"></div>' +
    '<p class="rec-status muted" id="record-status" role="status"></p>' : '';
  const prompts = (question.tasks ? '<ul>' + question.tasks.map(task => '<li>' + escape(task) + '</li>').join('') + '</ul>' : '') +
    (question.posts ? question.posts.map(post => '<div class="post"><strong>' + escape(post.name) + '</strong><p>' + escape(post.text) + '</p></div>').join('') : '');
  const contextPanel = context ? '<section class="panel question-panel">' + context + '</section>' : '';
  return '<div class="exercise-bar"><a href="' + back + '" class="text-link">' + (fromMonth ? '返回题目详情' : back === '#mistakes' ? '返回错题本' : '返回题库') + '</a>' +
    '<div><span class="tag">' + sections[question.section].name + ' · ' + question.type + '</span><span class="tag">' + question.level + '</span>' +
    '<button type="button" id="timer-toggle" class="button quiet">开始计时 <span class="timer">' + clockText(question.seconds) +
    '</span></button></div></div><div class="exercise' + (context ? '' : ' single') + '">' + contextPanel +
    '<section class="panel question-panel"><h2>作答</h2><div class="prompt" lang="en"><p>' + escape(question.prompt) + '</p>' + prompts + '</div>' +
    '<form id="answer-form">' + options + word + sentence + writing + speaking +
    '<div class="action-row"><button id="submit" class="button primary">' + (options || word || sentence ? '提交答案' : '完成练习') + '</button></div>' +
    '<div id="answer-feedback" tabindex="-1" hidden></div></form>' + (writing || speaking ? coachPanel(Boolean(speaking)) : '') + '</section></div>';
}

function bindSentence(question) {
  let selected = [];
  let locked = false;
  const chosen = document.querySelector('#selected-pieces');
  const remaining = document.querySelector('#available-pieces');
  const submit = document.querySelector('#submit');
  const reset = document.querySelector('#reset-pieces');
  function fill() {
    const button = (index, remove) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.lang = 'en';
      node.className = 'piece';
      node.textContent = question.pieces[index];
      node.disabled = locked;
      node.addEventListener('click', () => {
        selected = remove ? selected.filter(item => item !== index) : [...selected, index];
        fill();
        (remove ? remaining : chosen).querySelectorAll('button').forEach(piece => {
          if (piece.textContent === node.textContent) piece.focus();
        });
      });
      return node;
    };
    chosen.replaceChildren(...selected.map(index => button(index, true)));
    remaining.replaceChildren(...question.pieces.flatMap((piece, index) => selected.includes(index) ? [] : [button(index, false)]));
    submit.disabled = selected.length !== question.pieces.length;
    reset.disabled = locked || !selected.length;
  }
  reset.addEventListener('click', () => { selected = []; fill(); remaining.querySelector('button')?.focus(); });
  fill();
  return {
    isCorrect: () => [question.solution, ...(question.solutions || [])].some(order => selected.length === order.length &&
      order.every((piece, index) => piece === selected[index])),
    correctText: () => question.solution.map(index => question.pieces[index]).join(' ').replace(/\s+([,.!?])/g, '$1'),
    lock: () => { locked = true; fill(); },
  };
}

function showAnalysis(target, result, isSpeaking) {
  const bullets = (name, list) => list.length ? '<h3 class="post">' + name + '</h3><ul>' +
    list.map(entry => '<li>' + escape(entry) + '</li>').join('') + '</ul>' : '';
  target.innerHTML = '<div class="feedback"><div class="section-heading"><h3>' +
    (isSpeaking ? '口语内容与语言估分' : '写作单题估分') + '</h3><strong class="score-value">' + result.score + ' / 5</strong></div>' +
    '<p>' + escape(result.summary) + '</p><p class="muted">' + (isSpeaking ? '分数基于转写。发音、重音和语调请参考录音回听。' :
      '此处按新版 ETS 单题量表估分。正式写作单项使用 1–6 分制。') + '</p>' +
    bullets('做得好的地方', result.strengths) + bullets('优先修改', result.issues) +
    '<h3 class="post">' + (isSpeaking ? '参考口语回答' : '高分参考改写') + '</h3><p class="material" lang="en">' + escape(result.improved) + '</p>' +
    bullets('本题常用词汇与搭配', result.vocabulary) + bullets('可复用句式', result.expressions) + '</div>';
  target.hidden = false;
}

function bindAnalysis(question, essay) {
  const speech = document.querySelector('#speech-transcript');
  const transcribe = document.querySelector('#transcribe');
  const grade = document.querySelector('#grade');
  const result = document.querySelector('#coach-result');
  const status = document.querySelector('#coach-feedback-status');
  let clip;
  let recordingStats;
  let controller;
  let active = true;

  function refreshButtons(busy) {
    grade.disabled = busy;
    if (transcribe) transcribe.disabled = busy || !clip;
  }

  async function ask(message, operation) {
    if (!coachReady()) {
      openCoachSettings();
      return;
    }
    const request = new AbortController();
    controller = request;
    refreshButtons(true);
    status.textContent = message;
    const timeout = setTimeout(() => request.abort(), 90000);
    try {
      await operation(request.signal);
    } catch (error) {
      if (active) status.textContent = request.signal.aborted ? '请求等待超时，请重试。' : error.message;
    } finally {
      clearTimeout(timeout);
      if (active) refreshButtons(false);
      controller = undefined;
    }
  }

  document.querySelector('#open-coach').addEventListener('click', openCoachSettings);
  transcribe?.addEventListener('click', () => {
    const selectedClip = clip;
    ask('正在转写你的录音…', async signal => {
      const info = await transcribeAnswer(selectedClip, signal);
      if (signal.aborted || selectedClip !== clip) return;
      speech.value = info.text;
      recordingStats = { durationSeconds: info.durationSeconds, ...info.timing };
      const length = info.durationSeconds ? ' · 录音 ' + info.durationSeconds + ' 秒' : '';
      status.textContent = '转写已完成' + length + '。请核对后再分析。';
    });
  });
  grade.addEventListener('click', () => {
    const field = essay || speech;
    const response = field.value.trim();
    if (!response) {
      status.textContent = speech ? '请先转写录音，或填写你的口语答案。' : '请先写下你的答案。';
      field.focus();
      return;
    }
    ask('正在评分并整理建议…', async signal => {
      const feedback = await gradeAnswer(question, response, recordingStats, signal);
      if (signal.aborted) return;
      showAnalysis(result, feedback, Boolean(speech));
      status.textContent = '分析完成。';
    });
  });
  return {
    setClip(file) { clip = file; recordingStats = undefined; refreshButtons(Boolean(controller)); },
    stop() { active = false; controller?.abort(); },
  };
}

function nextAction(question, query) {
  const filters = bankFilters(query);
  const mode = query.get('mode') === 'mistakes' ? 'mistakes' : '';
  const fromMonth = months.includes(query.get('month'));
  const context = fromMonth ? monthContext(query) : mode ? { mode } : { ...filters, section: filters.section || question.section };
  const pool = fromMonth ? monthQuestions(context.month, context.origin).filter(item => !context.skill || item.section === context.skill) :
    mode ? unresolved() : filteredQuestions(context);
  const index = pool.findIndex(other => other.id === question.id);
  const next = index < 0 ? pool[0] : pool[(index + 1) % pool.length];
  return '<div class="action-row">' +
    (next && next.id !== question.id ? '<a class="button primary" href="' + questionLink(next, context) + '">下一题</a>' : '') +
    '<button type="button" class="button" id="retry">再练此题</button>' +
    '<a class="button quiet" href="' + (fromMonth ? detailLink(question, context) : mode ? '#mistakes' : escape(route('bank', context))) +
    '">' + (fromMonth ? '返回题目详情' : mode ? '返回错题本' : '返回题库') + '</a></div>';
}

function bindExercise(question, query) {
  const timer = document.querySelector('#timer-toggle');
  const essay = document.querySelector('#essay-response');
  const rec = document.querySelector('#record');
  const feedback = document.querySelector('#answer-feedback');
  const ordering = question.pieces ? bindSentence(question) : null;
  const analysis = essay || rec ? bindAnalysis(question, essay) : null;
  let sessionActive = true;
  let submitted = false;
  let timerKey = 0;
  let recorder;
  let media;
  let playbackUrl;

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
    const fileInput = document.querySelector('#speaking-file');
    function attachRecording(file) {
      if (playbackUrl) URL.revokeObjectURL(playbackUrl);
      playbackUrl = URL.createObjectURL(file);
      playback.src = playbackUrl;
      playback.hidden = false;
      analysis.setClip(file);
    }
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;
      if (!file.size || file.size > 16 * 1024 * 1024) {
        meter.textContent = '请选择 16 MB 以内的录音。';
        fileInput.value = '';
        return;
      }
      attachRecording(file);
      meter.textContent = '录音文件已打开，可以回听或转写。';
    });
    rec.addEventListener('click', async () => {
      if (recorder?.state === 'recording') {
        stopRecording();
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        meter.textContent = '当前浏览器无法录音，可以打开录音文件或手动填写转写。';
        return;
      }
      rec.disabled = true;
      fileInput.disabled = true;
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
          fileInput.disabled = false;
          rec.textContent = '重新录音';
          if (submitted) rec.disabled = true;
          if (!pieces.length) {
            meter.textContent = '没有可回听的录音，请打开麦克风后重试。';
            return;
          }
          attachRecording(new Blob(pieces, {type: recorder.mimeType}));
          meter.textContent = '录音已完成，可回听。';
        };
        recorder.start();
        startTimer();
        rec.textContent = '停止录音';
        meter.textContent = '正在录音。';
      } catch {
        stopRecording();
        fileInput.disabled = false;
        meter.textContent = '麦克风不可用或权限受限，可以打开录音文件或手动填写转写。';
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
    const isObjective = Boolean(question.choices || question.accepted || ordering);
    const answer = question.choices ? Number(response.get('response')) : String(response.get('word') || '').trim().toLowerCase();
    const correct = ordering ? ordering.isCorrect() : question.choices ? answer === question.answer : question.accepted?.includes(answer);
    submitted = true;
    clearInterval(timerKey);
    timer.disabled = true;
    timer.textContent = '已结束';
    stopRecording();
    if (rec) rec.disabled = true;
    if (essay) essay.readOnly = true;
    document.querySelector('#submit').hidden = true;
    ordering?.lock();

    const status = isObjective ? (correct ? 'correct' : 'incorrect') : 'complete';
    saveAttempt(question, status);

    if (isObjective) {
      const correctAnswer = ordering ? ordering.correctText() : question.choices ?
        alphabet[question.answer] + '. ' + question.choices[question.answer] : question.accepted[0];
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
      feedback.innerHTML = '<div class="feedback">' + (question.sample ?
        '<h3>参考作答</h3><p class="material" lang="en">' + escape(question.sample) + '</p>' : '') +
        '<h3 class="' + (question.sample ? 'post' : '') + '">自查清单</h3><ul>' +
        (question.checklist || []).map(entry => '<li>' + escape(entry) + '</li>').join('') + '</ul></div>';
    }
    feedback.insertAdjacentHTML('beforeend', nextAction(question, query));
    feedback.hidden = false;
    document.querySelector('#retry').addEventListener('click', render);
    feedback.focus();
  });

  stopExercise = () => {
    sessionActive = false;
    analysis?.stop();
    clearInterval(timerKey);
    stopRecording();
    if (playbackUrl) URL.revokeObjectURL(playbackUrl);
  };
}

function render() {
  stopExercise();
  stopExercise = () => {};
  const { page, query } = getRoute();
  const question = page === 'play' || page === 'detail' ? byId.get(query.get('id')) : null;
  const legacyAudio = page === 'play' && question && !question.examDate && (question.section === 'listening' || question.type === '听后复述');
  const speakingAudio = page === 'speaking-audio' || (legacyAudio && question.section === 'speaking');
  const listeningAudio = (page === 'bank' && bankFilters(query).section === 'listening') || (legacyAudio && !speakingAudio);
  const inArchive = ['month','detail','collections'].includes(page) || (page === 'play' && months.includes(query.get('month')));
  const nav = inArchive ? 'monthly' : page === 'play' ? (query.get('mode') === 'mistakes' ? 'mistakes' : 'bank') : speakingAudio ? 'bank' : page;
  routeTitle.textContent = pageNames[page];
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (nav === link.dataset.nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const content = {
    home, bank: () => bank(query), mistakes, history, resources,
    monthly: monthlyIndex, month: () => monthPage(query), detail: () => questionDetail(question, query), collections: collectionPage,
    play: () => question ? exercise(question, query) : empty('◇', '找不到这道题', '请从题库选择一道题。', '查看题库'),
  };
  const markup = speakingAudio || listeningAudio ? officialAudioPanel(speakingAudio) : content[page]();
  app.innerHTML = '<p class="notice" id="storage-warning" role="status"' + (storageError ? '' : ' hidden') +
    '>浏览器无法保存新记录，本次更改可能仅在当前页面有效。</p>' + markup;

  if (speakingAudio || listeningAudio) {
    stopExercise = bindOfficialAudio(app, speakingAudio);
  } else if (page === 'bank') {
    document.querySelector('#filters').addEventListener('change', ({currentTarget, target}) => {
      const values = Object.fromEntries(new FormData(currentTarget));
      if (target.name === 'section') delete values.type;
      refreshPage = target.id;
      location.hash = route('bank', values);
    });
  }
  if (page === 'play' && question && !legacyAudio) bindExercise(question, query);
  if (page === 'month') bindMonthImport();
  if (page === 'detail' && question) bindQuestionDetail(question);
  if (page === 'collections') bindCollections();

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
bindCoachSettings();
render();
