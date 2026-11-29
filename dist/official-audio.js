import { officialResources } from './resources.js';

const packs = [
  { id: 'test-1', name: '官方练习卷 1', resource: officialResources[0], approximateSize: '23 MB' },
  { id: 'test-2', name: '官方练习卷 2', resource: officialResources[1], approximateSize: '7 MB' },
  { id: 'lesson', name: '官方听力教案', resource: officialResources[2], approximateSize: '' },
];
const audioTypes = { ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4' };
const memory = new Map();
const limit = 90 * 1024 * 1024;
const maximumTrack = 24 * 1024 * 1024;

const categories = [
  { name: '选择回应', match: /question response/i, order: 0 },
  { name: '听对话', match: /conversations?/i, order: 1 },
  { name: '听公告', match: /announcements?/i, order: 2 },
  { name: '听讲座', match: /academic talks?/i, order: 3 },
];

export function parseAudioZip(bytes) {
  const view = new DataView(bytes);
  const u16 = offset => view.getUint16(offset, true);
  const u32 = offset => view.getUint32(offset, true);
  let tail = -1;
  for (let i = view.byteLength - 22; i >= Math.max(0, view.byteLength - 65557); i--) {
    if (u32(i) === 0x06054b50 && i + 22 + u16(i + 20) === view.byteLength) {
      tail = i;
      break;
    }
  }
  if (tail < 0 || u16(tail + 4) || u16(tail + 6)) throw new Error('无法读取这个 ZIP 音频包。');
  const count = u16(tail + 10);
  const start = u32(tail + 16);
  const end = start + u32(tail + 12);
  if (!count || count > 1500 || end > tail) throw new Error('ZIP 文件结构无效或音轨过多。');

  const decode = new TextDecoder();
  const tracks = [];
  let offset = start;
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || u32(offset) !== 0x02014b50) throw new Error('ZIP 音轨索引已损坏。');
    const nameLength = u16(offset + 28);
    const next = offset + 46 + nameLength + u16(offset + 30) + u16(offset + 32);
    if (next > end) throw new Error('ZIP 音轨索引不完整。');
    const name = decode.decode(new Uint8Array(bytes, offset + 46, nameLength));
    const extension = name.split('.').at(-1).toLowerCase();
    if (!name.startsWith('__MACOSX/') && !/(^|\/)\._/.test(name) && Object.hasOwn(audioTypes, extension)) {
      const size = u32(offset + 24);
      const compressedSize = u32(offset + 20);
      const method = u16(offset + 10);
      const local = u32(offset + 42);
      if (!(u16(offset + 8) & 1) && (method === 0 || method === 8) && size > 0 &&
          size <= maximumTrack && local + 30 <= start && u32(local) === 0x04034b50) {
        const position = local + 30 + u16(local + 26) + u16(local + 28);
        if (position + compressedSize > start) throw new Error('ZIP 音轨数据不完整。');
        tracks.push({ name, size, compressedSize, position, method, mime: audioTypes[extension] });
      }
    }
    offset = next;
  }
  return { bytes, tracks };
}

async function audioBlob(parts, fallback) {
  const blob = new Blob(parts);
  const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const text = new TextDecoder().decode(bytes);
  const detected = text.startsWith('OggS') ? 'audio/ogg' :
    text.startsWith('RIFF') && text.slice(8, 12) === 'WAVE' ? 'audio/wav' :
    text.startsWith('ID3') || (bytes[0] === 255 && (bytes[1] & 224) === 224) ? 'audio/mpeg' :
    text.slice(4, 8) === 'ftyp' ? 'audio/mp4' : fallback;
  return blob.slice(0, blob.size, detected);
}

export async function openAudioTrack(archive, track) {
  const chunk = new Uint8Array(archive.bytes, track.position, track.compressedSize);
  if (track.method === 0) {
    if (chunk.byteLength !== track.size) throw new Error('音轨长度与索引不符。');
    return audioBlob([chunk], track.mime);
  }
  if (typeof DecompressionStream !== 'function') throw new Error('当前浏览器无法解包，请用最新版浏览器或使用 ETS 在线版。');
  const reader = new Blob([chunk]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const parts = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > track.size) throw new Error('解包结果超出音轨大小。');
      parts.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  if (length !== track.size) throw new Error('音轨解包不完整。');
  return audioBlob(parts, track.mime);
}

function describeTrack(track) {
  const basename = track.name.split('/').at(-1).replace(/\.[^.]+$/, '');
  const module = Number(basename.match(/^Listening(\d+)/i)?.[1] || 0);
  const category = categories.find(type => type.match.test(track.name));
  const question = basename.match(/(Directions|Questions?)\s*(\d+)(-\d+)?/i);
  const first = Number(question?.[2] || 0);
  const isDirections = /^Directions/i.test(question?.[1] || '');
  const label = module && category && first
    ? '模块 ' + module + ' · ' + category.name + ' · 第 ' + first + (question[3] || '') + ' 题' + (isDirections ? '说明' : '')
    : basename.replaceAll('_', ' ');
  return { ...track, label, category: category?.name || '', module, order: category?.order ?? 9,
    first, isDirections, isSpeaking: /(^|\/)Speaking\b/i.test(track.name) || /^Speaking/i.test(basename) };
}

const byTrackOrder = (a, b) => a.module - b.module || a.order - b.order || a.first - b.first ||
  Number(b.isDirections) - Number(a.isDirections) || a.label.localeCompare(b.label, 'en', {numeric: true});

export function officialAudioPanel(speaking = false) {
  return '<div class="page-heading"><h1>' + (speaking ? 'ETS 口语原声' : '听力专项') + '</h1><p>' +
    (speaking ? '搭配 ETS 原版练习卷，练习听后复述和访谈。' : '在这里播放 ETS 原版录音，配合对应的官方试卷作答。') + '</p></div>' +
    '<section class="panel format-panel"><h2>选择 ETS 音频包</h2><p>音频从 ETS 官网加载到当前浏览器。点击打开试卷，在另一页对照题目。</p>' +
    '<div class="official-options">' + packs.filter(pack => !speaking || pack.id !== 'lesson').map(pack =>
      '<article class="official-pack"><h3>' + pack.name + '</h3><p class="muted">' + (pack.id === 'lesson' ? '按段练习' : '2026 版 · ' + pack.approximateSize) + '</p>' +
      '<div class="action-row"><button class="button primary" type="button" data-pack="' + pack.id + '">加载' + pack.name + '原声</button>' +
      '<a class="text-link" href="' + pack.resource.links[pack.id === 'lesson' ? 0 : 1][1] + '" target="_blank" rel="noopener">打开' +
      (pack.id === 'lesson' ? '教案' : '试卷') + ' PDF</a></div></article>').join('') + '</div>' +
    '<details class="transcript"><summary>从本机打开 ETS ZIP</summary><p class="muted">也可以下载官方 ZIP 后从本机打开，文件留在浏览器中。</p>' +
    '<div class="action-row">' + packs.filter(pack => !speaking || pack.id !== 'lesson').map(pack =>
      '<a class="text-link" href="' + pack.resource.links[pack.id === 'lesson' ? 1 : 2][1] +
      '" target="_blank" rel="noopener">' + pack.name + ' ZIP</a>').join('') + '</div>' +
    '<div class="action-row"><label for="official-zip">选择音频包</label><input type="file" id="official-zip" accept=".zip,application/zip"></div></details>' +
    '<p id="official-status" class="muted official-status" role="status">选择一个音频包，加载可播放的音轨。</p></section>' +
    '<section class="panel format-panel resource-section" id="official-player" hidden><h2>播放原始音轨</h2>' +
    '<div class="filter-bar official-filters"><label for="official-track-type">题型</label><select id="official-track-type"></select>' +
    '<label for="official-track">音轨</label><select id="official-track"></select></div>' +
    '<p id="official-filename" class="muted"></p><audio id="ets-player" class="audio" controls preload="metadata" aria-label="ETS 原声音频" hidden></audio>' +
    '<p id="official-track-status" role="status" class="muted"></p></section>';
}

export function bindOfficialAudio(host, speaking = false) {
  const status = host.querySelector('#official-status');
  const player = host.querySelector('#official-player');
  const audio = host.querySelector('#ets-player');
  const filename = host.querySelector('#official-filename');
  const trackStatus = host.querySelector('#official-track-status');
  const filter = host.querySelector('#official-track-type');
  const trackSelect = host.querySelector('#official-track');
  let controller;
  let archive;
  let tracks = [];
  let url;
  let revision = 0;

  function clearTrack() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audio.hidden = true;
    if (url) URL.revokeObjectURL(url);
    url = undefined;
  }

  async function selectTrack() {
    const stamp = ++revision;
    const entry = tracks[Number(trackSelect.value)];
    clearTrack();
    filename.textContent = entry?.name.split('/').at(-1) || '';
    trackStatus.textContent = entry ? '正在读取音轨…' : '当前题型没有可用音轨。';
    if (!entry) return;
    try {
      const blob = await openAudioTrack(archive, entry);
      if (stamp !== revision) return;
      url = URL.createObjectURL(blob);
      audio.src = url;
      audio.hidden = false;
      trackStatus.textContent = '';
    } catch (error) {
      if (stamp === revision) trackStatus.textContent = error.message;
    }
  }

  function selectType() {
    const options = tracks.flatMap((track, index) => !filter.value || track.category === filter.value
      ? [new Option(track.label, String(index))] : []);
    trackSelect.replaceChildren(...options);
    selectTrack();
  }

  async function loadPack(getArchive, label) {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    revision++;
    clearTrack();
    player.hidden = true;
    status.textContent = '正在加载 ' + label + '…';
    try {
      const loaded = await getArchive(request.signal);
      if (request.signal.aborted) return;
      const choices = loaded.tracks.map(describeTrack).filter(track => track.isSpeaking === speaking).sort(byTrackOrder);
      if (!choices.length) throw new Error('这个压缩包没有当前科目的可用音轨。');
      archive = loaded;
      tracks = choices;
      const filters = categories.filter(entry => choices.some(track => track.category === entry.name));
      filter.replaceChildren(new Option('全部', ''), ...filters.map(entry => new Option(entry.name, entry.name)));
      filter.disabled = filters.length === 0;
      player.hidden = false;
      status.textContent = label + '已加载 · ' + choices.length + ' 段音频（含说明音轨）';
      selectType();
    } catch (error) {
      if (!request.signal.aborted) status.textContent = error.message + ' 可尝试从本机打开 ETS ZIP。';
    }
  }

  for (const button of host.querySelectorAll('[data-pack]')) {
    button.addEventListener('click', () => {
      const pack = packs.find(entry => entry.id === button.dataset.pack);
      if (!pack) return;
      const link = pack.resource.links[pack.id === 'lesson' ? 1 : 2][1];
      loadPack(async signal => {
        if (memory.has(pack.id)) return memory.get(pack.id);
        const response = await fetch(link, {signal, credentials: 'omit'});
        if (!response.ok) throw new Error('ETS 音频包暂时无法下载。');
        if (Number(response.headers.get('Content-Length')) > limit) throw new Error('音频包超过大小限制。');
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength > limit) throw new Error('音频包超过大小限制。');
        const parsed = parseAudioZip(bytes);
        memory.set(pack.id, parsed);
        return parsed;
      }, pack.name);
    });
  }
  host.querySelector('#official-zip').addEventListener('change', event => {
    const file = event.target.files[0];
    if (!file) return;
    loadPack(async () => {
      if (file.size > limit) throw new Error('ZIP 文件超过 90 MB。');
      return parseAudioZip(await file.arrayBuffer());
    }, file.name);
  });
  trackSelect.addEventListener('change', selectTrack);
  filter.addEventListener('change', selectType);
  audio.addEventListener('error', () => {
    if (url) trackStatus.textContent = '当前浏览器无法播放此音频格式，可以改用 ETS 在线版。';
  });
  return () => {
    controller?.abort();
    revision++;
    clearTrack();
  };
}
