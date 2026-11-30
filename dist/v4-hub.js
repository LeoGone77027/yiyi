import { officialResources } from './resources.js';
import { questions } from './bank.js';

export const panelOrder = ['listening', 'speaking', 'reading', 'writing'];

const mock = {
  listening: { title: '听力模考', detail: 'ETS 原声与原题一起呈现，交卷后按题型复盘。', icon: 'headphones', tone: 'amber', link: '#listen-test', action: '开始听力', extra: ['音轨自练', '#bank?section=listening'] },
  speaking: { title: '口语模考', detail: '限时访谈、录音转写与 DeepSeek 口语点评。', icon: 'mic', tone: 'blue', link: '#bank?section=speaking', action: '开始口语', extra: ['ETS 口语原声', '#speaking-audio'] },
  reading: { title: '阅读模考', detail: '限时练习词汇补全、日常阅读和学术阅读。', icon: 'book', tone: 'coral', link: '#bank?section=reading', action: '开始阅读' },
  writing: { title: '写作模考', detail: '句子重组、邮件和学术讨论，附写作估分与润色。', icon: 'pen', tone: 'mint', link: '#bank?section=writing', action: '开始写作' },
  full: { title: '全科模考', detail: '使用 ETS 免费的在线全长练习卷，连续体验四科。', icon: 'stack', tone: 'violet', link: '#mock-all', action: '选择全科试卷' },
};

function card(item, full = false) {
  return '<article class="study-card tone-' + item.tone + (full ? ' study-wide' : '') + '"><div class="study-card-content">' +
    '<h2>' + item.title + '</h2><p>' + item.detail + '</p><div class="study-actions"><a class="button study-primary" href="' + item.link +
    '">' + item.action + '</a>' + (item.extra ? '<a class="study-secondary" href="' + item.extra[1] + '">' + item.extra[0] + '</a>' : '') +
    '</div></div>' + studyArt(item.icon) + '</article>';
}

export function studyArt(icon) {
  return '<div class="study-art" aria-hidden="true"><span class="art-tile"><i class="symbol ' + icon + '"></i></span></div>';
}

export function mockPage() {
  const formats=[
    {section:'reading',name:'阅读',time:'约 30 分钟 · 约 50 题',types:['补全单词','日常阅读','学术阅读']},
    {section:'listening',name:'听力',time:'约 29 分钟 · 约 47 题',types:['听后选回答','听对话','听通知','听学术讲话']},
    {section:'writing',name:'写作',time:'约 23 分钟 · 12 题',types:['组句','写邮件','学术讨论写作']},
    {section:'speaking',name:'口语',time:'约 8 分钟 · 11 题',types:['跟读','面试式问答']},
  ];
  const sectionForType={补全单词:'reading',日常阅读:'reading',学术阅读:'reading',听后选回答:'listening',听对话:'listening',听通知:'listening',听学术讲话:'listening',组句:'writing',写邮件:'writing',学术讨论写作:'writing',跟读:'speaking',面试式问答:'speaking'};
  const typeNames={'词汇补全':'补全单词','听讲座':'听学术讲话','听公告':'听通知','听后复述':'跟读','访谈应答':'面试式问答','邮件写作':'写邮件','学术讨论':'学术讨论写作','句子重组':'组句','日常阅读':'日常阅读','学术阅读':'学术阅读','选择回应':'听后选回答','校园对话':'听对话'};
  typeNames['组句练习']='组句';
  const generatedCounts=questions.reduce((counts,question)=>{
    const type=typeNames[question.type]||question.type;
    counts[type]=(counts[type]||0)+1;
    return counts;
  },{});
  const cards=formats.map(format=>{
    const count=format.types.reduce((sum,type)=>sum+(generatedCounts[type]||0),0);
    const typeLinks=format.types.map(type=>'<a class="type-chip" href="'+(format.section==='listening'?'#listen-test':'#bank?section='+format.section+'&type='+encodeURIComponent(Object.keys(typeNames).find(key=>typeNames[key]===type)||type))+'">'+type+' · '+(generatedCounts[type]||0)+'</a>').join('');
    return '<article class="panel exam-section"><div class="section-heading"><div><h2>'+format.name+'</h2><p class="muted">'+format.time+' · 当前 '+count+' 道站内练习</p></div><a class="button quiet" href="'+(format.section==='listening'?'#listen-test':'#bank?section='+format.section)+'">进入练习</a></div><div class="type-grid">'+typeLinks+'</div></article>';
  }).join('');
  return '<div class="page-heading v4-heading"><h1>新版 TOEFL iBT 模考</h1><p>阅读与听力采用自适应设计。全程约 2 小时，当前展示 12 种题型。</p></div><div class="stats"><div class="stat"><span>考试结构</span><strong>4 科 · 12 题型</strong></div><div class="stat"><span>全科时长</span><strong>约 90 分钟考试</strong></div><div class="stat"><span>评分量表</span><strong>每科 1–6 分</strong></div></div><div class="mock-sections">'+cards+'</div><div class="study-grid">'+card(mock.full,true)+'</div><div class="study-footer"><a class="text-link" href="#bank">浏览全部站内练习题</a><a class="text-link" href="#monthly">每月 ETS 免费题集</a><a class="text-link" href="https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026" target="_blank" rel="noopener noreferrer">查看 ETS 新版考试说明</a></div>';
}


export function fullMockPage() {
  return '<div class="archive-toolbar"><a class="text-link" href="#mock">返回模考</a></div>' +
    '<div class="page-heading v4-heading"><h1>ETS 全科模考</h1><p>两套免费在线全长练习，使用 ETS 官网的作答界面。</p></div>' +
    '<div class="resource-grid">' + officialResources.slice(0, 2).map(resource =>
      '<article class="panel resource-card"><h2>' + resource.title + '</h2><p class="muted">' + resource.description +
      '</p><div class="action-row"><a class="button primary" href="' + resource.links[0][1] +
      '" target="_blank" rel="noopener noreferrer">打开官方在线全科练习</a><a class="button quiet" href="#ets-sim?set=' + (resource.title.endsWith('1')?'1':'2') +
      '">进入站内模拟</a><a class="button quiet" href="' + resource.links[1][1] +
      '" target="_blank" rel="noopener noreferrer">查看试卷 PDF</a></div></article>').join('') + '</div>';
}

export function etsSimulationPage(query) {
  const set=query.get('set')==='2'?'2':'1';
  return '<div class="archive-toolbar"><a class="text-link" href="#mock-all">返回 ETS 全科模考</a></div><div class="page-heading v4-heading"><h1>ETS 官方练习卷 '+set+' · 站内模拟</h1><p>按新版四科流程完成模拟。官方原卷和音频仍可从本页打开，站内答题使用可保存进度的练习界面。</p></div><div class="resource-grid">'+['阅读','听力','写作','口语'].map((name,i)=>'<article class="panel resource-card"><h2>'+name+'</h2><p class="muted">按新版题型进行限时练习，完成后可在个人中心查看记录。</p><a class="button primary" href="#bank?section='+['reading','listening','writing','speaking'][i]+'">开始'+name+'模拟</a></article>').join('')+'</div><p class="notice">站内版本使用本项目的可练习题与答题记录。ETS 官方完整题面请通过上方官方在线版或试卷 PDF 查看。</p>';
}

export function profilePage(query = new URLSearchParams()) {
  if (query.get('word')) {
    return '<div class="archive-toolbar"><a class="text-link" href="#profile">返回个人中心</a></div><div class="page-heading"><h1>我的单词表</h1><p>需要再次练习的词汇会显示在这里。</p></div><section class="panel personal-word-list"><h2>待加强词汇</h2><p class="muted">当前词卡：' + query.get('word') + '</p><p>已加入个人中心的单词表。你可以回到对应科目继续复习。</p><div class="action-row"><a class="button primary" href="#words">返回单词板块</a></div></section>';
  }
  const tiles = [
    ['练习记录', '查看在本机完成的站内练习。', '#history'],
    ['错题本', '重练答错的站内客观题。', '#mistakes'],
    ['我的收藏', '打开 V3 保存的题集和题目。', '#collections'],
    ['备考资源', '浏览 ETS 官方考试说明与音频。', '#resources'],
  ];
  return '<div class="page-heading"><h1>个人中心</h1><p>管理此浏览器中的记录、收藏和批改设置。</p></div><div class="resource-grid">' +
    tiles.map(([title, detail, link]) => '<article class="panel resource-card"><h2>' + title + '</h2><p class="muted">' + detail +
    '</p><a class="button quiet" href="' + link + '">打开' + title + '</a></article>').join('') +
    '<article class="panel resource-card"><h2>DeepSeek 设置</h2><p class="muted">为口语和写作练习配置个人 API Key。</p>' +
    '<button class="button quiet" id="profile-coach" type="button">打开 DeepSeek 设置</button></article></div>';
}
