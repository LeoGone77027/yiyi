# TOEFL Focus · 托福练习台

面向新版托福的原创样题练习项目。题目共 20 道，涵盖阅读、听力、写作和口语。阅读和听力自动判分，写作和口语可查看参考作答。浏览器在本机保存练习记录与写作草稿。录音可在当前题目回听。

## 本地预览

在项目根目录运行 `node preview.mjs`，并打开 http://127.0.0.1:4173/。站点部署目录为 `dist/`，无需安装依赖或执行构建。

## 更新题库

在 `dist/bank.js` 增加原创练习题。已有题目的 ID 关联本机记录，更新题目时保留对应 ID。带有 `audio` 文本的题目加载 `dist/audio/<id>.wav`。在带有 Microsoft Zira Desktop 语音的 Windows 环境，可以运行 `pwsh -File scripts/build-audio.ps1` 生成这些音频。

题型以 ETS 公布的 [TOEFL iBT 考试内容](https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026) 为参考。题库是原创练习，页面内的正确率按已提交的客观题作答计算。
