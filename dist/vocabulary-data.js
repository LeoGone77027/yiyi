import { vocabulary } from './vocabulary.js';

export const deckSizes = Object.freeze({listening:4055,speaking:2250,reading:5318,writing:925});
export const topicGroups = {
  listening:[['学术与课程','Academic Life'],['考古与人类学','Archaeology'],['建筑','Architecture'],['艺术','Arts'],['天文与太空','Astronomy'],['生物与生理','Biology'],['植物学','Botany'],['校园服务','Campus Services'],['环境与地球科学','Environment'],['历史与社会科学','History'],['自然与生态','Nature'],['心理与认知','Psychology']],
  speaking:[['校园生活','Campus Life'],['学习与课程','Study Skills'],['工作与职业','Work'],['科技与媒体','Technology'],['健康与运动','Health'],['社区与公共服务','Community'],['艺术与文化','Arts'],['环境与出行','Environment']],
  reading:[['生物与生态','Biology'],['地球与环境','Earth Science'],['历史与考古','History'],['人类学与社会','Anthropology'],['艺术与建筑','Arts'],['天文学与物理','Astronomy'],['地理与气候','Geography'],['教育与心理','Education'],['经济与技术','Economics']],
  writing:[['校园生活','Campus Life'],['教育与学习','Education'],['社会与社区','Society'],['科技与媒体','Technology'],['环境与健康','Environment'],['工作与规划','Work']],
};
const prepared = new Map();

export const normalizedTerm = term => term.normalize('NFKC').toLowerCase().trim().replace(/[‐‑–]/g,'-').replace(/\s+/g,' ');

export async function fetchDeck(section, signal) {
  if (!Object.hasOwn(deckSizes,section)) throw new Error('找不到这个词表。');
  if (prepared.has(section)) return prepared.get(section);
  const result = await fetch(new URL('./vocab-data/' + section + '.json',import.meta.url),{signal});
  if (!result.ok) throw new Error('词表暂时无法加载。');
  const rows = await result.json();
  const curated = vocabulary[section];
  if (!Array.isArray(rows) || rows.length + curated.length !== deckSizes[section]) throw new Error('词表数据不完整。');
  const additions = rows.map(([term,phonetic,meaning,definition,example,exampleSense]) => ({
    id:section + '-v5-' + normalizedTerm(term), term, phonetic, meaning, definition, example, exampleSense,
  }));
  const deck = [...curated,...additions];
  prepared.set(section,deck);
  return deck;
}

export function searchWords(items, value) {
  const query = normalizedTerm(value);
  if (!query) return items;
  const matching = [];
  for (const word of items) {
    const term = normalizedTerm(word.term);
    const index = term.indexOf(query);
    if (index >= 0) matching.push({word,rank:term === query ? 0 : index === 0 ? 1 : 2});
    else if (normalizedTerm(word.meaning).includes(query)) matching.push({word,rank:3});
  }
  return matching.sort((a,b)=>a.rank-b.rank).map(entry=>entry.word);
}

const curatedTopic = word => {
  const id = word.id;
  if (/^listening-(?:course|lecture|student|academic)/.test(id)) return 'Academic Life';
  if (id.includes('archae') || id.includes('artifact') || id.includes('pottery')) return 'Archaeology';
  if (id.includes('architect') || id.includes('building')) return 'Architecture';
  if (id.includes('art') || id.includes('painting') || id.includes('music')) return 'Arts';
  if (id.includes('evidence') || id.includes('process') || id.includes('period') || id.includes('population') || id.includes('environment') || id.includes('species')) return 'Environment';
  if (id.includes('astron') || id.includes('planet') || id.includes('space')) return 'Astronomy';
  if (id.includes('biology') || id.includes('animal') || id.includes('plant') || id.includes('ecolog')) return 'Biology';
  if (id.includes('botan') || id.includes('tree') || id.includes('seed')) return 'Botany';
  if (id.includes('campus') || id.includes('library') || id.includes('shuttle')) return 'Campus Services';
  if (id.includes('environment') || id.includes('climate') || id.includes('soil') || id.includes('water')) return 'Environment';
  if (id.includes('history') || id.includes('histor')) return 'History';
  if (id.includes('health') || id.includes('medical') || id.includes('exercise')) return 'Health';
  if (id.includes('technology') || id.includes('computer') || id.includes('digital')) return 'Technology';
  if (id.includes('psycholog') || id.includes('learn') || id.includes('education')) return 'Education';
  return '';
};

const topicOf = (word, section, topics) => {
  const curated = curatedTopic(word);
  if (topics.some(([, key]) => key === curated)) return curated;
  const text = (word.term + ' ' + word.meaning + ' ' + word.definition).toLowerCase();
  const patterns = {
    'Academic Life': /course|lecture|academic|syllabus|class|professor|student|curriculum/,
    Archaeology: /archae|fossil|artifact|ancient|pottery|excavat|prehistor/,
    Architecture: /architect|building|structure|column|temple|construction|urban/,
    Arts: /art|paint|music|sculpt|theater|design|culture|literature/,
    Astronomy: /astron|planet|star|orbit|galaxy|cosmic|space/,
    Biology: /biolog|animal|species|organism|cell|evolution|ecolog|physiol/,
    Botany: /botan|plant|tree|seed|flower|forest|vegetation/,
    'Campus Services': /campus|library|shuttle|dorm|cafeteria|facility|enroll/,
    Environment: /environment|climate|soil|water|river|coast|erosion|weather/,
    History: /histor|empire|colon|trade|settlement|civilization|century/,
    'Campus Life': /campus|roommate|club|dorm|student|university|volunteer/,
    'Study Skills': /study|learn|course|feedback|assignment|practice|research/,
    Work: /work|career|job|employ|profession|schedule|interview/,
    Technology: /technolog|digital|computer|internet|media|device|software/,
    Health: /health|exercise|medical|stress|sleep|nutrition|fitness/,
    Community: /community|public|neighbor|volunteer|service|local|society/,
    Environment: /environment|climate|transport|travel|pollution|energy/,
    Biology: /biolog|species|animal|plant|ecosystem|organism/,
    'Earth Science': /earth|geolog|rock|soil|volcano|glacier|ocean|climate/,
    Anthropology: /anthropolog|culture|society|human|ritual|language/,
    Geography: /geograph|region|landscape|continent|latitude|climate/,
    Education: /education|learn|student|school|psycholog|memory/,
    Economics: /econom|market|trade|industry|technology|resource/,
    Nature: /bird|fish|forest|plant|animal|wildlife|habitat|river|ocean|ecosystem/,
    Psychology: /psycholog|cognition|memory|behavior|perception|emotion/,
    Society: /society|community|policy|public|population|culture/,
  };
  for (const [, key] of topics) if (patterns[key]?.test(text)) return key;
  return topics[0][1];
};

export function groupDeck(items, section) {
  const topics = topicGroups[section];
  if (!topics) throw new Error('找不到主题词表。');
  const groups = new Map(topics.map(([name, key]) => [key, {key,name,items:[]}]));
  for (const word of items) groups.get(topicOf(word, section, topics)).items.push(word);
  return [...groups.values()].filter(group => group.items.length);
}
