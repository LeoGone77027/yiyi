import { deckSizes, fetchDeck, groupDeck, searchWords } from './vocabulary-data.js';
import { panelOrder, studyArt } from './v4-hub.js';

const key = 'toefl-focus.words.v1';
const hour = 60*60*1000;
const day = 24*hour;
const number = new Intl.NumberFormat('zh-CN');
const pageSize = 30;
const decks = {
  listening:{name:'听力单词',description:'校园对话、公告和学术讲座常见表达。',icon:'headphones',tone:'blue'},
  speaking:{name:'口语单词',description:'组织观点、举例和补充理由的实用搭配。',icon:'mic',tone:'amber'},
  reading:{name:'阅读单词',description:'学术文章中的概念、过程和逻辑关系。',icon:'book',tone:'mint'},
  writing:{name:'写作单词',description:'写邮件和讨论时可直接使用的精确表达。',icon:'pen',tone:'violet'},
};
const safe = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

function load() {
  try { const value=JSON.parse(localStorage.getItem(key)||'{}'); return value && typeof value==='object' ? value : {}; } catch { return {}; }
}

function save(progress) {
  try { localStorage.setItem(key,JSON.stringify(progress)); return true; } catch { return false; }
}

function counts(items,progress,now=Date.now()) {
  const mastered=items.filter(word=>(progress[word.id]?.stage || 0)>=1).length;
  const due=items.filter(word=>progress[word.id] && progress[word.id].due<=now).length;
  const fresh=items.filter(word=>!progress[word.id]).length;
  return {mastered,due,fresh};
}

function deckCounts(id,progress,now=Date.now()) {
  const recorded = Object.entries(progress)
    .filter(([key,value])=>key.startsWith(id+'-') && value && Number.isFinite(value.due));
  return {
    mastered:recorded.filter(([,value])=>value.stage>=1).length,
    learned:recorded.length,
    due:recorded.filter(([,value])=>value.due<=now).length,
    started:recorded.length,
  };
}

export function scheduleWord(previous, known, now=Date.now()) {
  if (!known) return {stage:0,due:now+2*60*1000};
  const stage=Math.min(5,(previous?.stage||0)+1);
  return {stage,due:now+[0,1,3,7,14,30][stage]*day};
}

export function wordsPage() {
  const progress=load();
  return '<div class="page-heading v4-heading"><h1>单词背诵</h1><p>先回忆词义，再核对释义和用法。复习间隔根据你的反馈安排。</p></div>' +
    '<div class="study-grid">' + panelOrder.map(id=>{
      const deck=decks[id]; const total=deckSizes[id]; const stats=deckCounts(id,progress);
      return '<article class="study-card tone-' + deck.tone + '"><div class="study-card-content"><h2>' + deck.name + '</h2><p>' +
        deck.description + '</p><div class="word-track"><progress value="' + stats.mastered + '" max="' + total +
        '" aria-label="' + deck.name + '学习进度"></progress><p>已学习 ' + number.format(stats.learned) + ' · 已掌握 ' + number.format(stats.mastered) + ' / ' + number.format(total) + ' 词 · 待复习 ' +
        number.format(stats.due) + '</p></div><div class="study-actions"><a class="button study-primary" href="#word-study?section=' +
        id + '">' + (stats.started === 0 ? '开始学习' : '继续学习') +
        '</a><a class="study-secondary" href="#word-topic?section=' + id + '">分类与进度</a><button class="study-secondary reset-word-link" type="button" data-reset-section="' + id + '">重置</button></div></div>' + studyArt(deck.icon) + '</article>';
    }).join('') + '</div><div class="study-footer"><a class="text-link" href="./vocab-data/NOTICE.txt" target="_blank" rel="noopener">词库来源与许可</a></div>';
}

function preparedItems(items,progress,now=Date.now()) {
  const due=items.filter(item=>progress[item.id]&&progress[item.id].due<=now)
    .sort((a,b)=>progress[a.id].due-progress[b.id].due);
  return [...due,...items.filter(item=>!progress[item.id])];
}

function detail(word) {
  return (word.phonetic ? '<p class="muted word-phonetic"><span class="visually-hidden">音标 </span>/' +
        safe(word.phonetic) + '/</p>' : '') +
    '<p class="word-meaning">' + safe(word.meaning) + '</p>' +
    (word.definition ? '<p class="word-definition"><span class="muted">英文释义 </span><span lang="en">' +
      safe(word.definition) + '</span></p>' : '') +
    (word.example ? '<p class="word-example"><span class="muted">例句 </span><span lang="en">' + safe(word.example) + '</span></p>' : '') +
    (word.exampleSense ? '<p class="muted"><span>例句中的义项 </span><span lang="en">' + safe(word.exampleSense) + '</span></p>' : '') +
    (word.translation ? '<p class="muted">' + safe(word.translation) + '</p>' : '');
}

export function chosenDeck(query) {
  const id=query.get('section');
  return Object.hasOwn(decks,id) ? id : panelOrder[0];
}

export function wordTopicPage(query) {
  const id=chosenDeck(query);
  const group=query.get('topic') || '';
  const title=decks[id].name;
  return '<div class="archive-toolbar"><a class="text-link" href="#words">返回单词分类</a></div>' +
    '<div class="page-heading v4-heading"><h1>' + title + (group?' · '+safe(group):'') + '</h1><p>查看主题词汇、学习进度和复习状态。</p></div>' +
    '<div id="topic-loading" role="status" class="muted">正在加载主题进度…</div><div id="topic-workspace" hidden></div>';
}

export function bindWordTopics(host,query) {
  const id=chosenDeck(query);
  const status=host.querySelector('#topic-loading');
  const workspace=host.querySelector('#topic-workspace');
  const controller=new AbortController();
  async function start() {
    try {
      const items=await fetchDeck(id,controller.signal);
      if(controller.signal.aborted) return;
      const progress=load();
      const groups=groupDeck(items,id);
      const selected=groups.find(group=>group.key===query.get('topic'));
      if(!selected) {
        status.hidden=true;
        workspace.hidden=false;
        workspace.innerHTML='<div class="topic-grid">' + groups.map((group,index)=>{
          const learned=group.items.filter(word=>progress[word.id]).length;
          const mastered=group.items.filter(word=>(progress[word.id]?.stage||0)>=2).length;
          const tone=['blue','amber','mint','violet','coral'][index%5];
          const href='#word-topic?section='+id+'&topic='+encodeURIComponent(group.key);
          return '<a class="panel topic-card tone-'+tone+'" href="'+href+'"><span class="tag">'+safe(title)+'</span><h2>'+safe(group.name)+'</h2><p>已学习 '+number.format(learned)+' / '+number.format(group.items.length)+'</p><p>已掌握 '+number.format(mastered)+' / '+number.format(group.items.length)+'</p><progress value="'+mastered+'" max="'+group.items.length+'" aria-label="'+safe(group.name)+'掌握进度"></progress></a>';
        }).join('')+'</div>';
        return;
      }
      status.hidden=true;
      workspace.hidden=false;
      const learned=selected.items.filter(word=>progress[word.id]).length;
      const mastered=selected.items.filter(word=>(progress[word.id]?.stage||0)>=2).length;
      workspace.innerHTML='<section class="panel topic-progress"><h2>词汇学习进度</h2><div class="topic-stats"><div><span>主题词汇</span><strong>'+number.format(selected.items.length)+'</strong></div><div><span>已学习</span><strong>'+number.format(learned)+' / '+number.format(selected.items.length)+'</strong></div><div><span>掌握率</span><strong>'+Math.round(100*mastered/selected.items.length)+'%</strong></div></div></section><section class="panel"><h2>本主题词表</h2><div class="items">'+selected.items.slice(0,30).map(word=>'<details class="panel word-list"><summary lang="en">'+safe(word.term)+'</summary>'+detail(word)+'</details>').join('')+'</div></section><div class="topic-start"><button class="button primary" type="button" id="start-topic">开始学习</button></div>';
      workspace.querySelector('#start-topic').addEventListener('click',()=>startTopicSession(host,id,selected.items));
    } catch {
      if(!controller.signal.aborted) status.textContent='主题词表暂时无法加载。';
    }
  }
  start();
  return ()=>controller.abort();
}

function titleFor(key) {
  return {listening:'听力',speaking:'口语',reading:'阅读',writing:'写作'}[key] || key;
}

function startTopicSession(host,id,items) {
  const workspace=host.querySelector('#topic-workspace');
  const progress=load();
  const queue=items.filter(word=>!progress[word.id] || progress[word.id].due<=Date.now());
  const session=queue.length?queue:items;
  let index=0,revealed=false;
  function render() {
    if(index>=session.length){workspace.innerHTML='<section class="panel word-flash"><h2>本轮学习完成</h2><p class="muted">已完成 '+session.length+' 张词卡。</p><a class="button quiet" href="#word-topic?section='+id+'&topic='+encodeURIComponent(topicKey)+'">返回主题</a></section>';return;}
    const word=session[index];
      workspace.innerHTML='<section class="panel word-flash"><div class="section-heading"><span class="tag">第 '+(index+1)+' / '+session.length+' 题</span><span class="tag">学习中</span></div><button type="button" class="topic-card-face" id="flip-word"><span lang="en">'+safe(word.term)+'</span><small>'+ (revealed?detail(word):'点击查看释义') +'</small></button><div class="action-row topic-controls"><button class="button quiet" id="word-again" '+(!revealed?'hidden':'')+'>不熟</button><button class="button quiet" id="pause-topic">暂停</button><button class="button primary" id="word-known" '+(!revealed?'hidden':'')+'>我会</button></div></section>';
    workspace.querySelector('#flip-word').addEventListener('click',()=>{revealed=true;render();});
    workspace.querySelector('#pause-topic').addEventListener('click',()=>location.hash='#word-topic?section='+id+'&topic='+encodeURIComponent(topicKey));
    if(revealed) {
      workspace.querySelector('#word-again').addEventListener('click',()=>advance(false));
      workspace.querySelector('#word-known').addEventListener('click',()=>advance(true));
    }
    function advance(known) {
      const previous=progress[word.id];
      progress[word.id]=scheduleWord(previous,known);
      save(progress);
      index++;
      revealed=false;
      render();
    }
  }
  const topicKey=new URLSearchParams(location.hash.split('?')[1]).get('topic')||'';
  render();
}

export function wordStudyPage(query) {
  const id=chosenDeck(query);
  const list=query.get('list')==='1';
  return '<div class="archive-toolbar"><a class="text-link" href="#words">返回单词板块</a><a class="text-link" href="#word-study?section=' +
    id + (list?'':'&list=1') + '">' + (list?'进入背诵':'浏览词表') + '</a></div>' +
    '<div class="page-heading v4-heading"><h1>' + decks[id].name + '</h1><p>' + decks[id].description +
    ' 共 ' + number.format(deckSizes[id]) + ' 词。</p></div>' +
    '<p id="word-loading" role="status" class="muted">正在加载词库…</p><div id="word-workspace"' +
    (list ? ' data-word-list' : '') + ' hidden></div>';
}

function bindFlashcards(host,id,items,target) {
  host.querySelector('#word-workspace').innerHTML =
    '<div id="word-session"></div><p id="word-announcement" role="status" class="visually-hidden"></p>';
  const panel=host.querySelector('#word-session');
  let progress=load();
  let requested=items.find(word=>word.id===target);
  let item;
  let revealed=false;
  let steps=0;
  let storageOk=true;
  let againCount=0;
  let cheer=false;
  function render(focus=false) {
    const available=preparedItems(items,progress);
    item=requested || available[0];
    if (!item) {
      panel.innerHTML='<section class="panel word-flash"><h2 tabindex="-1">本轮已完成</h2><p class="muted">完成 ' + steps +
        ' 张词卡。到复习时间后，可在这里继续。</p><div class="action-row"><a class="button quiet" href="#word-study?section=' +
        id + '&list=1">浏览本组词表</a></div>' + (storageOk?'':'<p class="warning">浏览器无法保存本次学习进度。</p>') + '</section>';
      if(focus) panel.querySelector('h2').focus();
      return;
    }
    const stats=counts(items,progress);
    panel.innerHTML='<section class="panel word-flash">' + (cheer?'<div class="word-cheer" role="status"><span>✦</span><strong>真棒！</strong><small>继续保持这个节奏</small></div>':'') + '<div class="section-heading"><span class="tag">' +
      (requested?'指定词卡':progress[item.id]?'复习':'新词') + '</span><span class="muted">可学 ' + number.format(available.length) +
      ' 张 · 已学习 ' + number.format(items.filter(word=>progress[word.id]).length) + ' · 已掌握 ' + number.format(stats.mastered) + ' / ' + number.format(items.length) + '</span></div><h2 lang="en" tabindex="-1">' + safe(item.term) +
      '</h2>' + (revealed?'<div class="word-answer">' + detail(item) + '</div>' : '<p class="muted">先想一想词义和用法。</p>') +
      '<div class="action-row">' + (revealed?'<button class="button quiet" type="button" data-word-action="again">再练一次</button>' +
      '<button class="button primary" type="button" data-word-action="known">我记得</button>' :
      '<button class="button primary" type="button" data-word-action="reveal">翻开词卡</button>') + '</div>' +
      (storageOk?'':'<p class="warning">浏览器无法保存本次学习进度。</p>') + '</section>';
    if(focus) (revealed?panel.querySelector('[data-word-action="known"]'):panel.querySelector('h2')).focus();
  }
  panel.addEventListener('click',event=>{
    const action=event.target.closest('[data-word-action]')?.dataset.wordAction;
    if (!item || !action) return;
    if (action==='reveal') { revealed=true; render(true); return; }
    if (!revealed) return;
    const remember=action==='known';
    if (!remember) {
      againCount++;
      if (againCount >= 2) {
        location.hash='#profile?word='+encodeURIComponent(item.term);
        return;
      }
    }
    const latest=load();
    progress={...progress,...latest,[item.id]:scheduleWord(latest[item.id] ?? progress[item.id],remember)};
    storageOk=save(progress) && storageOk;
    revealed=false;
    requested=undefined;
    againCount=0;
    cheer=remember;
    steps++;
    host.querySelector('#word-announcement').textContent=remember?'已安排下一次复习。':'已加入近期复习。';
    render(true);
    if (cheer) setTimeout(()=>{ cheer=false; }, 900);
  });
  render();
}

function bindWordList(workspace,id,items) {
  workspace.innerHTML='<form class="word-search" role="search"><label for="word-query">搜索词表</label>' +
    '<div><input type="search" id="word-query" maxlength="60" placeholder="输入英文或中文释义" autocomplete="off">' +
    '<button class="button quiet" type="reset">清除</button></div></form><p id="word-results" role="status" class="muted"></p>' +
    '<div class="items" id="word-rows"></div><nav class="bank-pager" aria-label="词表分页">' +
    '<button type="button" class="button quiet" data-page="-1">上一页</button><span id="word-page"></span>' +
    '<button type="button" class="button quiet" data-page="1">下一页</button></nav>';
  const input=workspace.querySelector('#word-query');
  const rows=workspace.querySelector('#word-rows');
  let found=items;
  let page=0;

  function render() {
    const pages=Math.ceil(found.length/pageSize);
    const result=found.slice(page*pageSize,(page+1)*pageSize);
    workspace.querySelector('#word-results').textContent=input.value.trim() ?
      '找到 ' + number.format(found.length) + ' 个词条' : '全部 ' + number.format(found.length) + ' 词';
    rows.innerHTML=result.map(word=>'<details class="panel word-list"><summary lang="en">' + safe(word.term) +
      '</summary><div>' + detail(word) + '<a class="text-link word-practice-link" href="#word-study?' +
      new URLSearchParams({section:id,card:word.id}) + '">学习此词</a></div></details>').join('') ||
      '<p class="panel muted">没有匹配的词条，试试其他关键词。</p>';
    workspace.querySelector('.bank-pager').hidden=pages<2;
    workspace.querySelector('#word-page').textContent='第 ' + (page+1) + ' / ' + pages + ' 页';
    workspace.querySelector('[data-page="-1"]').disabled=page===0;
    workspace.querySelector('[data-page="1"]').disabled=page>=pages-1;
  }

  function search() {
    page=0;
    found=searchWords(items,input.value);
    render();
  }

  input.addEventListener('input',search);
  workspace.querySelector('form').addEventListener('submit',event=>{event.preventDefault(); search();});
  workspace.querySelector('form').addEventListener('reset',event=>{
    event.preventDefault();
    input.value='';
    search();
    input.focus();
  });
  workspace.querySelector('.bank-pager').addEventListener('click',event=>{
    const direction=event.target.closest('[data-page]')?.dataset.page;
    if (!direction) return;
    page+=Number(direction);
    render();
    rows.querySelector('summary')?.focus();
  });
  render();
}

export function bindWordStudy(host,query) {
  const id=chosenDeck(query);
  const workspace=host.querySelector('#word-workspace');
  const status=host.querySelector('#word-loading');
  const controller=new AbortController();
  async function start() {
    status.textContent='正在加载词库…';
    try {
      const items=await fetchDeck(id,controller.signal);
      if (controller.signal.aborted) return;
      status.hidden=true;
      workspace.hidden=false;
      if (workspace.hasAttribute('data-word-list')) bindWordList(workspace,id,items);
      else bindFlashcards(host,id,items,query.get('card'));
    } catch {
      if (controller.signal.aborted) return;
      status.textContent='词库暂时未加载成功。';
      const tryAgain=document.createElement('button');
      tryAgain.type='button';
      tryAgain.className='button quiet';
      tryAgain.textContent='重试';
      tryAgain.addEventListener('click',start,{once:true});
      status.append(' ',tryAgain);
    }
  }
  start();
  return ()=>controller.abort();
}
