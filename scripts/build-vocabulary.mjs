// Builds compact course files from locally downloaded, licensed dictionaries.
// Usage: node scripts/build-vocabulary.mjs ECDICT.csv|ecdict.json.gz WORDNET_DICT SUBTLEX.json
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { gunzipSync } from 'node:zlib';
import { vocabulary } from '../dist/vocabulary.js';
import { deckSizes, normalizedTerm } from '../dist/vocabulary-data.js';

const [csv, wordnet, subtlex] = process.argv.slice(2);
if (!csv || !wordnet || !subtlex) throw new Error('Provide ECDICT CSV, WordNet dictionary directory and SUBTLEX JSON.');

const campus = new Set(`
register registration enrollment enroll tuition refund receipt payment deadline extension schedule reschedule cancel cancellation
appointment syllabus assignment transcript prerequisite attendance absence seminar lecture professor advisor instructor campus dormitory
library laboratory auditorium cafeteria scholarship orientation semester course workshop volunteer facility residence enrollment resident
renew overdue checkout return reservation reserve available availability notice announce announcement introduce recommend transportation
commute shuttle route platform luggage entrance closure temporarily maintenance postpone relocation delay compensate permission policy
deposit confirm confirmation student accommodation participate participation exhibition handout equipment textbook supplies manuscript submit
submission revise revision proposal presentation discussion microphone resources requirement laboratory conference session resource
conservation migration habitat erosion sediment biodiversity precipitation species organism adaptation population ecosystem temperature
experiment hypothesis variable observation sample conclusion pattern trend evidence measurement result exposure diffusion distribution
`.trim().split(/\s+/));

const speakingFocus = new Set(`
prefer perspective reason clarify articulate challenge approach explain compare contrast describe illustrate recall imagine recommend consider
experience notice assume recognize expect appreciate disagree agree extend respond perspective explore benefit drawback practical convenient
helpful efficient effective reliable flexible demanding realistic ambitious confident comfortable communicate collaborate coordinate
prioritize decide resolve accomplish manageable meaningful contribute improve maintain address prevent adjust adapt balance influence
affect limit depend avoid support organize cooperate encourage enable persuade persuade respect advantage alternative strategy
`.trim().split(/\s+/));

const readingFocus = new Set(`
evidence implication transition assumption interpretation observation inference premise phenomenon process mechanism consequence
hypothesis empirical experiment variable evaluate theory analytical derive demonstrate establish contrast comparison characterization
sequence period era chronology transition migration settlement civilization agriculture archaeology anthropology species taxonomy
biology biodiversity erosion sediment fossil habitat ecosystem adaptation climate atmospheric precipitation geological geologic
geology glacier tectonic fossilization equilibrium sedimentary marine photosynthesis productivity terrestrial evolution evolutionary
organism nutrient resource scarcity population expansion decline interaction distribution proportion representation innovation invention
measurement correlation causal causation complex composition structure environment framework convention consensus classification
architecture aesthetic literature narrative literary historian historical interpretation tradition cultural metropolitan
`.trim().split(/\s+/));

const writingFocus = new Set(`
allocate acknowledge accommodate advocate analyze anticipate articulate assess ascertain attain bolster mitigate exacerbate substantiate
facilitate foster enhance demonstrate emphasize illustrate justify reconcile address amend clarify confirm request propose recommend
evaluate synthesize critique interpret compare contrast contend argue assert infer indicate suggest imply establish determine obtain
ensure enable prompt yield implement develop adopt integrate incorporate streamline sustain enhance reduce alleviate offset address
consequence deficiency constraint limitation outcome implication distinction incentive criterion consensus rationale premise factor
mechanism feasibility viability validity reliability accessibility efficiency equity disparity priority accountability initiative
consideration evidence observation assumption hypothesis strategy framework paradox perspective alternative exception tradeoff
coherent cohesive concise precise nuanced constructive appropriate meaningful substantive relevant applicable feasible equitable
robust consistent substantial significant negligible incremental comprehensive impartial pragmatic advantageous sustainable detrimental
consequently therefore nevertheless moreover furthermore accordingly conversely likewise specifically arguably ultimately evidently
potentially considerably relatively primarily notably collectively proportionately inevitably alternatively similarly ostensibly
`.trim().split(/\s+/));

const exclude = new Set(`
fuck fucking fucked fucker motherfucker shit shitty bullshit bitch asshole dickhead bastard cunt whore slut dick pussy faggot
nigger nigga retard retarded cock porn porno fuckin goddamn bullshit wanker badass bitchy anal penetration rapist rape semen
january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday
`.trim().split(/\s+/));
// Month and weekday names are excluded as standalone entries except independent verb senses.
exclude.delete('march'); exclude.delete('may');
const lowInformation = new Set(('a an the it i me my he him his her she hers we us our they their you your is am are to of or and but so '+
  'in on at by as if be have do can may will not ooh ugh ah huh ma pa').split(' '));
const goodTerm = /^[a-z][a-z-]{1,26}[a-z]$|^[a-z]{2}$/;
const offensive = /\b(?:fuck\w*|shit\w*|bitch\w*|nigger\w*|nigga\w*|faggot\w*|cunt\w*|moron\w*|retard\w*|asshole\w*)\b/i;
const technicalMarker = /^(?:[A-Za-z]+[.\s]+)?[［\[(（](计|医|解|化|药|电|古|废)[^\]）)］]*[\]）)］]/;
const lexicalPOS = /\b(?:n|v|vt|vi|a|adj|adv)\./;
const derivative = /^\((?:[^)]{0,65})(?:的过去(?:式|分词)|的现在分词|的复数|的比较级|的最高级|的第三人称单数)\)/;
const scholastic = /(?:tion|sion|ment|ity|ism|sis|logy|ous|ative|ence|ance)$/;

async function* csvRows(file) {
  const source = createReadStream(file,{encoding:'utf8'});
  let value = '';
  let row = [];
  let inQuotes = false;
  let afterQuote = false;
  let previousCR = false;
  for await (const chunk of source) {
    for (const char of chunk) {
      if (inQuotes) {
        if (afterQuote) {
          afterQuote = false;
          if (char === '"') { value += char; continue; }
          inQuotes = false;
        } else {
          if (char === '"') afterQuote = true;
          else value += char;
          continue;
        }
      }
      if (char === '"' && !value) { inQuotes = true; previousCR = false; continue; }
      if (char === '\n' && previousCR) { previousCR = false; continue; }
      previousCR = char === '\r';
      if (char === ',') { row.push(value); value=''; continue; }
      if (char === '\n' || char === '\r') {
        row.push(value); yield row; row=[]; value=''; continue;
      }
      value += char;
    }
  }
  if (value || row.length) yield [...row,value];
}

function glossLines(text) {
  return text.replace(/\u0000/g,'').split(/\\n|\r?\n/).map(line=>line.trim().replace(/\s+/g,' ')).filter(Boolean);
}

function selectGloss(text, chinese) {
  const lines = glossLines(text).filter(line=>!offensive.test(line) && (chinese ? /[\u3400-\u9fff]/.test(line) : /[a-z]{2}/i.test(line)));
  const principal = lines.filter(line=>!technicalMarker.test(line));
  const selected = (principal.length ? principal : lines).slice(0,chinese ? 2 : 1);
  return selected.join('；');
}

function rank(value) {
  const n = Number(value);
  return n>0 ? n : 100000;
}

async function* dictionaryRows(filename) {
  if (!filename.endsWith('.json.gz')) {
    yield* csvRows(filename);
    return;
  }
  const source=JSON.parse(gunzipSync(await readFile(filename)));
  if (source.meta?.source!=='https://github.com/skywind3000/ECDICT' || !source.words) throw new Error('Unsupported ECDICT snapshot.');
  yield ['word','phonetic','definition','translation','tag','bnc','frq','exchange'];
  for (const [word,[phonetic,meaning,tag,,,bnc,frq]] of Object.entries(source.words))
    yield [word,phonetic,'',meaning,tag,bnc,frq,''];
}

const spokenData = JSON.parse(await readFile(subtlex,'utf8'));
const spokenRanks = new Map();
for (const [index,item] of spokenData.entries()) {
  if (typeof item.word !== 'string' || item.word !== item.word.toLowerCase()) continue;
  const word=normalizedTerm(item.word);
  if (!spokenRanks.has(word)) spokenRanks.set(word,index+1);
}

const entries = new Map();
let columns;
for await (const fields of dictionaryRows(csv)) {
  if (!columns) {
    columns = Object.fromEntries(fields.map((field,index)=>[field.trim(),index]));
    for (const name of ['word','phonetic','definition','translation','tag','bnc','frq','exchange'])
      if (!(name in columns)) throw new Error('Missing ECDICT column: '+name);
    continue;
  }
  const column = name=>fields[columns[name]] || '';
  const rawTerm = column('word').trim();
  const word = normalizedTerm(rawTerm);
  if (rawTerm!==rawTerm.toLowerCase() || !goodTerm.test(word) || exclude.has(word) || lowInformation.has(word) || entries.has(word)) continue;
  const exchange = column('exchange').split('/');
  const base = exchange.find(value=>value.startsWith('0:'))?.slice(2);
  if (base && base!==word) continue;
  if (derivative.test(String(column('translation')).trim())) continue;
  const meaning=selectGloss(column('translation'),true);
  const definition=selectGloss(column('definition'),false);
  if (!meaning || meaning.length>260 || definition.length>240) continue;
  const bnc=rank(column('bnc'));
  const modern=rank(column('frq'));
  const spoken=spokenRanks.get(word) ?? 100000;
  const tags = new Set(String(column('tag')).toLowerCase().split(/\s+/));
  if (Math.min(bnc,modern,spoken)>30000 && !tags.has('toefl') && !campus.has(word) && !writingFocus.has(word)) continue;
  const phonetic=column('phonetic').trim().replace(/^[/\[]|[/\]]$/g,'');
  const academic=tags.has('toefl') ? 1.0 : tags.has('ielts') ? .59 : tags.has('gre') ? .3 : scholastic.test(word) ? .43 : 0;
  const content=lexicalPOS.test(definition || meaning);
  const forms=exchange.filter(part=>/^[pdi3srt]:/.test(part)).map(part=>part.slice(2));
  entries.set(word,{word,phonetic,meaning,definition,bnc,modern,spoken,academic,content,forms,wordnetDefinition:'',confidence:-1});
}

const parts=['noun','verb','adj','adv'];
const abbreviations={noun:'n.',verb:'v.',adj:'adj.',adv:'adv.'};
const preferredPOS={noun:/^n\./,verb:/^v[ti]?\./,adj:/^a(?:dj)?\./,adv:/^adv\./};
const partsOfWordNet=new Map();

for (const part of parts) {
  const firstOffsets=new Map();
  const index=createInterface({input:createReadStream(join(wordnet,'index.'+part),{encoding:'utf8'}),crlfDelay:Infinity});
  for await (const line of index) {
    if (!/^[a-z]/.test(line)) continue;
    const [word,,,pointers,...fields]=line.split(/\s+/);
    if (entries.has(word) && fields[Number(pointers)+2]) firstOffsets.set(word,fields[Number(pointers)+2]);
  }
  const lines=createInterface({input:createReadStream(join(wordnet,'data.'+part),{encoding:'utf8'}),crlfDelay:Infinity});
  for await (const line of lines) {
    if (!/^\d/.test(line)) continue;
    const bar=line.indexOf('|');
    if (bar<0) continue;
    const head=line.slice(0,bar).trim().split(/\s+/);
    const size=parseInt(head[3],16);
    const gloss=line.slice(bar+1).trim().split(/;\s*"/)[0].trim().replace(/;$/,'');
    if (!gloss || gloss.length>235 || offensive.test(gloss)) continue;
    for (let i=0;i<size;i++) {
      const lemma=head[4+i*2]?.replace(/\([a-z]+\)$/,'').toLowerCase();
      if (!lemma || firstOffsets.get(lemma)!==head[0]) continue;
      const entry=entries.get(lemma);
      const preference=(preferredPOS[part].test(entry.definition||entry.meaning)?3:0)+(part==='noun'?1:0);
      if (preference<=entry.confidence) continue;
      entry.wordnetDefinition=abbreviations[part]+' '+gloss;
      entry.confidence=preference;
      partsOfWordNet.set(lemma,{part,offset:head[0]});
    }
  }
}

for (const [word,entry] of entries) {
  if (!entry.definition) entry.definition=entry.wordnetDefinition;
  if (!entry.definition) entries.delete(word);
}

function sortValue(entry,section) {
  const {word,bnc,modern,spoken,academic,content}=entry;
  const b=Math.log(bnc+45), m=Math.log(modern+45), s=Math.log(spoken+45);
  const rolePenalty=content ? 0 : .35;
  if (section==='listening') return .48*s+.36*m+.16*b - .23*academic - (campus.has(word)?1.7:0);
  if (section==='speaking') return .62*s+.30*m+.08*b + rolePenalty - (speakingFocus.has(word) ? 2.1 : campus.has(word) ? .8 : 0);
  if (section==='reading') return .45*b+.48*m+.07*s - .80*academic + rolePenalty - (readingFocus.has(word) ? 2.0 : 0);
  return .35*b+.56*m+.09*s - .8*academic + rolePenalty - (writingFocus.has(word)?3.1:0);
}

const plans = Object.fromEntries(Object.entries(deckSizes).map(([section,total])=>{
  const old=vocabulary[section];
  const reserved=new Set(old.map(row=>normalizedTerm(row.term)));
  const available=[...entries.values()].filter(entry=>!reserved.has(entry.word));
  available.sort((a,b)=>sortValue(a,section)-sortValue(b,section)||a.word.localeCompare(b.word,'en'));
  const selected=available.slice(0,total-old.length);
  if (selected.length+old.length!==total) throw new Error('Insufficient unique terms for '+section);
  return [section,selected];
}));

const wanted = new Set(Object.values(plans).flat().map(entry=>entry.word));
const selectedExamples = new Map();
for (const part of parts) {
  const lines=createInterface({input:createReadStream(join(wordnet,'data.'+part),{encoding:'utf8'}),crlfDelay:Infinity});
  for await (const line of lines) {
    if (!/^\d/.test(line) || !line.includes('"')) continue;
    const bar=line.indexOf('|');
    if (bar<0) continue;
    const head=line.slice(0,bar).trim().split(/\s+/);
    const size=parseInt(head[3],16);
    const words=[];
    for (let i=0;i<size;i++) {
      const lemma=head[4+i*2]?.replace(/\([a-z]+\)$/,'').toLowerCase();
      if (wanted.has(lemma)) words.push(lemma);
    }
    if (!words.length) continue;
    const samples=[...line.slice(bar).matchAll(/"([^"]+)"/g)].map(match=>match[1].trim());
    const gloss=line.slice(bar+1).trim().split(/;\s*"/)[0].trim().replace(/;$/,'');
    if (!gloss || gloss.length>235 || offensive.test(gloss)) continue;
    for (const candidate of samples) {
      if (candidate.length<18 || candidate.length>175 || offensive.test(candidate) ||
          /[\u0000-\u001f<>]|(?:\b(?:he|she) said\b.*\bsaid\b)|\s-\s/.test(candidate)) continue;
      const tokens=new Set(candidate.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)||[]);
      if (tokens.size<4) continue;
      for (const word of words) {
        const entry=entries.get(word);
        const exact=tokens.has(word);
        if (!exact && !entry.forms.some(form=>tokens.has(form))) continue;
        const preferred=partsOfWordNet.get(word);
        const samePOS=preferred?.part===part || preferredPOS[part].test(entry.definition);
        const sameSense=preferred?.part===part && preferred?.offset===head[0];
        const confidence=(exact?3:0)+(samePOS?2:0)+(sameSense?4:0)-Math.abs(candidate.length-64)/100;
        if (confidence<=(selectedExamples.get(word)?.confidence ?? -Infinity)) continue;
        const sentence=candidate[0].toUpperCase()+candidate.slice(1)+(/[.!?]$/.test(candidate)?'':'.');
        selectedExamples.set(word,{confidence,sentence,sense:sameSense && entry.definition===entry.wordnetDefinition ? '' : abbreviations[part]+' '+gloss});
      }
    }
  }
}

const output=new URL('../dist/vocab-data/',import.meta.url);
await mkdir(output,{recursive:true});
const evaluation={};
for (const [section,words] of Object.entries(plans)) {
  const rows=words.map(item=>{
    const example=selectedExamples.get(item.word);
    return [item.word,item.phonetic,item.meaning,item.definition,example?.sentence||'',example?.sense||''];
  });
  await writeFile(new URL(section+'.json',output),JSON.stringify(rows)+'\n','utf8');
  evaluation[section]={total:rows.length+vocabulary[section].length,withExamples:rows.filter(row=>row[4]).length+vocabulary[section].length,
    sample:rows.slice(0,10).map(row=>row[0]),last:rows.at(-1)?.[0]};
}
console.log(JSON.stringify({candidates:entries.size,distinct:wanted.size,sections:evaluation},null,2));
