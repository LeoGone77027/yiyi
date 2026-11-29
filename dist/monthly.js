const monthNumbers = Array.from({length: 11}, (_, index) => '2026-' + String(index + 1).padStart(2, '0'));
export const months = [...monthNumbers].reverse();
const bankKey = 'toefl-focus.monthly-imports.v1';
const favoritesKey = 'toefl-focus.collections.v1';
const sections = ['reading', 'listening', 'speaking', 'writing'];
const types = {
  reading: ['日常阅读', '学术阅读', '词汇补全'],
  listening: ['选择回应', '听对话', '听公告', '听讲座'],
  speaking: ['访谈应答', '听后复述'],
  writing: ['句子重组', '邮件写作', '学术讨论'],
};

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

export function monthName(month) {
  return '2026 年 ' + Number(month.slice(-2)) + ' 月';
}

export function makeMonthlyGroups(questions) {
  const grouped = new Map(monthNumbers.map(month => [month, []]));
  for (const section of sections) {
    const units = new Map();
    for (const question of questions.filter(question => question.section === section)) {
      const key = question.material?.title || question.id;
      if (!units.has(key)) units.set(key, []);
      units.get(key).push(question);
    }
    let index = 0;
    for (const unit of units.values()) {
      grouped.get(monthNumbers[index % monthNumbers.length]).push(...unit);
      index++;
    }
  }
  return grouped;
}

function required(value, name, max = 6000) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error(name + '缺失或超过长度限制。');
  return value.trim();
}

function stringList(value, name, min = 1, max = 12) {
  if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error(name + '数量无效。');
  return value.map(entry => required(entry, name, 1800));
}

function link(value, name) {
  try {
    const url = new URL(required(value, name, 1000));
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error();
    return url.href;
  } catch {
    throw new Error(name + '应为 HTTPS 链接。');
  }
}

function assertDate(date) {
  if (!/^(2026)-(0[1-9]|1[01])-\d\d$/.test(date) || date > '2026-11-29') {
    throw new Error('考试日期应在 2026-01-21 至 2026-11-29 之间。');
  }
  const parsed = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date || date < '2026-01-21') {
    throw new Error('考试日期应在 2026-01-21 至 2026-11-29 之间。');
  }
  return date;
}

function readQuestion(question, source, index) {
  try {
    const section = question.section;
    const type = question.type;
    if (!types[section]?.includes(type)) throw new Error('科目或题型不在 2026 新版分类中。');
    const examDate = assertDate(question.examDate || source.examDate);
    const entry = {
      id: 'import-' + crypto.randomUUID(),
      section, type, examDate, sourceName: source.name, sourceUrl: source.url,
      title: required(question.title, '题目名称', 180), prompt: required(question.prompt, '题干'),
      level: question.level === '进阶' ? '进阶' : '基础',
      seconds: Number.isInteger(question.seconds) && question.seconds > 0 && question.seconds <= 1800
        ? question.seconds : ({reading: 75, listening: 70, speaking: 45, writing: 420})[section],
    };
    if (question.material) entry.material = {
      title: required(question.material.title, '材料标题', 180),
      text: required(question.material.text, '材料正文', 12000),
    };
    if (question.audioUrl) entry.audioUrl = link(question.audioUrl, '音频地址');
    if (section === 'reading' || section === 'listening') {
      entry.explanation = required(question.explanation, '解析', 3500);
      if (type === '词汇补全') {
        if (!entry.material) throw new Error('词汇补全需要材料正文。');
        entry.accepted = stringList(question.accepted, '备选答案', 1, 8).map(word => word.toLowerCase());
      } else {
        entry.choices = stringList(question.choices, '选项', 4, 4);
        if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer > 3) throw new Error('answer 应为 0–3 的选项索引。');
        entry.answer = question.answer;
      }
    } else if (type === '句子重组') {
      entry.pieces = stringList(question.pieces, '词块', 2, 14);
      const order = question.solution;
      if (!Array.isArray(order) || order.length !== entry.pieces.length || new Set(order).size !== order.length ||
          order.some(i => !Number.isInteger(i) || i < 0 || i >= order.length)) throw new Error('solution 应为完整的词块索引序列。');
      entry.solution = order;
      entry.explanation = required(question.explanation, '解析', 3500);
    } else {
      entry.checklist = question.checklist ? stringList(question.checklist, '自查要点') : ['核对是否完整回应了题目。'];
      if (question.sample) entry.sample = required(question.sample, '参考作答', 12000);
      if (type === '听后复述' && !entry.sample) throw new Error('听后复述需要参考原句 sample。');
      if (question.tasks) entry.tasks = stringList(question.tasks, '作答要求');
      if (question.posts) {
        if (!Array.isArray(question.posts) || question.posts.length > 5) throw new Error('讨论帖列表无效。');
        entry.posts = question.posts.map(post => ({name: required(post?.name, '发帖人', 100), text: required(post?.text, '讨论内容')}));
      }
    }
    return entry;
  } catch (error) {
    throw new Error('第 ' + (index + 1) + ' 题：' + error.message);
  }
}

export function importedQuestions() {
  const data = read(bankKey, []);
  return Array.isArray(data) ? data.filter(entry => entry?.id && entry?.sourceName && monthNumbers.includes(entry.examDate?.slice(0, 7))) : [];
}

export async function importMonthlyFile(file) {
  if (file.size > 3 * 1024 * 1024) throw new Error('JSON 文件须小于 3 MB。');
  let data;
  try { data = JSON.parse(await file.text()); } catch { throw new Error('文件内容不是有效的 JSON。'); }
  if (!Array.isArray(data?.questions) || !data.questions.length || data.questions.length > 800) throw new Error('questions 应包含 1–800 道题。');
  const source = { name: required(data.source?.name, '来源名称', 180), url: link(data.source?.url, '来源链接'), examDate: data.examDate };
  const incoming = data.questions.map((question, index) => readQuestion(question, source, index));
  const previous = importedQuestions();
  const signature = question => JSON.stringify([question.examDate, question.section, question.type, question.title, question.prompt]);
  const known = new Set(previous.map(signature));
  const unique = incoming.filter(question => {
    const key = signature(question);
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
  try { localStorage.setItem(bankKey, JSON.stringify([...previous, ...unique])); } catch {
    throw new Error('浏览器本机空间不足，导入没有保存。');
  }
  return unique;
}

export function downloadTemplate() {
  const example = {
    source: { name: '填写已授权资料的发布者', url: 'https://www.ets.org/' },
    examDate: '2026-01-28',
    questions: [{
      title: '模板题 · 校园图书馆通知', section: 'reading', type: '日常阅读', level: '基础',
      seconds: 60, material: {title: 'A Library Notice', text: 'The library will open at noon on Friday.'},
      prompt: 'When will the library open?', choices: ['At nine', 'At noon', 'At two', 'At five'],
      answer: 1, explanation: 'at noon 表示中午。',
    }],
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(example, null, 2)], {type:'application/json'}));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'toefl-monthly-import-template.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function collections() {
  const store = read(favoritesKey, {});
  return Array.isArray(store) || !store || typeof store !== 'object' ?
    {'我的收藏': []} : {'我的收藏': [], ...store};
}

export function saveToCollection(name, questionId) {
  const title = required(name, '题集名称', 40);
  if (['__proto__', 'constructor', 'prototype'].includes(title)) throw new Error('请换个题集名称。');
  const all = collections();
  const ids = Array.isArray(all[title]) ? all[title].filter(id => typeof id === 'string') : [];
  all[title] = [...new Set([...ids, questionId])];
  try { localStorage.setItem(favoritesKey, JSON.stringify(all)); } catch { throw new Error('无法保存收藏。'); }
  return title;
}

export function removeFromCollection(name, questionId) {
  const all = collections();
  if (!Object.hasOwn(all, name) || !Array.isArray(all[name])) return;
  all[name] = all[name].filter(id => id !== questionId);
  localStorage.setItem(favoritesKey, JSON.stringify(all));
}
