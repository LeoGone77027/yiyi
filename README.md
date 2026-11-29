# TOEFL Focus · 托福练习台

面向 2026 新版托福的私人练习台。阅读、写作、口语使用原创题库，听力提供 ETS 原版练习卷和音频。每月题集覆盖 2026 年 1–11 月，支持按科目筛选、查看单题详情、收藏和查看练习记录。

## 本地预览

在项目根目录运行 `node preview.mjs`，并打开 http://127.0.0.1:4173/。站点部署目录为 `dist/`，无需安装依赖或执行构建。

## 每月题集与原创题库

原创题分别维护于 `dist/reading-v2.js`、`dist/writing-v2.js`、`dist/speaking-v2.js`。已有题目的 ID 关联本机记录，更新时保留 ID。月份详情的“真题资料”可下载 JSON 模板并导入带真实考试日期和来源链接的已授权资料。归档、收藏、答题记录与写作草稿保存在本机浏览器。个人导入资料的来源由导入者提供。

ETS 官方试卷和说明维护于 `dist/resources.js`。原声音频由用户点选后直接从 ETS 加载，也支持在浏览器内打开本机 ZIP。本站源代码和部署包不包含 ETS 音频文件。

## DeepSeek 批改

进入邮件、学术讨论或口语题，点击“DeepSeek 设置”并输入个人 API Key。密钥只存在于当前页面内存，刷新后需重新填写。文本直接发送给 DeepSeek Chat Completions。点击转写录音时，浏览器会转换音频格式并向 DeepSeek ASR 发送录音。用户可校对转写再分析。默认模型为 `deepseek-flash`。

邮件、讨论与口语的练习分按单题 0–5 量表估计。口语估分以转写内容和语言为主。写作报告提供反馈、高分改写、词汇和句式。

题型以 ETS 公布的 [TOEFL iBT 考试内容](https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026) 为参考。题库是原创练习，页面内的正确率按已提交的客观题作答计算。
