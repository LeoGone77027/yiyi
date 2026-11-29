import { months, monthName } from './monthly.js';
import { officialResources } from './resources.js';

const official = 'https://www.ets.org';
const pdf = official + '/pdfs/toefl/';
const audio = official + '/content/dam/ets-org/pdfs/toefl/';
const teacherSource = officialResources[3].links[0][1];
const teacherAudio = ['teacher-practice-test-1-audio-file.zip','teacher-practice-test-2-audio-file.zip',
  'teacher-practice-test-3-audio.zip','teacher-practice-test-4-audio-files.zip','teacher-practice-test-5-audio-files.zip'];

const archive = [
  ...officialResources.slice(0,2).map((resource,index) => ({
    title:resource.title, section:'全科', detail:resource.description,
    links:[...resource.links,['站内听力答题','#listen-test?set='+(index+1)]],
  })),
  ...teacherAudio.map((filename,index) => ({
    title:'ETS 教师资源练习卷 ' + (index+1), section:'全科',
    detail:'ETS 在教师资源页公开的全长练习。配套 PDF、音频及阅读与听力答案。',
    links:[['官方试卷 PDF',pdf+'toefl-ibt-teachers-resources-practice-test-'+(index+1)+'.pdf'],['官方音频 ZIP',audio+filename],['ETS 原始发布页',teacherSource]],
  })),
  {title:'ETS 阅读专项',section:'阅读',detail:'公开教案附学生练习和答案，覆盖新版阅读题型。',
    links:[['阅读练习 PDF',pdf+'toefl-ibt-lesson-plan-reading.pdf'],['ETS 原始发布页',teacherSource]]},
  {title:'ETS 听力专项',section:'听力',detail:'公开教案附听力活动、答案与原声音频。',
    links:[...officialResources[2].links,['站内打开音频','#bank?section=listening']]},
  {title:'ETS 口语专项',section:'口语',detail:'公开教案提供听后复述与访谈应答活动，附练习音频。',
    links:[['口语练习 PDF',pdf+'toefl-ibt-lesson-plan-speaking.pdf'],['官方音频 ZIP',audio+'speaking-lesson-plans-audio.zip'],['ETS 原始发布页',teacherSource]]},
  {title:'ETS 写作专项',section:'写作',detail:'公开教案提供句子重组、邮件与学术讨论的训练材料。',
    links:[['写作练习 PDF',pdf+'toefl-ibt-lesson-plan-writing.pdf'],['ETS 原始发布页',teacherSource]]},
];

const forMonth = month => archive[Number(month.slice(-2))-1];
const link = ([name,url]) => '<a class="button ' + (url.startsWith('#') ? 'primary' : 'quiet') + '" href="' + url +
  '"' + (url.startsWith('#') ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + name + '</a>';
const caption = '每个学习月安排一份 ETS 公开免费材料。月份用于备考计划。';

export function officialMonthlyIndex() {
  return '<div class="page-heading v4-heading"><h1>每月官方题集</h1><p>' + caption + '</p></div>' +
    '<div class="archive-toolbar"><a class="text-link" href="' + teacherSource + '" target="_blank" rel="noopener noreferrer">查看 ETS 官方发布页</a>' +
    '<a class="text-link" href="#collections">我的收藏</a></div><section class="archive-grid" aria-label="2026 年 ETS 官方练习计划">' +
    months.map(month => { const set=forMonth(month); return '<article class="panel archive-card"><a class="archive-title" href="#month?month=' +
      month + '">' + monthName(month) + '<span class="text-link">打开题集</span></a><div class="archive-tags"><span class="tag">' +
      set.section + '</span><span class="tag archive-count">ETS 免费</span></div><p>' + set.title + '</p></article>'; }).join('') + '</section>';
}

export function officialMonthPage(query) {
  const value = query.get('month');
  const month = months.includes(value) ? value : months[0];
  const set = forMonth(month);
  return '<div class="archive-toolbar"><a class="text-link" href="#monthly">返回每月官方题集</a><a class="text-link" href="#mock">进入模考</a></div>' +
    '<section class="panel format-panel archive-cover"><h1>' + monthName(month) + '</h1><p>' + caption + '</p></section>' +
    '<section class="panel format-panel resource-section"><h2>' + set.title + '</h2><p>' +
    set.detail + '</p><div class="action-row">' + set.links.map(link).join('') + '</div></section>';
}
