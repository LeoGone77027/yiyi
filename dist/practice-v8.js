import { readingV2 } from './reading-v2.js';
import { vocabulary } from './vocabulary.js';

// Each notice records the action, deadline, location and exception a reader needs.
const notices = [
  ['Bike repair clinic','bring a clean bicycle','Thursday at noon','the west courtyard','repairs requiring replacement parts must be booked separately'],
  ['Seed library','return an empty seed envelope','Friday at 4 p.m.','the circulation desk','borrowers may keep any seeds they have not planted'],
  ['Ceramics studio','collect finished pieces','Monday at 5 p.m.','the kiln room','items marked with a blue tag need another firing'],
  ['Theater rehearsal','submit a costume measurement form','Tuesday at 3 p.m.','the stage office','performers with last semester’s costumes can skip the form'],
  ['Field trip registration','complete the travel consent form','Wednesday at noon','the geography office','students using accessible transport must add a pickup address'],
  ['Language exchange','choose a conversation partner','Saturday at 11 a.m.','the international lounge','visitors without a campus account can register in person'],
  ['Microfilm orientation','reserve a reader','Monday at 10 a.m.','the archive lobby','first-time users must attend a demonstration'],
  ['Digital media lab','return borrowed headphones','Friday at noon','the equipment counter','extensions are available only before the due date'],
  ['Campus garden','label all seed trays','Sunday at 3 p.m.','the teaching greenhouse','trays with no seedlings should stay on the bottom shelf'],
  ['Student art exhibition','deliver artwork with a title card','Tuesday at noon','the gallery loading entrance','oversized work requires an appointment'],
  ['Community kitchen','list ingredient substitutions','Thursday at 5 p.m.','the volunteer office','prepackaged ingredients must retain their original labels'],
  ['Astronomy open night','pick up a visitor pass','Friday at 6 p.m.','the science atrium','the outdoor session will move inside if skies are cloudy'],
  ['Book swap','attach a condition note','Wednesday at 4 p.m.','the student union lobby','books with missing pages cannot be accepted'],
  ['Campus shuttle survey','submit a travel diary','Monday at noon','the transport office','participants who commute by bicycle may omit the ticket section'],
  ['Photography workshop','bring a sample print','Saturday at 9 a.m.','the darkroom lobby','digital submissions are accepted when printing is unavailable'],
  ['Peer tutoring intake','complete a topic checklist','Tuesday at 2 p.m.','the learning center','drop-in visitors will be seen only if a tutor is free'],
  ['Recycling pilot','collect a labeled collection bag','Thursday at 10 a.m.','the residence reception desk','glass containers must go in the existing hall bin'],
  ['Oral history workshop','submit a draft consent script','Wednesday at 2 p.m.','the history seminar room','recordings may begin only after a participant approves the script'],
  ['Campus podcast','upload a short introduction','Sunday at noon','the media help desk','contributors working remotely may send a download link'],
  ['Print studio','check your paper allocation','Friday at 4 p.m.','the design workshop','test sheets do not count toward the weekly allocation'],
  ['Accessibility walk','confirm your route assignment','Monday at 3 p.m.','the campus planning office','participants may request a shorter route'],
  ['Student orchestra','collect the revised score','Thursday at noon','the music department lobby','previous versions may be used only for private practice'],
  ['Wetland monitoring','label each water sample','Saturday at 1 p.m.','the field station','samples collected after heavy rain need a separate entry'],
  ['Study room booking','confirm your reservation','Tuesday at noon','the library information desk','rooms are released if no one arrives within fifteen minutes'],
  ['Public speaking showcase','send a one-sentence introduction','Wednesday at 5 p.m.','the communication office','presenters may revise their title on the day of the event'],
  ['Food pantry','bring a reusable bag','Thursday at 2 p.m.','the community center','students picking up for a friend must show the confirmation message'],
  ['Campus museum tour','select an arrival slot','Friday at 10 a.m.','the museum education desk','groups of more than six should contact the coordinator directly'],
  ['Lab safety session','complete a short safety quiz','Monday at 4 p.m.','the chemistry teaching office','students repeating the course still need a current result'],
  ['Residence repair desk','attach a photo of the issue','Wednesday at noon','the residence office','urgent water leaks must be reported by phone'],
  ['Volunteer translation group','choose a review partner','Saturday at 4 p.m.','the library meeting room','confidential materials must stay on campus'],
  ['Urban sketching club','collect a route map','Sunday at 10 a.m.','the architecture foyer','participants can choose an indoor route in wet weather'],
  ['Software help session','prepare a short description of the error','Tuesday at 11 a.m.','the computing commons','laptops that cannot start should go to the repair desk'],
  ['Student journal','submit a caption for each figure','Friday at noon','the editorial office','photos of identifiable people require written permission'],
  ['Exam support desk','verify your exam room','Thursday at 3 p.m.','the registrar’s counter','students with approved adjustments will receive separate instructions'],
  ['Campus archive','list the boxes you need','Monday at 11 a.m.','the special collections desk','fragile papers may be viewed only with an archivist present'],
  ['Water testing day','collect a clean sample bottle','Saturday at noon','the environmental science lobby','bottles previously used for cleaning products are unsuitable'],
];

const makeId = (type, group, item = 0) => 'v8-' + type + '-' + group + '-' + item;
const distractors = [
  ['What are participants asked to do?',1],
  ['When is the deadline?',2],
  ['Where should participants go?',3],
  ['Which special condition is stated?',4],
];

const daily = notices.flatMap(([title,action,deadline,location,condition],i) => {
  const material = {
    title,
    text: 'Participants should ' + action + ' at ' + location + ' by ' + deadline + '. Please note that ' + condition + '.',
  };
  return distractors.map(([prompt,field],j) => {
    const options = [...new Set(Array.from({length:notices.length},(_,offset) =>
      notices[(i+offset*7)%notices.length][field]))].slice(0,4);
    const answer = (i+j)%4;
    [options[0],options[answer]] = [options[answer],options[0]];
    return {
      id:makeId('notice',i,j), section:'reading', type:'日常阅读', level:'基础',
      seconds:45, material, prompt, choices:options, answer,
      explanation:'通知中对应的信息是 “' + notices[i][field] + '”。',
    };
  });
});

const sourceTexts = [...new Map([...readingV2,...daily].filter(q => q.choices && q.material)
  .map(q => [q.material.title,q.material])).values()];
const usedAnswers = new Set(readingV2.flatMap(q => q.accepted ?? []));
const cloze = sourceTexts.flatMap((material,i) => {
  const candidates = [...material.text.matchAll(/\b[a-z]{6,14}\b/g)];
  const tasks = [];
  for (const match of candidates) {
    const word = match[0];
    if (usedAnswers.has(word)) continue;
    if (material.text.toLowerCase().split(/[^a-z]+/).filter(token => token === word).length > 1) continue;
    usedAnswers.add(word);
    const visible = word.slice(0,Math.ceil(word.length/2));
    tasks.push({
      id:makeId('word',i,tasks.length), section:'reading', type:'词汇补全', level:'进阶',
      seconds:40, prompt:'Complete the missing word. Enter the full word.',
      material:{...material,text:material.text.slice(0,match.index) + visible + '_'.repeat(word.length-visible.length) + material.text.slice(match.index+word.length)},
      accepted:[word], explanation:'按语境还原完整拼写与词形：' + word + '。',
    });
    if (tasks.length === 12) break;
  }
  return tasks;
});

const communication = notices.flatMap(([title,action,deadline,location,condition],i) => [
  {
    id:makeId('email',i), title, section:'writing', type:'邮件写作', level:'基础', seconds:420,
    prompt:'You signed up for ' + title.toLowerCase() + '. The notice says to ' + action + ' by ' + deadline + ', but you have a required class that overlaps with the deadline. Write to the organizer.',
    tasks:['Explain your scheduling conflict.','Ask whether you can complete the requirement at another time or location.','Suggest a specific time and ask for confirmation.'],
    checklist:['写明冲突时间','提出可执行的替代方案','保持礼貌并请求确认'],
  },
  {
    id:makeId('interview',i), title, section:'speaking', type:'访谈应答', level:'基础', seconds:45,
    prompt:'Imagine you are helping with ' + title.toLowerCase() + '. How would you help a first-time participant who is unsure what to do when they arrive at ' + location + '? Explain your first step and why it would help.',
    checklist:['交代到达后的第一步','举例说明会怎样解释要求','说明做法为何对新参与者有帮助'],
  },
  {
    id:makeId('discussion',i), title, section:'writing', type:'学术讨论', level:'进阶', seconds:600,
    prompt:'Our class is discussing access and fairness in campus programs. Consider this rule for ' + title.toLowerCase() + ': ' + condition + '. What would you keep or change, and how would you evaluate the result?',
    posts:[{name:'Mira',text:'A clear rule can help staff explain decisions consistently. I would first find out how often people ask for exceptions.'},
      {name:'Luis',text:'People who cannot follow the rule may never get a chance to explain why. I would ask for feedback from people who chose not to participate.'}],
    checklist:['说明保留或改变什么','结合具体活动分析公平和执行成本','提出可衡量的评估方式'],
  },
]);

const sentences = [...new Set(Object.values(vocabulary).flat().map(word => word.example))]
  .filter(example => typeof example === 'string' && /^[A-Z][^.!?]*[.!?]$/.test(example))
  .flatMap((example,i) => {
    const tokens = example.split(/\s+/);
    if (tokens.length < 8 || tokens.length > 24) return [];
    const chunkSize = Math.ceil(tokens.length/5);
    const fragments = Array.from({length:Math.ceil(tokens.length/chunkSize)},(_,j) =>
      tokens.slice(j*chunkSize,(j+1)*chunkSize).join(' '));
    if (new Set(fragments).size !== fragments.length) return [];
    const order = fragments.map((_,j) => (j+1+i%(fragments.length-1))%fragments.length).reverse();
    return [{
      id:makeId('sentence',i), section:'writing',type:'句子重组',level:tokens.length>15?'进阶':'基础',seconds:45,
      prompt:'Put the chunks in order to make a complete sentence.',
      pieces:order.map(j=>fragments[j]),solution:fragments.map((_,j)=>order.indexOf(j)),
      explanation:'先找到句子的主干，再放置修饰语。参考语序：' + example,
    }];
  });

export const practiceV8 = [...daily,...cloze,...communication,...sentences];
