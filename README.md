# TOEFL Focus · 托福练习台

面向 2026 新版托福的私人练习台。模考板块提供四科练习入口和 ETS 官方在线全科练习。单词板块包含四组共 12,548 个词条，复习计划保存在当前浏览器。

## V5 词库

听力 4,055，阅读 5,318，口语 2,250，写作 925。每组内去重，科目间允许重叠。每组原有的 30 张词卡及其 ID 都保留。新增资料按科目请求，词表可查英文和中文释义，并分页呈现。

扩展词条的中文释义和音标来自 ECDICT，英文释义和可用例句来自 Princeton WordNet。听力和口语参考 SUBTLEX-US 口语词频和校园场景，阅读侧重学术常用词，写作优先通用书面词汇。词库生成脚本位于 `scripts/build-vocabulary.mjs`，资料出处与许可见 `dist/vocab-data/NOTICE.txt`。

## 本地预览

在项目根目录运行 `node preview.mjs`，并打开 http://127.0.0.1:4173/。站点部署目录为 `dist/`，无需安装依赖或执行构建。

## V7 离线包

解压后双击 `run-local.bat`，或在 PowerShell 中运行 `./run-local.ps1`，再打开 http://127.0.0.1:4173/。离线包需要电脑已有 Python 3 或 Node.js，浏览器访问本地服务即可。

## 每月官方题集与站内练习

每月官方题集覆盖 2026 年 1–11 月，从 ETS 免费公开的试卷与专项练习中选材。月份用于安排学习时段。站内原创练习维护于 `dist/reading-v2.js`、`dist/writing-v2.js`、`dist/speaking-v2.js`，已有题目 ID 用于关联本机记录。

两套站内听力各 34 题。浏览器直接读取 ETS 公开版 PDF 和 ZIP，显示题目、原声和答题卡，交卷后按 ETS 答案表判分，并提供按题型统计、正确选项和原文。听力进度与报告按套保存在本机。若 ETS 网络访问不稳定，可从本机打开对应的 PDF 与 ZIP。

PDF 文本解析使用 Mozilla PDF.js 6.5.438。分发文件及 Apache 2.0 许可位于 `dist/vendor/`。

## DeepSeek 批改

进入邮件、学术讨论或口语题，点击“DeepSeek 设置”并输入个人 API Key。密钥只存在于当前页面内存，刷新后需重新填写。文本直接发送给 DeepSeek Chat Completions。点击转写录音时，浏览器会转换音频格式并向 DeepSeek ASR 发送录音。用户可校对转写再分析。默认模型为 `deepseek-flash`。

邮件、讨论与口语的练习分按单题 0–5 量表估计。口语估分以转写内容和语言为主。写作报告提供反馈、高分改写、词汇和句式。

题型以 ETS 公布的 [TOEFL iBT 考试内容](https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026) 为参考。题库是原创练习，页面内的正确率按已提交的客观题作答计算。
