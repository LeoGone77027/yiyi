import { readingV2 } from './reading-v2.js';
import { speakingV2 } from './speaking-v2.js';
import { writingV2 } from './writing-v2.js';
import { practiceV8 } from './practice-v8.js';

// Original practice material. IDs are stable across releases.
export const sections = {
  reading: { name: '阅读', en: 'Reading', icon: 'book', color: 'mint', description: '阅读校园通知和学术短文，训练细节定位与推断。' },
  listening: { name: '听力', en: 'Listening', icon: 'headphones', color: 'blue', description: '播放 ETS 原版录音，对照官方试卷练习。' },
  writing: { name: '写作', en: 'Writing', icon: 'pen', color: 'peach', description: '练句子重组、邮件与讨论，使用 DeepSeek 批改。' },
  speaking: { name: '口语', en: 'Speaking', icon: 'mic', color: 'violet', description: '限时访谈应答、录音转写与评分。' },
};

const notice = {
  title: 'Library Equipment Update',
  text: 'Starting Monday, students may borrow laptop chargers from the library’s main desk for up to four hours. Chargers must remain inside the library. If all chargers are on loan, students can join a waitlist at the desk and will receive a text message when one is available. After a message is sent, the charger is held for fifteen minutes before being offered to the next student.',
};
const garden = {
  title: 'A Garden That Holds the Rain',
  text: 'Cities often replace soil with pavement. When heavy rain falls, water runs quickly into storm drains instead of soaking into the ground. A rain garden offers a different route. It is a shallow planted area that collects runoff from nearby roofs and sidewalks. Water stays there briefly while it filters down through the soil. Native plants are often chosen because they tolerate both occasional flooding and stretches of dry weather. A rain garden will not eliminate the need for a drainage system, but it can reduce the amount of water that reaches that system at once.',
};
const bike = {
  title: 'Campus Bike Workshop',
  text: 'The campus cycling club will host a free repair workshop this Friday. Bring your bicycle, and volunteers will show you how to fix a flat tire or adjust a loose brake. Tools are provided. The workshop is open to everyone, but participants who need a replacement part must bring their own. If it rains, the event will move from Oak Court to the west entrance of Miller Hall.',
};

export const questions = [
  {
    id: 'r01', section: 'reading', type: '日常阅读', level: '基础', seconds: 75, material: notice,
    prompt: 'What happens if a student does not collect a charger within fifteen minutes?',
    choices: ['The library sends another text message.', 'The charger is offered to the next student.', 'The student must pay a small fee.', 'The library keeps the charger until closing.'],
    answer: 1, explanation: '最后一句说明，通知发出后保留 15 分钟，之后借给候补名单上的下一位。题干中的 within 对应原文中的持有时限。',
  },
  {
    id: 'r02', section: 'reading', type: '日常阅读', level: '基础', seconds: 75, material: bike,
    prompt: 'What should participants bring if their bicycles need new parts?',
    choices: ['A tool kit', 'A receipt from the campus store', 'Their own replacement parts', 'A note from a volunteer'],
    answer: 2, explanation: '文中把 tools 和 replacement parts 分开交代。工具由活动方提供，需要更换的零件则要自带。',
  },
  {
    id: 'r03', section: 'reading', type: '学术阅读', level: '进阶', seconds: 100, material: garden,
    prompt: 'What is the main purpose of the passage?',
    choices: ['To compare several types of storm drains', 'To explain how rain gardens help manage runoff', 'To argue that all pavement should be removed', 'To describe how to grow plants in a dry climate'],
    answer: 1, explanation: '文章先提出铺装地面的排水问题，再解释雨水花园如何收集雨水并让它慢慢渗入土壤。原生植物只是其中一个细节。',
  },
  {
    id: 'r04', section: 'reading', type: '学术阅读', level: '进阶', seconds: 100, material: garden,
    prompt: 'Why are native plants often selected for rain gardens?',
    choices: ['They can grow without soil.', 'They keep sidewalks from cracking.', 'They can handle both wet and dry periods.', 'They direct water into roofs and gutters.'],
    answer: 2, explanation: '文中说原生植物能适应 occasional flooding 和 stretches of dry weather，因此能应对花园时湿时干的环境。',
  },
  {
    id: 'r05', section: 'reading', type: '日常阅读', level: '基础', seconds: 75, material: notice,
    prompt: 'Which activity is allowed according to the notice?',
    choices: ['Using a borrowed charger in a library study room', 'Taking a borrowed charger home for four hours', 'Collecting a charger from any service desk', 'Keeping a charger for the rest of the day'],
    answer: 0, explanation: '充电器可借用最多 4 小时，但不得带出图书馆。在馆内自习室使用符合要求。',
  },
  {
    id: 'r06', section: 'reading', type: '词汇补全', level: '进阶', seconds: 65,
    material: {title: 'Shared Study Rooms', text: 'A shared study room gives students a quiet place to work together. Groups should reserve a room in adv____, especially during the final week of classes.'},
    prompt: 'Complete the highlighted word. Enter the full word.',
    accepted: ['advance'], explanation: '固定搭配 in advance 表示“提前”。句子提醒学生提前预约，尤其是在学期的最后一周。',
  },
  {
    id: 'l01', section: 'listening', type: '选择回应', level: '基础', seconds: 40,
    audio: 'Would you mind sending me the notes from yesterday’s meeting?',
    prompt: 'Choose the best response.',
    choices: ['I was there for an hour.', 'No problem. I’ll email them this afternoon.', 'The meeting room can seat thirty people.', 'I would rather meet on Tuesdays.'],
    answer: 1, explanation: 'Would you mind …? 在这里是礼貌请求。合适的回应应接受或拒绝发送笔记这一请求。',
  },
  {
    id: 'l02', section: 'listening', type: '听公告', level: '基础', seconds: 65,
    audio: 'Attention, students. Because the main entrance to Grant Hall is being repaired, please use the entrance near the courtyard this week. The building will still open at eight thirty each morning, and all classes will meet in their usual rooms.',
    prompt: 'What should students do this week?',
    choices: ['Arrive earlier than usual.', 'Check for changes to their classrooms.', 'Enter the building near the courtyard.', 'Wait for a staff member at the main entrance.'],
    answer: 2, explanation: '公告要求本周从靠近 courtyard 的入口进入。开放时间和教室安排照常，是干扰信息。',
  },
  {
    id: 'l03', section: 'listening', type: '听讲座', level: '进阶', seconds: 80,
    audio: 'When coastal marshes flood, their plants slow the movement of water. As the water slows, some of the sediment it carries settles around the stems. Over many years this process can build up the surface of the marsh. That matters because a marsh that gains height may be better able to keep pace with rising sea levels.',
    prompt: 'How can marsh plants help the marsh gain height?',
    choices: ['By absorbing salt directly from the water', 'By causing sediment to settle around their stems', 'By making incoming water move faster', 'By pulling sand from deep underground'],
    answer: 1, explanation: '因果链是植物减慢水流，水携带的沉积物因而落在茎周围，长期积累使沼泽表面升高。',
  },
  {
    id: 'l04', section: 'listening', type: '选择回应', level: '基础', seconds: 40,
    audio: 'Do you know whether the bookstore is still open?',
    prompt: 'Choose the best response.',
    choices: ['Yes, it closes at seven tonight.', 'I bought it from a classmate.', 'No, I haven’t read the last chapter.', 'They have a wide selection of notebooks.'],
    answer: 0, explanation: '问句是在确认书店现在是否营业。给出关门时间直接回答了问题。',
  },
  {
    id: 'l05', section: 'listening', type: '听公告', level: '进阶', seconds: 65,
    audio: 'If you registered for Saturday’s photography walk, please meet in the student center lobby instead of outside the art building. Your group leader will hand out maps in the lobby before departing at nine. The route and the end time are unchanged.',
    prompt: 'What has changed about the photography walk?',
    choices: ['The route', 'The end time', 'The departure time', 'The meeting place'],
    answer: 3, explanation: 'instead of 引出本次变化：集合地点改为学生中心大厅。路线和结束时间明确保持不变。',
  },
  {
    id: 'l06', section: 'listening', type: '听讲座', level: '进阶', seconds: 80,
    audio: 'In one study, volunteers learned a series of new words. One group practiced for twenty minutes in a single session. Another practiced for five minutes on four different days. The total practice time was the same, but a week later the second group remembered more words. The researchers suggested that reviewing material after a break can strengthen memory.',
    prompt: 'What did the two groups have in common?',
    choices: ['Their total practice time', 'The number of practice days', 'Their scores one week later', 'The length of each practice session'],
    answer: 0, explanation: '两组的区别是一次学完还是分四天学，但练习总时间都是 20 分钟。听到 but 后不要把记忆结果和练习时长混为一谈。',
  },
  {
    id: 'w01', section: 'writing', type: '邮件写作', level: '基础', seconds: 420,
    prompt: 'You signed up to help at a campus book fair, but a required lab will now end at the same time your shift starts. Write an email to the organizer, Ms. Rivera.',
    tasks: ['Explain the schedule conflict.', 'Suggest a later time when you could help.', 'Ask whether you should contact another volunteer.'],
    sample: 'Dear Ms. Rivera,\n\nI’m writing about my volunteer shift at Saturday’s book fair. My instructor has scheduled a required lab that ends at 10 a.m., right when my shift begins. I’m sorry for the inconvenience.\n\nI could arrive by 10:30 and stay through the end of the fair if that would help. Would you prefer that I ask another volunteer to cover the first half hour, or have you already made other arrangements?\n\nThank you for your flexibility.\nBest,\nAlex',
    checklist: ['首段交代写信原因和具体的时间冲突', '提出明确、可执行的新时间', '礼貌询问是否联系其他志愿者'],
  },
  {
    id: 'w02', section: 'writing', type: '学术讨论', level: '进阶', seconds: 600,
    prompt: 'Professor Davis: Should universities give students credit for community service? Explain which policy you support and why.',
    posts: [{name: 'Maya', text: 'Credit can make volunteering possible for students who already have a full schedule.'}, {name: 'Noah', text: 'Service is more meaningful when students participate without expecting a reward.'}],
    sample: 'I support giving students optional credit for community service, provided that the work includes a reflection component. Maya makes a good point about scheduling: a student who works after class may have little time to volunteer unless service can fulfill part of their course load. For example, an engineering student could help a nonprofit improve its website and then write about how the project changed their approach to accessibility. Noah is right that a credit by itself does not guarantee genuine commitment, but connecting the work to a specific learning goal gives students a reason to invest more than the required hours.',
    checklist: ['开头表明支持的政策', '回应至少一位同学并提出自己的理由', '用具体例子说明政策效果'],
  },
  {
    id: 'w03', section: 'writing', type: '邮件写作', level: '进阶', seconds: 420,
    prompt: 'Your study group reserved a library room, but the room’s display did not work. Write an email to the library service desk about your next meeting.',
    tasks: ['Describe the problem and how it affected the group.', 'Request a room with a working display.', 'Explain when your group needs the room.'],
    sample: 'Dear Library Service Team,\n\nOur study group used Room 204 yesterday, but the display did not detect our laptop. As a result, we could not review our slides together. We are meeting again on Thursday from 3 to 4 p.m. Could you help us reserve a room with a working display for that hour? We can bring an HDMI adapter if needed.\n\nThank you for your help.\nBest,\nJamie',
    checklist: ['说明故障和具体影响', '清楚说明需要的设备', '给出完整的日期和时间段'],
  },
  {
    id: 'w04', section: 'writing', type: '学术讨论', level: '进阶', seconds: 600,
    prompt: 'Professor Chen: A city has funding for either a new neighborhood park or more frequent bus service. What should it prioritize?',
    posts: [{name: 'Luis', text: 'A park gives families a place to exercise and meet neighbors.'}, {name: 'Hana', text: 'Better public transportation would help people get to work on time.'}],
    sample: 'I would prioritize bus service, especially in neighborhoods where many residents do not own cars. Hana mentions getting to work on time. More frequent buses would also make it easier to accept jobs with evening shifts, when people often have few affordable travel options. For example, a grocery worker who finishes at ten should not have to wait forty minutes in an empty station. Luis is right that parks improve daily life, but a reliable bus network also helps residents reach the parks and public spaces the city already has.',
    checklist: ['明确预算优先顺序', '回应同学观点并提出新增论据', '用真实可想象的例子展开'],
  },
  {
    id: 's01', section: 'speaking', type: '访谈应答', level: '基础', seconds: 45,
    audio: 'Some students prefer to study alone, while others prefer to study with a group. Which do you prefer, and why?',
    prompt: 'Some students prefer to study alone, while others prefer to study with a group. Which do you prefer, and why?',
    sample: 'I prefer studying with a small group because explaining an idea helps me understand it better. For example, before a biology quiz I explained how photosynthesis works to two classmates. When one asked where the oxygen came from, I realized I had skipped an important step. I reviewed that section again and felt much more confident on the quiz.',
    checklist: ['第一句直接表态', '围绕一个原因展开', '用具体经历说明原因'],
  },
  {
    id: 's02', section: 'speaking', type: '访谈应答', level: '进阶', seconds: 45,
    audio: 'Tell me about a skill you would like to learn outside of your regular classes. What would you do to get started?',
    prompt: 'Tell me about a skill you would like to learn outside of your regular classes. What would you do to get started?',
    sample: 'I’d like to learn basic bicycle repair because I ride to campus every day. I would start by signing up for a free workshop at the student center. Then I’d practice changing an inner tube on my own bike while I have time, so I can handle a flat tire when I’m in a hurry.',
    checklist: ['说明技能和学习动机', '说清第一个可执行的步骤', '用具体细节说明如何练习'],
  },
  {
    id: 's03', section: 'speaking', type: '听后复述', level: '基础', seconds: 15,
    audio: 'Please return your visitor badge to the front desk before leaving the building.',
    prompt: 'Listen to the sentence, then repeat it as accurately as you can.',
    sample: 'Please return your visitor badge to the front desk before leaving the building.',
    checklist: ['复述动作 return 和对象 visitor badge', '保留地点和时间条件', '回听语速是否稳定'],
  },
  {
    id: 's04', section: 'speaking', type: '听后复述', level: '进阶', seconds: 15,
    audio: 'Students who registered after Tuesday should pick up their tickets at the east entrance.',
    prompt: 'Listen to the sentence, then repeat it as accurately as you can.',
    sample: 'Students who registered after Tuesday should pick up their tickets at the east entrance.',
    checklist: ['保留 who 从句和 after Tuesday', '准确复述 pick up their tickets', '核对地点 at the east entrance'],
  },
  ...readingV2,
  ...writingV2,
  ...speakingV2,
  ...practiceV8,
];

export const activeQuestions = questions.filter(question => question.section !== 'listening' && question.type !== '听后复述');
