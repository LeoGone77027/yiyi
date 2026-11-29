import { vocabulary } from './vocabulary.js';

export const deckSizes = Object.freeze({listening:4055,speaking:2250,reading:5318,writing:925});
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
