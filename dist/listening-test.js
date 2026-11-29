import { parseAudioZip, openAudioTrack } from './official-audio.js';
import { practiceSets, officialSetCount, loadListeningTest, scoreListening, audioKey, itemId, identifyTrack, reviewGuides } from './ets-tests.js';

const prefix = 'toefl-focus.ets-listen.v1.';
const duration = 29 * 60;
const e = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const archives = new Map();
const documents = new Map();

function readState(id) {
  try { return JSON.parse(localStorage.getItem(prefix + id) || '{}') || {}; } catch { return {}; }
}

function writeState(id, value) {
  try { localStorage.setItem(prefix + id, JSON.stringify(value)); } catch {}
}

const testUrl = set => '#listen-test?set=' + set.id;
export function getPracticeSet(id) { return practiceSets.find(set => set.id === id); }
function officialLinks(set) {
  return '<a class="text-link" href="' + set.document + '" target="_blank" rel="noopener noreferrer">ETS 原卷 PDF</a>' +
    '<a class="text-link" href="' + set.audio + '" target="_blank" rel="noopener noreferrer">ETS 原声音频包</a>';
}

export function listeningLobby() {
  return '<div class="archive-toolbar"><a class="text-link" href="#mock">返回模考</a><a class="text-link" href="#bank?section=listening">音轨自练</a></div>' +
    '<div class="page-heading v4-heading"><h1>听力模考</h1><p>在一页内听原声、看官方题目并作答。交卷后按 ETS 答案表判分。</p></div>' +
    '<div class="resource-grid">' + practiceSets.map(set => {
      const last = readState(set.id);
      const progress = last.completed && Number.isInteger(last.correct) ? '上次 ' + last.correct + ' / ' + officialSetCount :
        last.deadline ? '有未交卷的作答' : officialSetCount + ' 道题 · 29 分钟练习计时';
      return '<article class="panel resource-card listen-set"><h2>' + set.name + '</h2><p class="muted">' + progress + '</p>' +
        '<div class="action-row"><a class="button primary" href="' + testUrl(set) + '">' +
        (last.completed ? '查看报告' : last.deadline ? '继续答题' : '进入听力练习') + '</a></div><div class="study-actions">' +
        officialLinks(set) + '</div></article>';
    }).join('') + '</div>';
}

export function listeningTestPage(set) {
  return '<div class="archive-toolbar"><a class="text-link" href="#listen-test">返回听力模考</a><div class="study-actions">' + officialLinks(set) + '</div></div>' +
    '<div class="page-heading v4-heading"><h1>' + set.name + ' · 听力</h1><p>两模块共 ' + officialSetCount + ' 题。分数按本套正确题数计算。</p></div>' +
    '<div id="listen-report" hidden></div><div class="listen-layout">' +
    '<section class="panel question-panel listen-main"><div id="listen-not-ready"><h2>准备题目</h2>' +
    '<p id="listen-pdf-status" class="muted" role="status">正在从 ETS 读取题目…</p>' +
    '<div class="action-row"><button id="listen-start" type="button" class="button primary" disabled>开始 29 分钟计时</button>' +
    '<button id="listen-pdf-retry" type="button" class="button quiet" hidden>重试加载题目</button></div>' +
    '<details class="transcript"><summary>从本机读取 ETS 原卷</summary><div class="action-row"><label for="listen-pdf">选择同一套 PDF</label>' +
    '<input id="listen-pdf" type="file" accept=".pdf,application/pdf"></div></details></div>' +
    '<div id="listen-interactive" hidden><div class="section-heading"><h2 id="listen-step"></h2><span class="tag" id="listen-kind"></span></div>' +
    '<p id="listen-audio-status" class="muted" role="status"></p><audio id="listen-audio" class="audio" controls preload="metadata" aria-label="本题 ETS 原声" hidden></audio>' +
    '<details class="transcript" id="listen-audio-help"><summary>加载或更换官方音频包</summary><div class="action-row"><button id="listen-audio-retry" class="button quiet" type="button">从 ETS 重试</button>' +
    '<label for="listen-zip">打开本机 ZIP</label><input id="listen-zip" type="file" accept=".zip,application/zip"></div></details>' +
    '<div id="listen-body"></div><div class="action-row" id="listen-navigation"><button class="button quiet" id="listen-prev" type="button">上一题</button>' +
    '<button class="button primary" id="listen-next" type="button">下一题</button></div></div></section>' +
    '<aside class="panel question-panel listen-sidebar"><div class="section-heading"><h2>答题卡</h2><strong class="tag" id="listen-timer">29:00</strong></div>' +
    '<p class="muted" id="listen-progress">完成作答后交卷。</p><div id="listen-jumps"></div><div class="action-row">' +
    '<button class="button primary" id="listen-submit" type="button" disabled>交卷评分</button>' +
    '<button class="button quiet" id="listen-reset" type="button" hidden>重新开始</button></div></aside></div>';
}

const clock = seconds => [Math.floor(seconds/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':');

export function bindListeningTest(host, set) {
  const $ = selector => host.querySelector(selector);
  const saved = readState(set.id);
  let state = {answers:saved.answers && typeof saved.answers === 'object' ? saved.answers : {},
    current:Number.isInteger(saved.current) ? Math.max(0,Math.min(saved.current,officialSetCount-1)) : 0,
    completed:saved.completed === true, deadline:Number.isFinite(saved.deadline) ? saved.deadline : 0, correct:saved.correct, updatedAt:saved.updatedAt,
    elapsed:Number.isFinite(saved.elapsed) ? saved.elapsed : 0, expired:saved.expired === true};
  let questions = [];
  let trackMap = new Map();
  let archive;
  let currentTrack = '';
  let audioUrl;
  let audioRevision = 0;
  let interval;
  let disposed = false;
  let pdfRequest;
  let archiveRequest;
  const audio = $('#listen-audio');
  const audioStatus = $('#listen-audio-status');
  const start = $('#listen-start');
  const submit = $('#listen-submit');
  const report = $('#listen-report');
  const pdfStatus = $('#listen-pdf-status');

  function persist() { writeState(set.id,state); }

  function tick() {
    if (state.completed) return;
    const left = state.deadline ? Math.max(0,Math.ceil((state.deadline-Date.now())/1000)) : duration;
    $('#listen-timer').textContent = clock(left);
    if (state.deadline && left === 0 && questions.length) finish(true);
  }

  function finish(expired) {
    if (state.completed || !questions.length) return;
    state.completed = true;
    state.expired = expired;
    state.elapsed = Math.min(duration,Math.max(0,duration - Math.ceil((state.deadline-Date.now())/1000)));
    state.updatedAt = Date.now();
    state.correct = scoreListening(questions,state.answers).correct;
    clearInterval(interval);
    audio.pause();
    persist();
    renderTest();
  }

  function jump(index, focus = false) {
    if (index < 0 || index >= questions.length) return;
    state.current = index;
    persist();
    renderTest();
    if (focus) $('#listen-step').scrollIntoView({block:'nearest'});
  }

  function renderReport() {
    report.hidden = !state.completed;
    if (!state.completed) { report.replaceChildren(); return; }
    const details = scoreListening(questions,state.answers);
    const items = Object.entries(details.totals);
    const mostMissed = [...items].sort((a,b)=>(b[1].total-b[1].correct)-(a[1].total-a[1].correct))[0];
    const missed = details.report.flatMap(({question,right},index) => right ? [] : [[question,index]]);
    report.innerHTML = '<section class="panel listen-result"><div class="section-heading"><h2>听力得分与复盘</h2>' +
      '<strong class="score-value">' + details.correct + ' / ' + details.total + '</strong></div><p>' + details.percent + '% 正确 · ' +
      details.unanswered + ' 道未答 · 用时 ' + clock(state.elapsed || 0) + (state.expired ? ' · 到时交卷' : '') +
      '</p><p class="muted">练习原始得分。正式托福听力成绩使用 1–6 分制。</p><div class="listen-breakdown">' +
      items.map(([name,row]) => '<div><span>' + name + '</span><strong>' + row.correct + ' / ' + row.total + '</strong></div>').join('') +
      '</div>' + (missed.length ? '<p class="listen-review-tip"><strong>优先复盘 ' + mostMissed[0] + '</strong>。' +
      reviewGuides[mostMissed[0]] + '</p><div class="listen-missed">' +
      missed.map(([question,index]) => '<button class="button quiet" type="button" data-review="' + index + '">模块 ' +
        question.module + ' · 第 ' + question.number + ' 题</button>').join('') + '</div>' :
      '<p class="listen-review-tip">本套习题全部答对。可换另一套继续练习。</p>') + '</section>';
  }

  function renderJumps() {
    const progress = Object.keys(state.answers).filter(key=>/^[A-D]$/.test(state.answers[key])).length;
    $('#listen-progress').textContent = '已答 ' + progress + ' / ' + questions.length + ' 题';
    $('#listen-jumps').innerHTML = [1,2].map(module => '<div class="listen-jump-group"><h3>模块 ' + module +
      '</h3><div class="listen-jump-grid">' + questions.flatMap((question,index) => {
        if (question.module !== module) return [];
        const picked = state.answers[itemId(question)];
        const label = '模块 ' + module + ' 第 ' + question.number + ' 题';
        const stateClass = state.completed ? (picked === question.answer ? ' right' : ' wrong') : picked ? ' filled' : '';
        return ['<button type="button" class="listen-index' + stateClass + '" data-index="' + index + '" aria-label="' +
          label + '"' + (index === state.current ? ' aria-current="step"' : '') + '>' + question.number + '</button>'];
      }).join('') + '</div></div>').join('');
  }

  function clearAudio() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audio.hidden = true;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = undefined;
  }

  async function showAudio(question) {
    if (!archive) return;
    const key = audioKey(question);
    if (currentTrack === key) return;
    currentTrack = key;
    const revision = ++audioRevision;
    clearAudio();
    const track = trackMap.get(key);
    if (!track) { audioStatus.textContent = '缺少对应音轨，请更换本套的 ETS 音频包。'; return; }
    audioStatus.textContent = '正在读取 ETS 原声…';
    try {
      const blob = await openAudioTrack(archive,track);
      if (disposed || revision !== audioRevision) return;
      audioUrl = URL.createObjectURL(blob);
      audio.src = audioUrl;
      audio.hidden = false;
      audioStatus.textContent = question.first === question.last ? '本题原声' : '第 ' + question.first + '–' + question.last + ' 题共用原声';
    } catch (error) {
      if (!disposed && revision === audioRevision) audioStatus.textContent = error.message;
    }
  }

  function renderTest() {
    const active = state.deadline || state.completed;
    $('#listen-not-ready').hidden = Boolean(active);
    $('#listen-interactive').hidden = !active;
    if (!active || !questions.length) return;
    const q = questions[state.current];
    const picked = state.answers[itemId(q)];
    const short = q.kind === '选择回应';
    $('#listen-step').textContent = '模块 ' + q.module + ' · 第 ' + q.number + ' 题';
    $('#listen-kind').textContent = q.kind;
    const lead = short ? '<p class="listen-prompt">听录音，选择最合适的回应。</p>' : '<p class="listen-prompt" lang="en">' + e(q.prompt) + '</p>';
    const choices = q.options.map(({letter,text}) => '<label class="choice' +
      (state.completed ? (letter === q.answer ? ' correct' : letter === picked ? ' incorrect' : '') : '') +
      '"><input type="radio" name="listen-choice" value="' + letter + '"' + (picked === letter ? ' checked' : '') +
      (state.completed ? ' disabled' : '') + '><span class="letter">' + letter + '</span><span lang="en">' + e(text) + '</span></label>');
    const answer = q.options.find(entry=>entry.letter===q.answer);
    const recap = state.completed ? '<div class="feedback' + (picked === q.answer ? '' : ' incorrect') + '"><h3>' +
      (picked === q.answer ? '回答正确' : picked ? '回答有误' : '未作答') + '</h3><p>ETS 正确选项 <strong lang="en">' +
      answer.letter + '. ' + e(answer.text) + '</strong></p><p>' + reviewGuides[q.kind] +
      '</p><details class="transcript"><summary>查看 ETS 录音文字</summary><p class="material" lang="en">' +
      e(short ? q.prompt : q.transcript) + '</p></details></div>' : '';
    $('#listen-body').innerHTML = lead + '<fieldset class="choice-list" aria-label="本题选项">' + choices.join('') + '</fieldset>' + recap;
    $('#listen-prev').disabled = state.current === 0;
    $('#listen-next').disabled = state.current >= questions.length-1;
    submit.hidden = state.completed;
    submit.disabled = state.completed;
    $('#listen-reset').hidden = !state.completed;
    if (state.completed) $('#listen-timer').textContent = '已交卷';
    renderReport();
    renderJumps();
    showAudio(q);
  }

  async function loadPdf(input) {
    pdfRequest?.abort();
    const request = new AbortController();
    pdfRequest = request;
    start.disabled = true;
    $('#listen-pdf-retry').hidden = true;
    pdfStatus.textContent = '正在从 ETS 试卷读取题目和选项…';
    try {
      const data = !input && documents.has(set.id) ? documents.get(set.id) : await loadListeningTest(set,input,request.signal);
      if (disposed || request.signal.aborted) return;
      if (!input) documents.set(set.id,data);
      questions = data;
      start.disabled = false;
      pdfStatus.textContent = officialSetCount + ' 道官方听力题已就绪。题目和答案表读取自 ETS 原卷。';
      if (state.deadline || state.completed) renderTest();
      tick();
    } catch (error) {
      if (!disposed && !request.signal.aborted) {
        pdfStatus.textContent = (error.message || '无法读取试卷。') + ' 可以重试，或下载同一套原卷后从此处打开。';
        $('#listen-pdf-retry').hidden = false;
      }
    }
  }

  async function loadAudio(file) {
    archiveRequest?.abort();
    const request = new AbortController();
    archiveRequest = request;
    audioStatus.textContent = '正在加载 ETS 音频包…';
    try {
      let loaded = !file && archives.get(set.id);
      if (!loaded) {
        let bytes;
        if (file) {
          if (file.size > 90*1024*1024) throw new Error('音频包超过 90 MB。');
          bytes = await file.arrayBuffer();
        } else {
          const response = await fetch(set.audio,{signal:request.signal,credentials:'omit'});
          if (!response.ok) throw new Error('ETS 目前无法提供音频包。');
          bytes = await response.arrayBuffer();
        }
        if (bytes.byteLength > 90*1024*1024) throw new Error('音频包超过 90 MB。');
        loaded = parseAudioZip(bytes);
      }
      if (request.signal.aborted || disposed) return;
      archive = loaded;
      if (!file) archives.set(set.id,loaded);
      trackMap = new Map(loaded.tracks.map(track=>[identifyTrack(track),track]).filter(([key])=>key));
      currentTrack = '';
      if (questions[state.current] && (state.deadline || state.completed)) showAudio(questions[state.current]);
      else audioStatus.textContent = 'ETS 音轨已加载。';
    } catch (error) {
      if (!request.signal.aborted && !disposed) audioStatus.textContent = error.message + ' 可打开本机 ZIP。';
    }
  }

  audio.addEventListener('error',()=>{ if (audioUrl) audioStatus.textContent='当前浏览器无法播放此音轨。可以在 ETS 官网播放。'; });
  start.addEventListener('click',()=>{
    if (!questions.length) return;
    state.deadline = Date.now() + duration*1000;
    persist();
    renderTest();
    tick();
  });
  $('#listen-next').addEventListener('click',()=>jump(state.current+1,true));
  $('#listen-prev').addEventListener('click',()=>jump(state.current-1,true));
  $('#listen-body').addEventListener('change',event=>{
    if (state.completed || event.target.name !== 'listen-choice') return;
    state.answers[itemId(questions[state.current])] = event.target.value;
    persist();
    renderJumps();
  });
  $('#listen-jumps').addEventListener('click',event=>{
    const button=event.target.closest('[data-index]');
    if (button) jump(Number(button.dataset.index),true);
  });
  report.addEventListener('click',event=>{
    const button=event.target.closest('[data-review]');
    if (button) jump(Number(button.dataset.review),true);
  });
  submit.addEventListener('click',()=>finish(false));
  $('#listen-reset').addEventListener('click',()=>{
    state={answers:{},current:0,deadline:0,completed:false,elapsed:0};
    persist();
    currentTrack='';
    audioRevision++;
    clearAudio();
    report.hidden=true;
    $('#listen-jumps').replaceChildren();
    $('#listen-progress').textContent='完成作答后交卷。';
    submit.hidden=false;
    submit.disabled=true;
    $('#listen-reset').hidden=true;
    clearInterval(interval);
    interval=setInterval(tick,1000);
    renderTest();
    tick();
  });
  $('#listen-pdf-retry').addEventListener('click',()=>loadPdf());
  $('#listen-pdf').addEventListener('change',event=>{ if(event.target.files[0]) loadPdf(event.target.files[0]); });
  $('#listen-audio-retry').addEventListener('click',()=>loadAudio());
  $('#listen-zip').addEventListener('change',event=>{ if(event.target.files[0]) loadAudio(event.target.files[0]); });
  loadPdf();
  loadAudio();
  interval=setInterval(tick,1000);

  return ()=>{
    disposed=true;
    clearInterval(interval);
    pdfRequest?.abort();
    archiveRequest?.abort();
    audioRevision++;
    clearAudio();
  };
}
