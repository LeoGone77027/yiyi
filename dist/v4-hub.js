import { officialResources } from './resources.js';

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
  return '<div class="page-heading v4-heading"><h1>选择模拟考试科目</h1>' +
    '<p>按科目计时练习，或进入 ETS 官方全长练习卷。</p></div>' +
    '<div class="study-grid">' + panelOrder.map(id => card(mock[id])).join('') + card(mock.full, true) + '</div>' +
    '<div class="study-footer"><a class="text-link" href="#bank">浏览全部站内练习题</a><a class="text-link" href="#monthly">每月官方题集</a></div>';
}

export function fullMockPage() {
  return '<div class="archive-toolbar"><a class="text-link" href="#mock">返回模考</a></div>' +
    '<div class="page-heading v4-heading"><h1>ETS 全科模考</h1><p>两套免费在线全长练习，使用 ETS 官网的作答界面。</p></div>' +
    '<div class="resource-grid">' + officialResources.slice(0, 2).map(resource =>
      '<article class="panel resource-card"><h2>' + resource.title + '</h2><p class="muted">' + resource.description +
      '</p><div class="action-row"><a class="button primary" href="' + resource.links[0][1] +
      '" target="_blank" rel="noopener noreferrer">打开官方在线全科练习</a><a class="button quiet" href="' + resource.links[1][1] +
      '" target="_blank" rel="noopener noreferrer">查看试卷 PDF</a></div></article>').join('') + '</div>';
}

export function profilePage() {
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
