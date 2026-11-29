const official = 'https://www.ets.org';
const prep = official + '/toefl/test-takers/ibt/prepare/';
const pdf = official + '/pdfs/toefl/';
const audio = official + '/content/dam/ets-org/pdfs/toefl/';
const teachers = official + '/toefl/teachers-advisors-agents/ibt/teaching/preparing-students.html?version=after-jan-2026';

export const officialFormat = official + '/toefl/test-takers/ibt/about/content.html?version=after-jan-2026';
export const officialListening = official + '/toefl/test-takers/ibt/about/content/listening.html';

export const officialResources = [
  {
    title: '官方全长练习卷 1',
    description: '适合第一次按新版题型做诊断。官网在线版通过简短表单启动，另有 PDF 与配套音频。',
    links: [
      ['在线版 1', prep + 'sample-test-jan-2026-1.html'],
      ['试卷 PDF', pdf + 'toefl-ibt-full-length-practice-test-1.pdf'],
      ['音频 ZIP', audio + 'student-practice-test-1-audio-files.zip'],
    ],
  },
  {
    title: '官方全长练习卷 2',
    description: '完成专项训练后用来复测。PDF 版包含阅读与听力答案。',
    links: [
      ['在线版 2', prep + 'sample-test-jan-2026-2.html'],
      ['试卷 PDF', pdf + 'toefl-ibt-full-length-practice-test-2.pdf'],
      ['音频 ZIP', audio + 'student-practice-test-2-audio-files.zip'],
    ],
  },
  {
    title: '官方听力专项教案',
    description: '配有听力活动和独立音频。适合按段精听、做笔记并复盘。',
    links: [
      ['听力教案 PDF', pdf + 'toefl-ibt-lesson-plan-listening.pdf'],
      ['音频 ZIP', audio + 'listening-lesson-plans-audio.zip'],
      ['听力题型说明', officialListening],
    ],
  },
  {
    title: '教师资源练习卷 1–5',
    description: 'ETS 教师资料页另列五套练习卷，每套都有题目 PDF、对应音频及阅读和听力答案。',
    links: [['查看教师练习卷', teachers]],
  },
];
