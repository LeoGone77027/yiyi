import { officialResources } from './resources.js';

export const officialSetCount = 34;
export const skillNames = ['选择回应', '校园对话', '校园公告', '学术讲座'];
export const practiceSets = [
  {id:'1', name:'ETS 官方全长练习卷 1', document:officialResources[0].links[1][1], audio:officialResources[0].links[2][1],
    questionPages:[[17,18,19,20],[22,23,24]], answerPages:[25,26]},
  {id:'2', name:'ETS 官方全长练习卷 2', document:officialResources[1].links[1][1], audio:officialResources[1].links[2][1],
    questionPages:[[17,18,19,20],[22,23,24,25]], answerPages:[26,27]},
];

const groups = [
  [[1,8,0],[9,10,1],[11,12,1],[13,14,2],[15,18,3]],
  [[1,8,0],[9,10,1],[11,12,2],[13,16,3]],
];

export const reviewGuides = {
  '选择回应': '第一遍只记说话人的目的，例如询问信息、请求帮忙或提出建议。第二遍检验选项是否真正完成了这个交际动作，再排除只重复原词的选项。',
  '校园对话': '按“问题、限制、决定”记三点。结尾常用新决定修正开头的提议。遇到细节题，按题干要求定位说话人和时间。',
  '校园公告': '把公告分成“为什么通知、什么有变化、听众要做什么”。重听时分别记录日期、条件和行动，避免用旧安排回答。',
  '学术讲座': '先用一句话写主旨，再给例子标注功能，例如解释、对比或举证。题干询问例子时，回到它支撑的观点。',
};

export function metadata(module, number) {
  const group = groups[module - 1]?.find(([start,end]) => number >= start && number <= end);
  if (!group) throw new Error('题号不属于该听力模块。');
  const [start, end, category] = group;
  return {module, number, kind:skillNames[category], first:category === 0 ? number : start, last:category === 0 ? number : end};
}

export function pdfLines(items) {
  const lines = [];
  for (const item of items) {
    const text = item.str?.trim();
    if (!text) continue;
    const y = item.transform[5];
    const previous = lines.at(-1);
    if (previous && Math.abs(previous.y - y) < 0.8) previous.text += ' ' + text;
    else lines.push({y, text});
  }
  return lines.map(line => line.text.replace(/\s+/g,' ').trim()).filter(line =>
    line && !/^(?:TOEFL\s*iBT|TOEFL\s*®\s*iBT|\d+$)/i.test(line));
}

export function readModule(module, lines, keyLines) {
  const answerKey = new Map(keyLines.flatMap(line => {
    const match = line.match(/^(\d+)\s+([A-D])$/);
    return match ? [[Number(match[1]),match[2]]] : [];
  }));
  const questions = [];
  let current;
  let option;
  let transit = false;
  let passage = [];
  function finish() {
    if (current) questions.push({...current, transcript:passage.join(' ')});
    current = undefined;
    option = undefined;
  }
  for (const line of lines) {
    if (/^(Listen to\b|Choose the best response\b)/i.test(line)) {
      finish();
      transit = true;
      passage = [];
      continue;
    }
    const question = line.match(/^(\d+)\.\s*(.*)$/);
    if (question) {
      finish();
      transit = false;
      const number = Number(question[1]);
      current = {...metadata(module,number), prompt:question[2], options:[], answer:answerKey.get(number)};
      continue;
    }
    if (transit) {
      passage.push(line);
      continue;
    }
    if (!current) continue;
    const choice = line.match(/^\(([A-D])\)\s*(.*)$/);
    if (choice) {
      option = {letter:choice[1], text:choice[2]};
      current.options.push(option);
    } else if (option) {
      option.text += ' ' + line;
    } else {
      current.prompt += ' ' + line;
    }
  }
  finish();
  const expected = module === 1 ? 18 : 16;
  const valid = questions.length === expected && answerKey.size === expected && questions.every((item,index) =>
    item.number === index+1 && item.prompt.trim() && item.options.length === 4 &&
    item.options.every((itemOption,i) => itemOption.letter === 'ABCD'[i] && itemOption.text.trim()) && /^[A-D]$/.test(item.answer));
  if (!valid) throw new Error('官方试卷的题号或答案表发生变化，当前版本暂时无法安全判分。');
  return questions;
}

export function identifyTrack(track) {
  const filename = track.name.split('/').at(-1);
  const match = filename.match(/^Listening\s*(\d+)_.*_Questions?\s*(\d+)(?:\s*[-–]\s*(\d+))?\.[a-z0-9]+$/i);
  if (!match) return '';
  return [Number(match[1]),Number(match[2]),Number(match[3] ?? match[2])].join(':');
}

export const audioKey = ({module,first,last}) => [module,first,last].join(':');
export const itemId = ({module,number}) => module + '-' + number;

export function scoreListening(questions, answers) {
  const totals = Object.fromEntries(skillNames.map(name => [name,{total:0,correct:0,unanswered:0}]));
  let correct = 0;
  let unanswered = 0;
  const report = questions.map(question => {
    const picked = answers[itemId(question)];
    const valid = /^[A-D]$/.test(picked);
    const right = valid && picked === question.answer;
    const type = totals[question.kind];
    type.total++;
    if (right) { type.correct++; correct++; }
    if (!valid) { type.unanswered++; unanswered++; }
    return {question, picked:valid ? picked : '', right};
  });
  return {correct, unanswered, total:questions.length, percent:Math.round(100 * correct / questions.length) || 0, report, totals};
}

let pdfLibrary;
export async function loadListeningTest(set, input, signal) {
  if (!pdfLibrary) {
    pdfLibrary = import('./vendor/pdf.min.mjs').then(lib => {
      lib.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
      return lib;
    });
  }
  const library = await pdfLibrary;
  let bytes;
  if (input) {
    if (input.size > 25 * 1024 * 1024) throw new Error('试卷文件超过 25 MB。');
    bytes = await input.arrayBuffer();
  } else {
    const response = await fetch(set.document,{signal,credentials:'omit'});
    if (!response.ok) throw new Error('ETS 暂时无法提供试卷。');
    bytes = await response.arrayBuffer();
  }
  if (signal.aborted) throw new DOMException('Canceled','AbortError');
  const task = library.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useWasm:false,useSystemFonts:false});
  try {
    const pdf = await task.promise;
    const load = async page => pdfLines((await (await pdf.getPage(page)).getTextContent()).items);
    const data = [];
    for (const [index,pages] of set.questionPages.entries()) {
      const questions = await Promise.all(pages.map(load));
      const answers = await load(set.answerPages[index]);
      data.push(...readModule(index+1, questions.flat(), answers));
    }
    return data;
  } finally {
    await task.destroy();
  }
}
