// Original practice material. Keep assigned rx IDs stable when revising an item.
const everydaySets = [
  {
    material: {
      title: 'Collecting Your Fired Pottery',
      text: `The pieces from April's beginner pottery classes are ready. Pick them up at the studio counter between 2 and 6 p.m., Tuesday through Thursday. Bring the clay receipt you received on the first day of class. If someone else is collecting for you, email the studio with that person's name before they arrive and give them your receipt. Pieces marked with a blue dot still need a clear coat. Ask at the counter about a later pickup date if you see a blue dot beside your name on the collection list.`,
    },
    questions: [
      {
        id: 'rx001', title: '陶艺工作室的领取时段', level: '基础', seconds: 50,
        prompt: 'When is the studio counter open for pottery pickup?',
        choices: ['Monday at 4 p.m.', 'Wednesday at 5 p.m.', 'Thursday at noon', 'Friday at 3 p.m.'],
        answer: 1, explanation: '领取时间是周二至周四下午两点到六点，只有周三下午五点符合日期与时段两个条件。',
      },
      {
        id: 'rx002', title: '委托他人代领陶器', level: '进阶', seconds: 60,
        prompt: 'What must a student do before sending a friend to collect a piece?',
        choices: ['Ask the friend to bring a photo of the piece.', 'Have the friend sign the collection list in advance.', 'Give the studio a replacement receipt.', 'Tell the studio who is coming and give the friend the receipt.'],
        answer: 3, explanation: '代领有两个条件。学员要提前邮件告知工作室代领人的姓名，并把自己的收据交给代领人。',
      },
      {
        id: 'rx003', title: '陶器领取名单上的蓝点', level: '基础', seconds: 50,
        prompt: 'What does a blue dot next to a name indicate?',
        choices: ['The piece needs further work before it can be collected.', 'The piece must be collected by the student in person.', 'The piece was moved to a different counter.', 'The studio has a copy of the student’s receipt.'],
        answer: 0, explanation: '蓝点对应的陶器还需要上一层透明涂层，通知请这类学员到柜台询问新的领取日期。',
      },
    ],
  },
  {
    material: {
      title: 'Shuttle Stop During Paving',
      text: `Thursday, 9 a.m.–3 p.m.: The science building's north entrance will be closed for paving. During those hours the Green shuttle will pick up and drop off at the signed temporary stop beside the loading gate, two minutes east of the entrance. The Blue shuttle will continue to use its regular stop on Cedar Street. The last Green shuttle before 9 a.m. and the first one after 3 p.m. will both stop at the north entrance. Departure times remain the same.`,
    },
    questions: [
      {
        id: 'rx004', title: '绿线班车的临时上车点', level: '基础', seconds: 50,
        prompt: 'Where should someone catch the Green shuttle at noon on Thursday?',
        choices: ['At the south entrance', 'On Cedar Street', 'Beside the loading gate', 'At the science building’s north entrance'],
        answer: 2, explanation: '周四中午落在九点到三点的施工时段内，绿线班车改到装卸门旁的临时站。',
      },
      {
        id: 'rx005', title: '施工期间的蓝线安排', level: '基础', seconds: 50,
        prompt: 'What does the notice say about the Blue shuttle?',
        choices: ['It will keep using its usual stop.', 'It will serve the loading gate until 3 p.m.', 'It will leave two minutes later than usual.', 'It will skip Cedar Street during paving.'],
        answer: 0, explanation: '通知专门说明蓝线继续使用雪松街的常规站点。临时站的安排只适用于绿线。',
      },
      {
        id: 'rx006', title: '绿线恢复原站的班次', level: '进阶', seconds: 60,
        prompt: 'A passenger plans to take the first Green shuttle scheduled after 3 p.m. on Thursday. What should the passenger do?',
        choices: ['Wait at the loading gate at the usual time.', 'Wait at the north entrance two minutes after the usual time.', 'Go to Cedar Street at the usual time.', 'Go to the north entrance at the usual time.'],
        answer: 3, explanation: '三点过后的首班绿线已经恢复北门停靠，发车时间照旧。文中的两分钟是步行距离，不能加到时刻表上。',
      },
    ],
  },
  {
    material: {
      title: 'Audio Booth Booking Update',
      text: `To: Audio booth users
The large booth will be closed on June 12 while we replace its door seal. Your existing reservation will stay on the calendar until you cancel it. We have held the small booth at the same start time for each affected user. To take that slot, reply to this email by noon on June 10. After the deadline, unclaimed slots will be released online. The small booth has only one microphone and room for a single speaker. If you need to record two people together, cancel the June 12 reservation and choose another day in the large booth.`,
    },
    questions: [
      {
        id: 'rx007', title: '改用小录音间的确认方式', level: '基础', seconds: 50,
        prompt: 'How can an affected user claim the small booth before its slot is released?',
        choices: ['Cancel the original booking online.', 'Show up at the small booth on June 12.', 'Submit a request after the slot appears online.', 'Reply to the email by noon on June 10.'],
        answer: 3, explanation: '每位受影响的用户都有同一开始时间的小录音间候补时段，要在六月十日中午前回复邮件确认。',
      },
      {
        id: 'rx008', title: '双人访谈的录音间选择', level: '进阶', seconds: 60,
        prompt: 'What should a user do to record an interview with both speakers in the same booth?',
        choices: ['Ask for a second microphone in the small booth.', 'Cancel the affected booking and reserve the large booth for another day.', 'Confirm the small booth and bring a portable recorder.', 'Keep the June 12 booking and use the large booth once the seal is installed.'],
        answer: 1, explanation: '小录音间只有一个麦克风，空间也仅够一人。两人要同室录音，邮件要求取消六月十二日的预约，另选一天使用大录音间。',
      },
      {
        id: 'rx009', title: '录音间日历仍显示旧预约', level: '进阶', seconds: 60,
        prompt: 'Why might the large booth still appear on a user’s calendar for June 12?',
        choices: ['The closure affects new reservations only.', 'The calendar automatically shows both booths as available.', 'The original entry stays visible until the user cancels it.', 'Users who booked early can still use the booth.'],
        answer: 2, explanation: '关闭通知明确说旧预约会一直显示，直到用户自行取消。所以看见日历条目并不能据此判断录音间可用。',
      },
    ],
  },
  {
    material: {
      title: 'How to Shop at the Community Pantry',
      text: `Each household may choose up to six shelf items per visit. The green tags mark items that count toward the limit. Take as much produce as you can use from the blue table; produce does not count toward your six items. For chilled food, show your numbered ticket at the refrigerator desk after choosing your other groceries. If you need ingredient information for an item without its original wrapper, ask a volunteer to check the product binder before you put the item in your bag.`,
    },
    questions: [
      {
        id: 'rx010', title: '社区食品站的份数上限', level: '基础', seconds: 50,
        prompt: 'Which items count toward the six-item limit?',
        choices: ['Items marked with green tags', 'Produce from the blue table', 'Every item from the refrigerator', 'Everything put into a single bag'],
        answer: 0, explanation: '绿色标签标出计入六件限额的货架食品。蓝桌上的果蔬按实际需要领取，不占这个限额。',
      },
      {
        id: 'rx011', title: '无原包装食品的配料查询', level: '基础', seconds: 50,
        prompt: 'What should a shopper do to check the ingredients of a food without its wrapper?',
        choices: ['Read the numbered ticket.', 'Ask at the blue produce table.', 'Have a volunteer look it up in the product binder.', 'Take it home and check the receipt.'],
        answer: 2, explanation: '食品缺少原包装时，通知要求在装袋前请志愿者查阅产品资料册，以确认配料。',
      },
      {
        id: 'rx012', title: '社区食品站的冷藏品领取顺序', level: '进阶', seconds: 60,
        prompt: 'A shopper with a numbered ticket wants tomatoes and a chilled item. What should the shopper do first?',
        choices: ['Hand in the ticket at the produce table.', 'Pick out the tomatoes from the produce table.', 'Ask the refrigerator desk to hold the tomatoes.', 'Collect the chilled item from the refrigerator desk.'],
        answer: 1, explanation: '文中的 after choosing your other groceries 确定了顺序。先选西红柿等其他食品，再凭号码票到冷藏柜台领取。',
      },
    ],
  },
  {
    material: {
      title: 'Spring Seed Exchange',
      text: `Saturday at the Glasshouse, 10 a.m. to noon. Bring up to four envelopes of seeds to exchange. Write the plant name and harvest year on each envelope. The first half hour is for checking in contributions. At 10:30, contributors may choose one envelope for each one they brought. At 11:15, any envelopes still on the tables will be available free to all visitors, including those who did not bring seeds. Please leave seedlings and pots at home; the tables are set up for envelopes only.`,
    },
    questions: [
      {
        id: 'rx013', title: '种子交换会的信封标签', level: '基础', seconds: 50,
        prompt: 'What information belongs on a seed envelope?',
        choices: ['The plant name and the estimated planting date', 'The gardener’s name and address', 'The plant name and the year the seeds were harvested', 'The gardener’s name and the size of the pot'],
        answer: 2, explanation: '每个信封都要注明植物名称与种子采收年份。采收年份和预计播种日期是两个不同信息。',
      },
      {
        id: 'rx014', title: '未带种子的访客何时可领取', level: '基础', seconds: 50,
        prompt: 'When can visitors who brought no seeds first take leftover envelopes?',
        choices: ['At 10:00 a.m.', 'At 10:15 a.m.', 'At 10:30 a.m.', 'At 11:15 a.m.'],
        answer: 3, explanation: '十点半开始的是贡献者之间的交换，十一点十五才将剩余信封免费开放给所有访客。',
      },
      {
        id: 'rx015', title: '按贡献数量计算种子交换份额', level: '进阶', seconds: 60,
        prompt: 'A visitor checks in three properly labeled envelopes. How many may the visitor choose during the 10:30 exchange?',
        choices: ['Up to three', 'Up to four', 'Only one', 'None until 11:15'],
        answer: 0, explanation: '交换时每带一包可选一包，因此带三包最多可选三包。四包是允许带入的上限。',
      },
    ],
  },
  {
    material: {
      title: 'Poster Desk: Friday Orders',
      text: `To collect a poster on Friday, upload a print-ready PDF by 10 a.m. The desk will email a proof, a digital preview of your poster, by 11 a.m. Approve it by noon for collection after 3 p.m. Files that arrive late and proofs approved after noon go into Monday's queue. Use the order page to cancel a job before you approve the proof. Once you approve it, printing may start immediately and the charge cannot be refunded.`,
    },
    questions: [
      {
        id: 'rx016', title: '按时提交但错过海报确认期限', level: '进阶', seconds: 60,
        prompt: 'A PDF arrives at 9:40 a.m. on Friday, but the proof is approved at 12:20 p.m. What happens to the order?',
        choices: ['It is ready at 3 p.m. on Friday.', 'It moves to Monday’s queue.', 'It is printed immediately on Friday at an extra charge.', 'It is canceled automatically.'],
        answer: 1, explanation: '文件在十点前提交，但确认晚于中午。通知说明逾期确认的订单会进入周一的队列。',
      },
      {
        id: 'rx017', title: '印刷邮件中的校样含义', level: '基础', seconds: 50,
        prompt: 'What is the “proof” that the desk sends?',
        choices: ['A digital preview of the poster', 'A receipt for the printing charge', 'A numbered ticket for collection', 'A copy of the staff schedule'],
        answer: 0, explanation: 'proof 后面的 a digital preview of your poster 是同位语，直接把它解释为海报的电子校样。',
      },
      {
        id: 'rx018', title: '撤销尚未确认的海报订单', level: '基础', seconds: 50,
        prompt: 'How should a customer cancel an order whose proof has not been approved?',
        choices: ['Wait for a refund after printing.', 'Reply to the proof with a new file.', 'Cancel it on the order page.', 'Ask for the poster to be held until Monday.'],
        answer: 2, explanation: '确认校样前，可以使用订单页面取消。确认后就可能立即印刷，费用也无法退回。',
      },
    ],
  },
  {
    material: {
      title: 'Museum After Hours: Standby Entry',
      text: `All advance tickets for Friday's evening opening have been claimed. A standby list will open in the main lobby at 5:30 p.m. Put down your own name and stay within hearing distance. At 6:15 p.m. we will start admitting standby visitors in sign-up order as space allows. If you miss your name when it is called, you may sign up again at the end of the list. Children under twelve can attend with an adult but must each have their own place on the list.`,
    },
    questions: [
      {
        id: 'rx019', title: '博物馆夜场候补登记地点', level: '基础', seconds: 50,
        prompt: 'Where should a visitor go at 5:30 p.m. to join the standby list?',
        choices: ['To the galleries', 'To the ticket website', 'To the children’s room', 'To the main lobby'],
        answer: 3, explanation: '通知说明候补名单下午五点半在主大厅开放，想候补入场的访客要到那里登记。',
      },
      {
        id: 'rx020', title: '博物馆候补错过叫号后的规则', level: '进阶', seconds: 60,
        prompt: 'What may a visitor do after missing their name when it is called?',
        choices: ['Claim the original place as soon as they return.', 'Go straight in with the next person admitted.', 'Put their name down again after everyone already on the list.', 'Ask staff to call their name before the next visitor.'],
        answer: 2, explanation: '错过叫名后仍可登记，但只能排到名单末尾。end of the list 对应在所有已登记者后面。',
      },
      {
        id: 'rx021', title: '博物馆夜场儿童候补名额', level: '基础', seconds: 50,
        prompt: 'How many places on the list are needed for an adult and two ten-year-old children?',
        choices: ['One', 'Three', 'Two', 'Four'],
        answer: 1, explanation: '成人需要一个名额，两名十岁的儿童也各需要一个名额，合计三个。成人陪同不替代儿童自己的登记。',
      },
    ],
  },
  {
    material: {
      title: 'Student Club Grant Receipts',
      text: `From: Student Activities Office
Please attach an itemized receipt to each reimbursement request and write your event code on the request form. A card slip showing only the total is not enough. Purchases over $80 require approval before you buy; smaller purchases and purchases of exactly $80 do not. Submit your form within ten calendar days after the event, even if you bought supplies weeks earlier. When more than one member has paid for supplies, each member should submit a separate form for their own purchases.`,
    },
    questions: [
      {
        id: 'rx022', title: '社团经费报销凭证要求', level: '基础', seconds: 50,
        prompt: 'What should a member attach to a reimbursement request?',
        choices: ['A receipt that lists the items purchased', 'A payment slip that lists only the total', 'The event schedule with attendance figures', 'A copy of the event code by itself'],
        answer: 0, explanation: 'itemized receipt 是逐项列出所购物品的收据，只有总金额的刷卡单不符合要求。',
      },
      {
        id: 'rx023', title: '八十美元整的采购审批', level: '进阶', seconds: 60,
        prompt: 'A member plans to make one purchase costing exactly $80. What does the email say about advance approval?',
        choices: ['It is required for all purchases of at least $80.', 'It is unnecessary for a purchase of exactly $80.', 'It is required if the member pays with a card.', 'It is required if another member is also buying supplies.'],
        answer: 1, explanation: '只有超过八十美元的采购才需要事前审批，邮件还明确把正好八十美元排除在外。',
      },
      {
        id: 'rx024', title: '社团报销期限从哪天算起', level: '进阶', seconds: 60,
        prompt: 'What determines the filing deadline for supplies bought weeks ahead of an event?',
        choices: ['The date the supplies were purchased', 'The date the event code was assigned', 'The date the card charge appeared', 'The date the event took place'],
        answer: 3, explanation: '申请须在活动结束后十个日历日内提交。邮件特别说明，即使提前数周采购，截止时间也按活动日期算。',
      },
    ],
  },
  {
    material: {
      title: 'Saturday Park Survey',
      text: `Volunteers: meet at the west picnic shelter at 8:45 a.m. to collect a route card. The card shows two benches where you will count park users for ten minutes each. Write the counts on the card and return it to the shelter by 11 a.m. In light rain, we will survey only the paved loop; check your email for a revised route before leaving home. If the event is canceled because of a storm, we will use the same email list to offer a replacement date. Please count people without taking photographs.`,
    },
    questions: [
      {
        id: 'rx025', title: '公园客流调查的计数方法', level: '基础', seconds: 50,
        prompt: 'How long should volunteers count people at each assigned bench?',
        choices: ['Five minutes', 'Ten minutes', 'Twenty minutes', 'Until 11 a.m.'],
        answer: 1, explanation: 'ten minutes each 指在两张长椅处分别计数十分钟。十一点是交回路线卡的最后时间。',
      },
      {
        id: 'rx026', title: '小雨天的公园调查路线', level: '基础', seconds: 50,
        prompt: 'What should volunteers do before leaving home if it is raining lightly?',
        choices: ['Wait for a replacement date.', 'Print the original route card.', 'Check their email for a route change.', 'Go directly to one of the benches.'],
        answer: 2, explanation: '小雨时调查照常进行，但范围缩到铺装环道，出门前应查看邮件获取调整后的路线。',
      },
      {
        id: 'rx027', title: '公园调查卡需要带回哪里', level: '进阶', seconds: 60,
        prompt: 'Which action completes the volunteers’ reporting task?',
        choices: ['Taking the route card with the recorded counts back to the shelter', 'Leaving the completed route card on the second bench', 'Emailing photos of the park users to the organizers', 'Submitting a separate written report after 11 a.m.'],
        answer: 0, explanation: '志愿者要把人数写在路线卡上，并于十一点前把卡交回集合用的野餐棚。通知还要求计数时不拍照。',
      },
    ],
  },
  {
    material: {
      title: 'Repair Café Registration',
      text: `We can help with torn clothing, loose chair legs, and small items that run on replaceable batteries. Please leave anything that plugs into a wall outlet at home. Sign up for one 25-minute slot and tell us what you plan to bring. If an item needs a replacement part, bring the part with you. Our volunteers supply tools and will guide you through the work. If a repair takes longer than your slot, you can join the walk-in line once you have finished your appointment.`,
    },
    questions: [
      {
        id: 'rx028', title: '维修活动可接收的物品', level: '基础', seconds: 50,
        prompt: 'Which item is suitable to bring to the repair café?',
        choices: ['A toaster that plugs into an outlet', 'A corded desk lamp', 'A plug-in space heater', 'A jacket with a torn pocket'],
        answer: 3, explanation: '活动可协助修补破损衣物。其余三件都要接墙上插座，通知请参与者把这类物品留在家里。',
      },
      {
        id: 'rx029', title: '报名维修活动时需说明的内容', level: '基础', seconds: 50,
        prompt: 'What information should visitors give when they sign up?',
        choices: ['What they plan to bring for repair', 'How long they have owned the item', 'Which tools they already know how to use', 'Whether the item has been repaired before'],
        answer: 0, explanation: '通知要求选一个二十五分钟的时段，并说明打算带什么物品来修。',
      },
      {
        id: 'rx030', title: '维修预约时间用完后的安排', level: '进阶', seconds: 60,
        prompt: 'What option is available when a visitor needs more time after an appointment ends?',
        choices: ['Stay at the workbench until the repair is complete.', 'Reserve a second appointment before leaving the workbench.', 'Join the walk-in line after the appointment.', 'Leave the item for volunteers to finish later.'],
        answer: 2, explanation: '如果二十五分钟内无法完成，访客可以在预约结束后加入现场排队队伍。',
      },
    ],
  },
  {
    material: {
      title: 'First Time at Conversation Tables?',
      text: `Tuesday, 7–8 p.m., Room 204. At the welcome desk, choose a tag for the language you want to practice. If you would rather listen at first, ask for a gray tag; hosts will show you to a seat and wait for you to start speaking. At 7:30 you may switch tables if you like. The lift closest to the main doors is being serviced this week. To take a lift to Room 204, use the entrance on Willow Lane, where the second lift is operating.`,
    },
    questions: [
      {
        id: 'rx031', title: '语言交流活动的灰色标签', level: '基础', seconds: 50,
        prompt: 'Who should ask for a gray tag?',
        choices: ['A host starting a new table', 'A participant who wants to change rooms immediately', 'A visitor who would prefer to listen before speaking', 'A visitor who plans to practice several languages at once'],
        answer: 2, explanation: '灰色标签适合想先听一会儿的参与者。主持人会引导他们入座，等他们愿意时自行开口。',
      },
      {
        id: 'rx032', title: '语言交流活动何时可以换桌', level: '基础', seconds: 50,
        prompt: 'What may participants do at 7:30 p.m.?',
        choices: ['Collect a replacement tag from the lift lobby.', 'Move to another conversation table.', 'Sign up to host the next session.', 'Ask the staff to open a second room.'],
        answer: 1, explanation: '通知明确说七点半可自行换桌。may 和 if you like 都表明这是自愿安排。',
      },
      {
        id: 'rx033', title: '前往语言交流教室的可用电梯', level: '进阶', seconds: 60,
        prompt: 'Which entrance should a visitor use if they need a lift to Room 204?',
        choices: ['The entrance nearest the main lift', 'The main doors, after 7:30 p.m.', 'The entrance beside the welcome desk', 'The entrance on Willow Lane'],
        answer: 3, explanation: '靠近正门的电梯本周检修，柳树巷入口的另一部电梯正在运行，可以乘它到 204 室。',
      },
    ],
  },
  {
    material: {
      title: 'Observatory Open Night: Weather Plan',
      text: `Ticket holders should check in at the science center from 7:00 to 7:20 p.m. At 7:25, staff will decide whether the sky is clear enough for telescope viewing. If it is too cloudy, we will give a demonstration with projected images in the auditorium at 7:40. Your ticket covers either program. For telescope viewing, only visitors who check in by 7:20 may join the group on the roof. Late ticket holders may still attend the auditorium demonstration if it is taking place.`,
    },
    questions: [
      {
        id: 'rx034', title: '观星夜遇到多云的备选活动', level: '基础', seconds: 50,
        prompt: 'What will happen if clouds prevent telescope viewing?',
        choices: ['There will be an indoor demonstration using projected images.', 'Staff will move the telescope to the science center lobby.', 'Ticket holders must book a replacement night.', 'The roof program will begin at 7:40 p.m.'],
        answer: 0, explanation: '如果云层使望远镜观测无法进行，晚七点四十会在礼堂改用投影做演示。',
      },
      {
        id: 'rx035', title: '晴天到晚了能否上屋顶观星', level: '进阶', seconds: 60,
        prompt: 'A ticket holder arrives at 7:23 p.m. Staff later decide the sky is clear. What does the notice indicate?',
        choices: ['The visitor may join because the weather decision comes later.', 'The visitor may watch a demonstration before joining the roof group.', 'The visitor may join after checking in at the roof entrance.', 'The visitor has missed the check-in deadline for roof access.'],
        answer: 3, explanation: '上屋顶需要在七点二十前完成签到。七点二十五才决定是否观测，但这个决定时间不会延长签到期限。',
      },
      {
        id: 'rx036', title: '观星夜门票适用范围', level: '基础', seconds: 50,
        prompt: 'What is true about the tickets?',
        choices: ['They are valid only for telescope viewing.', 'They cover whichever of the two programs takes place.', 'They must be exchanged if the program moves indoors.', 'They include both programs on the same evening.'],
        answer: 1, explanation: 'Your ticket covers either program 表示无论当晚采用哪一种安排，原门票都有效。',
      },
    ],
  },
];

const academicSets = [
  {
    material: {
      title: 'Reading Pollen in Lake Sediments',
      text: `Pollen grains that fall into a lake can sink and become trapped in layers of sediment. In an undisturbed sequence, deeper layers were deposited before shallower ones. By taking a vertical sample and identifying pollen from several depths, researchers can reconstruct broad changes in vegetation near the lake. But the percentage of a pollen type in the sample is not a direct measure of how much land its source plants covered. Some plants release abundant pollen that travels readily in the wind, while others produce relatively little that reaches open water.

One way to interpret a pollen record is to compare it with plant remains preserved in the same layers. A seed or leaf fragment is often less easily carried over long distances than airborne pollen. If pollen from a tree becomes common at several depths and fragments of its leaves also start appearing, the two lines of evidence together make a stronger case that the tree was growing nearby.`,
    },
    questions: [
      {
        id: 'rx037', title: '湖底花粉能说明植被的哪些变化', level: '进阶', seconds: 85,
        prompt: 'Which statement best captures the main idea of the passage?',
        choices: ['Wind patterns can be reconstructed from the sizes of buried seeds.', 'Lake sediments usually preserve leaves from distant forests better than pollen.', 'Sediment pollen can reveal vegetation changes, and other plant remains can help interpret it.', 'Plant fragments are a more reliable way than depth to determine the age of sediment.'],
        answer: 2, explanation: '文章先说明花粉记录可以反映植被变化，再指出花粉比例的局限，最后解释叶片等残留物如何提供佐证。',
      },
      {
        id: 'rx038', title: '不同植物的花粉比例为何会失真', level: '基础', seconds: 70,
        prompt: 'Why might a plant with limited local coverage account for a large share of the pollen in a lake sample?',
        choices: ['It may release a great deal of pollen that travels easily.', 'Its leaves may be easier to recognize than its pollen.', 'It may grow only where the sediment is deep.', 'Its seeds may sink more slowly than other seeds.'],
        answer: 0, explanation: '有些植物花粉量大，且容易随风扩散，因此进入湖中的比例可能高于该植物在附近的实际覆盖比例。',
      },
      {
        id: 'rx039', title: '叶片碎片如何佐证树木曾在湖边生长', level: '进阶', seconds: 85,
        prompt: 'Why does the author point out that leaf fragments are less easily carried over long distances?',
        choices: ['To explain why they settle in older sediment than pollen does', 'To show that leaves can identify how the wind changed', 'To argue that leaf fragments preserve a more complete history of the lake', 'To explain why the fragments strengthen the evidence that the trees grew nearby'],
        answer: 3, explanation: '树叶碎片较难远距离传播，与同种树的花粉一起出现时，能让树木曾在湖附近生长的推断更有依据。',
      },
      {
        id: 'rx040', title: '根据未扰动的沉积层判断先后', level: '基础', seconds: 70,
        prompt: 'In the undisturbed sequence described in the passage, what can be concluded about a layer below another layer?',
        choices: ['It contains a greater variety of pollen.', 'It came from a period with stronger winds.', 'It was deposited earlier.', 'It contains fewer plant fragments.'],
        answer: 2, explanation: '第一段说，在未受扰动的序列中，较深沉积层形成在先，较浅沉积层形成在后。',
      },
    ],
  },
  {
    material: {
      title: 'When Street Noise Hides Birdsong',
      text: `Suppose researchers place identical sound recorders in two parks to compare how often a species of bird sings in the early morning. Their first count shows fewer identifiable songs at the park beside a busy road. One interpretation is that the birds there sing less. Another is that the traffic masks the song: the birds sing just as often, but some of their notes cannot be distinguished from the background sound.

To test the second possibility, the researchers place an identical speaker the same distance from each recorder and play the same set of songs at the same volume. They know exactly when each song is played, so they can count how many are identifiable in the resulting recordings. If fewer test songs can be identified at the noisy site, at least part of the original difference could be due to detection. Estimating the true difference in song frequency would then require a way to account for songs the recorders miss.`,
    },
    questions: [
      {
        id: 'rx041', title: '鸟鸣录音中 masks 的语境义', level: '基础', seconds: 70,
        prompt: 'The word “masks” in the passage is closest in meaning to:',
        choices: ['Imitates', 'Obscures', 'Interrupts', 'Amplifies'],
        answer: 1, explanation: '冒号后说明，鸟仍同样频繁地鸣叫，只是一些音符无法与背景声区分，因此 masks 意为掩盖。',
      },
      {
        id: 'rx042', title: '为何在两座公园播放相同鸟鸣', level: '进阶', seconds: 85,
        prompt: 'What is the main purpose of playing the same songs at both sites?',
        choices: ['To see whether recorded songs attract birds to a particular park', 'To determine if each bird changes its song in response to traffic', 'To measure the distance between the road and the birds', 'To compare how many songs can be detected when the sound source is held constant'],
        answer: 3, explanation: '两地播放同样的鸟鸣，并控制音量与距离，使研究者能在已知播放次数的情况下比较辨识率。',
      },
      {
        id: 'rx043', title: '两座公园鸟鸣研究最初要测什么', level: '基础', seconds: 70,
        prompt: 'Which feature of the birds’ behavior did the researchers originally want to measure?',
        choices: ['How often the birds sang', 'How long individual songs lasted', 'How loudly the birds sang', 'How far the birds traveled between songs'],
        answer: 0, explanation: '开头的 how often 表明研究者原本想比较两处的鸣唱频率。',
      },
      {
        id: 'rx044', title: '播放实验能支持怎样的鸟鸣结论', level: '进阶', seconds: 85,
        prompt: 'If fewer test songs are identifiable at the roadside park, what conclusion is warranted?',
        choices: ['The birds in both parks sing exactly the same number of songs.', 'The original count may underestimate singing at the roadside park.', 'The birds beside the road respond to traffic by singing more often.', 'The test reveals the exact difference in the birds’ actual singing rates.'],
        answer: 1, explanation: '播放次数相同却识别得更少，说明路边录音可能漏记了鸟鸣。实验并未据此确定两地真实鸣唱频率。',
      },
    ],
  },
  {
    material: {
      title: 'Dating Notes in the Margins',
      text: `Handwritten notes in the margins of an old printed book preserve evidence of how someone used it. Dating those notes, however, requires separating the production of the book from the acts of reading and writing that followed. An 1810 printing date tells a historian that an annotation on that printed page must have been made in 1810 or later. It leaves open whether the note was made that year or by a reader many decades afterward.

The text of a note may narrow the range. If a note comments on a public lecture held in 1836, it must have been written in 1836 or later. Clues outside the words can set a latest possible date. Suppose the last few letters of the note were sliced off when the pages were trimmed to fit a new cover. If a dated binder's bill identifies when that trimming took place, the bill provides evidence that the note was already there by that date.`,
    },
    questions: [
      {
        id: 'rx045', title: '印刷年份为页边批注提供什么界限', level: '基础', seconds: 70,
        prompt: 'What does the 1810 printing date establish about an annotation on the printed page?',
        choices: ['It was written during the same year.', 'It was made by the first owner of the book.', 'It was added before the book was first bound.', 'It could not have been written before 1810.'],
        answer: 3, explanation: '批注写在已经印好的书页上，因此一八一〇是可确定的最早年份，实际写作时间可能更晚。',
      },
      {
        id: 'rx046', title: '被裁掉的字母与批注时间上限', level: '进阶', seconds: 85,
        prompt: 'Why can the dated binder’s bill help establish a latest possible date for the note?',
        choices: ['It gives the year in which the book was first printed.', 'It names the person responsible for the note.', 'The note already existed when the page edge was cut.', 'The note mentions the amount recorded on the bill.'],
        answer: 2, explanation: '重新装订时裁掉了批注末尾的字母，说明批注先于裁边存在。账单若能确定裁边日期，就能为批注定出时间上限。',
      },
      {
        id: 'rx047', title: '用讲座和装订记录缩小批注年代', level: '进阶', seconds: 85,
        prompt: 'A note discusses the 1836 lecture, and part of the same note was cut off during trimming documented in 1842. Which range fits both clues?',
        choices: ['1836 through 1842', '1810 through 1835', '1810 through 1836 only', '1843 or later'],
        answer: 0, explanation: '批注谈及一八三六年的讲座，所以最早在该年写成。它又在一八四二年裁书时已存在，两个线索合起来限定了范围。',
      },
      {
        id: 'rx048', title: '页边批注文章的行文安排', level: '进阶', seconds: 85,
        prompt: 'How does the second paragraph relate to the first?',
        choices: ['It shows how further evidence can narrow the broad date range implied by the printing date.', 'It challenges the claim that printed books can provide information about their readers.', 'It explains the process originally used to print the book discussed in the first paragraph.', 'It shifts from the dates of written notes to determining how long a book took to manufacture.'],
        answer: 0, explanation: '第一段用印刷年确定一个宽泛的时间下限，第二段再用批注内容和装订痕迹说明怎样缩小日期范围。',
      },
    ],
  },
  {
    material: {
      title: 'The Narrowest Point on a Walking Route',
      text: `After a concert, visitors leaving a park follow a broad path that narrows at a footbridge. A queue forms before the bridge, even though the path beyond it is nearly empty. The size of the crowd matters, but so does the rate at which people reach the bridge. If people arrive faster than they can cross, those who cannot cross immediately accumulate on the approach. Once the arrival rate drops below the crossing rate, the queue can shrink even while new people are still arriving.

Widening the approach path may give people more room to stand, but it will not by itself allow more people to cross per minute. If the bridge is widened, the old queue may disappear. Planners must nevertheless look farther along the route: a narrow exit gate beyond the bridge might then receive people faster than it can let them through. A change at one point can move a queue without eliminating it.`,
    },
    questions: [
      {
        id: 'rx049', title: '人还在到达时桥前队伍为何能缩短', level: '进阶', seconds: 85,
        prompt: 'Under which condition can an existing line before the bridge become shorter while people continue to arrive?',
        choices: ['The arrival rate and crossing rate are equal.', 'People cross faster than new people arrive.', 'The path beyond the bridge is empty.', 'The arrival rate rises above the crossing rate.'],
        answer: 1, explanation: '只要单位时间内过桥的人多于新到的人，队伍中的总人数就会减少，即使仍有人陆续加入。',
      },
      {
        id: 'rx050', title: '桥前空地变宽对通行量的影响', level: '基础', seconds: 70,
        prompt: 'What may widening the approach path accomplish, according to the passage?',
        choices: ['It can make the bridge itself wider.', 'It can increase the number of people crossing per minute.', 'It can make the downstream gate unnecessary.', 'It can give waiting people more space.'],
        answer: 3, explanation: '加宽桥前的路可能为等候者提供更多站立空间。每分钟过桥人数仍受桥本身的通过能力限制。',
      },
      {
        id: 'rx051', title: '桥拓宽后为何还要检查出口闸门', level: '进阶', seconds: 85,
        prompt: 'Why does the author mention the exit gate?',
        choices: ['To explain why a queue initially forms on the bridge itself', 'To show that visitors can take an alternate path out of the park', 'To illustrate how a queue may form elsewhere after a bottleneck is widened', 'To give a way to count how many people attended the concert'],
        answer: 2, explanation: '桥拓宽后，闸门可能接收到超过自身通行能力的人流。作者用这个例子说明拥堵位置可能转移。',
      },
      {
        id: 'rx052', title: '桥前排队段落中的 accumulate', level: '基础', seconds: 70,
        prompt: 'The word “accumulate” is closest in meaning to:',
        choices: ['Turn back', 'Build up', 'Spread out', 'Pass through'],
        answer: 1, explanation: '到达速度超过通行速度时，暂时无法过桥的人会不断聚集，accumulate 在这里表示积聚。',
      },
    ],
  },
  {
    material: {
      title: 'How a Sand Dune Moves',
      text: `In a place where winds usually blow from one direction, a sand dune can change its position without changing its overall shape very much. Wind pushes grains up the gently sloping side that faces it. As grains pass over the crest, they enter a more sheltered zone and may settle on the steeper slope. When too much sand builds up there, a thin layer slides down under gravity. Repeated many times, this process removes material from one side and adds it to the other, shifting the dune in the direction of the prevailing wind.

The movement becomes clear when researchers compare photographs taken months apart using a fixed feature, such as a large rock, as a reference. Measuring only the height of the crest would offer little evidence of movement if the dune kept roughly the same profile. The horizontal position of the crest relative to the rock is a better indicator in that case.`,
    },
    questions: [
      {
        id: 'rx053', title: '沙丘背风坡表层滑落的原因', level: '基础', seconds: 70,
        prompt: 'What causes a thin layer of sand to slide down the steeper slope?',
        choices: ['Gravity acts on the sand that has built up there.', 'Winds blow directly against the steep slope.', 'Sand is removed from the bottom by water.', 'The crest loses height before any grains reach it.'],
        answer: 0, explanation: '沙粒越过丘顶，在较陡的背风坡堆积。堆积过多时，薄薄的一层在重力作用下滑落。',
      },
      {
        id: 'rx054', title: '沙丘移动方向与盛行风的关系', level: '基础', seconds: 70,
        prompt: 'In which direction does the dune described in the first paragraph shift?',
        choices: ['Toward the direction from which the wind comes', 'In a direction unrelated to the wind', 'In the same direction in which the wind usually blows', 'Sideways across the wind’s usual path'],
        answer: 2, explanation: '迎风坡失去的沙粒积到另一侧，沙丘因而顺着盛行风吹去的方向移动。',
      },
      {
        id: 'rx055', title: '为什么用岩石作沙丘位移的参照', level: '进阶', seconds: 85,
        prompt: 'What role does the rock play in the photographic comparison?',
        choices: ['It shows how much sand has built up along the steep slope.', 'It gives researchers a fixed point for measuring a change in the crest’s location.', 'It prevents the crest from changing its position between photographs.', 'It indicates how fast the wind was blowing during each photograph.'],
        answer: 1, explanation: '岩石位置固定，用它作参照可以比较两张照片中丘顶的水平位置，判断沙丘是否移动。',
      },
      {
        id: 'rx056', title: '沙丘高度测量为何会漏掉水平位移', level: '进阶', seconds: 85,
        prompt: 'What limitation of measuring only crest height does the passage identify?',
        choices: ['Crest height can be measured only when there is no wind.', 'Crest height always increases after the dune moves.', 'A taller crest prevents sand from sliding down the steep side.', 'The crest can shift horizontally while remaining about the same height.'],
        answer: 3, explanation: '沙丘的轮廓和高度大致不变时，整体仍可能向前移动。因此只测高度无法发现这种水平位置变化。',
      },
    ],
  },
  {
    material: {
      title: 'Buffering Humidity in a Display Case',
      text: `Wooden artifacts can absorb moisture from humid air and release it into drier air. Repeated changes can make the wood swell and shrink, putting stress on joints and painted surfaces. A museum can reduce brief swings inside a display case by placing a conditioned moisture-absorbing material in a hidden compartment that shares air with the artifact. When the air grows more humid, the material takes up some moisture. When the air dries, the material releases some of its stored moisture.

This passive system has limits. If a case constantly admits humid air from the gallery, the material will gradually take up as much moisture as it can hold under those conditions. After that, the case will remain humid until something changes. A museum may therefore improve the case seal and replace or recondition the material as needed. The aim is to keep humidity within a suitable range, since air that is consistently too dry can also harm wood.`,
    },
    questions: [
      {
        id: 'rx057', title: '展柜湿度缓冲材料如何平抑波动', level: '基础', seconds: 70,
        prompt: 'What does the material in the hidden compartment do when case air becomes drier?',
        choices: ['It blocks air from reaching the object.', 'It draws additional moisture out of the wood.', 'It removes moisture from the gallery.', 'It releases some moisture it has stored.'],
        answer: 3, explanation: '第一段说明，潮湿时材料吸收水分，空气变干时则释放一部分此前储存的水分。',
      },
      {
        id: 'rx058', title: '展柜持续漏入潮湿空气会怎样', level: '进阶', seconds: 85,
        prompt: 'What happens if humid air continually leaks into the display case?',
        choices: ['The wood stops exchanging moisture with the air.', 'The material eventually reaches the amount of moisture it can hold under those conditions.', 'The material begins to lower humidity in the entire gallery.', 'The painted surfaces prevent moisture from entering the case.'],
        answer: 1, explanation: '持续漏入湿空气时，材料会逐步达到在该条件下的吸湿容量，随后无法继续缓解柜内的高湿状态。',
      },
      {
        id: 'rx059', title: '木质文物为何也要避免过度干燥', level: '进阶', seconds: 85,
        prompt: 'Why does the author mention that consistently dry air can harm wood?',
        choices: ['To show that a compartment should be kept separate from the air around the object', 'To argue that museums should let air from the gallery flow into the case', 'To explain why the goal is a suitable humidity range rather than the lowest possible humidity', 'To suggest that short swings in humidity are harmless when the air is dry'],
        answer: 2, explanation: '过干也会伤害木材，因此保护目标是把湿度维持在合适的区间。',
      },
      {
        id: 'rx060', title: '湿度来回变化怎样损伤木质文物', level: '基础', seconds: 70,
        prompt: 'How can repeated changes in humidity affect a wooden artifact?',
        choices: ['They can cause the wood to expand and contract, stressing painted surfaces and joints.', 'They can make the artifact retain its original size even when it absorbs water.', 'They can make the wood hold a fixed amount of moisture all year.', 'They can stop air from circulating around the painted parts.'],
        answer: 0, explanation: '木材吸湿会膨胀，失湿会收缩。反复胀缩会给接缝和涂漆表面施加应力。',
      },
    ],
  },
  {
    material: {
      title: 'Sharing Water Along a Canal',
      text: `Consider a canal serving farms one after another. Farmers near the inlet can withdraw water before it reaches farms at the far end. If everyone opens a gate whenever convenient, a shortage at the far end can occur even when there is enough water over the course of a week. The problem is partly one of timing: several farms may make large withdrawals on the same day.

One village responds with a rotation. On the first day of a cycle, the farms farthest from the inlet have the first turn, and upstream gates stay closed until that turn ends. Later turns go to the remaining farms. Each turn is measured in hours, a rule that is simple to observe. But equal hours do not guarantee equal amounts of water. When the flow is slow on one day, a farm may receive less in the same number of hours than another receives on a day with strong flow. A separate rule for low-flow periods may therefore be needed.`,
    },
    questions: [
      {
        id: 'rx061', title: '一周总水量够用时为何仍会缺水', level: '进阶', seconds: 85,
        prompt: 'How can the farms farthest from the inlet experience a shortage in a week with enough water overall?',
        choices: ['The rotation gives every farm exactly the same volume.', 'The farthest farms must keep their gates closed for the entire week.', 'Several upstream farms may take a great deal of water on the same day.', 'Water at the inlet can be withdrawn only on days with strong flow.'],
        answer: 2, explanation: '上游农场在同一天集中大量取水，下游当时就可能缺水，即使全周合计供水量足够。',
      },
      {
        id: 'rx062', title: '轮灌制度中上游闸门何时关闭', level: '基础', seconds: 70,
        prompt: 'What happens to upstream gates during the first turn of a rotation cycle?',
        choices: ['They stay closed until the farthest farms finish their turn.', 'They remain open until the farthest farms open their own gates.', 'They are opened whenever the flow slows down.', 'They are checked only when the cycle is over.'],
        answer: 0, explanation: '轮灌周期的首个时段优先给离进水口最远的农场。该时段结束前，上游闸门保持关闭。',
      },
      {
        id: 'rx063', title: '相同轮灌时长为何不代表相同水量', level: '基础', seconds: 70,
        prompt: 'According to the passage, why could two farms with turns of equal length receive different amounts of water?',
        choices: ['A farm’s turn is measured from the time water reaches its fields.', 'The farmers may report the time in different units.', 'The village allocates water by farm size during each turn.', 'The flow rate can differ on the days of the two turns.'],
        answer: 3, explanation: '水流快慢随日期变化。同样的小时数内，流速较慢的一天供水量可能更小。',
      },
      {
        id: 'rx064', title: '轮灌段落最后一句的作用', level: '进阶', seconds: 85,
        prompt: 'What does the last sentence contribute to the passage?',
        choices: ['A reason for abandoning the canal during most of the year', 'A possible response to an issue that the rotation does not resolve', 'A claim that farms near the inlet receive too little water during every cycle', 'A description of how farmers already measure the volume of their withdrawals'],
        answer: 1, explanation: '轮灌安排分配的是时长，遇到低流量仍可能出现供水差异。末句提出可针对这种情况另设规则。',
      },
    ],
  },
  {
    material: {
      title: 'The Timing of Recall Practice',
      text: `A teacher wants to know whether the interval between practice sessions affects how long students remember unfamiliar terms. She gives two groups the same initial lesson and asks them to recall each term twice without looking at their notes. One group completes both recall attempts on Tuesday. The other completes one on Tuesday and the other the following Monday. The number of attempts and the total time permitted for recall are the same.

If the teacher tests both groups on the Friday after that Monday, the group that spaced its practice has also had a more recent final practice session. A higher score for that group can have more than one explanation. To examine retention after a comparable delay, the teacher could test each group exactly one week after its final practice session. The groups would take their tests on different dates, but the time elapsed since the last practice would be equal.`,
    },
    questions: [
      {
        id: 'rx065', title: '两组记忆提取练习的不同之处', level: '基础', seconds: 70,
        prompt: 'Which feature of recall practice did the teacher vary between groups?',
        choices: ['The number of attempts to recall each term', 'The interval between the two recall attempts', 'The total time allowed for recall', 'The set of terms used in the initial lesson'],
        answer: 1, explanation: '两组学习同样内容，练习次数及允许使用的总时长相同。变化的是两次提取练习之间的时间间隔。',
      },
      {
        id: 'rx066', title: '同一天测验为何难以归因于间隔练习', level: '进阶', seconds: 85,
        prompt: 'Why would a higher Friday score for the spaced-practice group be difficult to interpret?',
        choices: ['That group also had less time between its last practice and the test.', 'The group had more attempts to practice each term.', 'The teacher gave that group a different set of terms on Monday.', 'The Friday test would measure recognition instead of recall.'],
        answer: 0, explanation: '分散练习组周一才完成最后一次练习，距离周五测验更近。成绩差异也可能来自这个更短的间隔。',
      },
      {
        id: 'rx067', title: '匹配末次练习后延迟的测验安排', level: '进阶', seconds: 85,
        prompt: 'Which plan would match the delay from final practice to testing in the two groups?',
        choices: ['Test both groups one week after the initial lesson.', 'Test both groups on the Friday after the Monday practice.', 'Test each group one week after its own last practice session.', 'Test each group one week after its first recall attempt.'],
        answer: 2, explanation: '从各组自己的最后一次练习起算一周，能让两组的练习后延迟一致，即使实际测验日期不同。',
      },
      {
        id: 'rx068', title: '记忆实验段落中的 elapsed', level: '基础', seconds: 70,
        prompt: 'The word “elapsed” in the passage is closest in meaning to:',
        choices: ['Scheduled', 'Saved', 'Required', 'Passed'],
        answer: 3, explanation: 'the time elapsed since the last practice 指从上一次练习到测验所经过的时间，elapsed 在此意为过去了。',
      },
    ],
  },
  {
    material: {
      title: 'Two Ways of Measuring Urban Heat',
      text: `A thermal image of a city shows how hot exposed surfaces are. On a sunny afternoon, an unshaded parking lot can show up as much warmer than the crown of a nearby tree. That contrast helps planners locate surfaces that might benefit from shade, but the image does not directly report the temperature of the air people breathe. It may also show the tree crown instead of the ground beneath it.

To study air temperature at pedestrian height, researchers can carry shielded thermometers along several streets. The shield keeps direct sunlight from heating the instrument while allowing air to move past it. Researchers must also consider time: if they measure the first street early in the morning and the last street at noon, part of any difference may reflect citywide warming during those hours. Measuring the streets at the same times with several instruments would make spatial comparisons easier. The image and the walking measurements answer related questions about heat, but they sample different things.`,
    },
    questions: [
      {
        id: 'rx069', title: '城市热成像直接测量的对象', level: '基础', seconds: 70,
        prompt: 'What do the temperatures in the thermal image represent?',
        choices: ['The temperatures of exposed surfaces', 'The air temperature at pedestrian height', 'The temperatures of tree roots', 'The average air temperature over an entire day'],
        answer: 0, explanation: '第一句指出热图显示裸露表面的温度。图上可能显示树冠，而行人高度的气温要用其他仪器测量。',
      },
      {
        id: 'rx070', title: '街道气温测量为何使用防辐射罩', level: '基础', seconds: 70,
        prompt: 'What does the shield around the thermometer do?',
        choices: ['It prevents surrounding air from entering the instrument.', 'It keeps the instrument at the same temperature on every street.', 'It makes the device detect the temperature of the ground.', 'It protects the instrument from direct sunlight while letting air reach it.'],
        answer: 3, explanation: '防辐射罩挡住直射阳光，以免阳光直接加热仪器，同时允许空气流经仪器。',
      },
      {
        id: 'rx071', title: '同步采集气温如何改善街道比较', level: '进阶', seconds: 85,
        prompt: 'Why would measuring several streets at the same time improve the comparison?',
        choices: ['It would let the researchers see through tree crowns.', 'It would ensure that each street receives equal shade.', 'It would make all street surfaces the same temperature.', 'It would reduce the effect of warming over the course of the day on the results.'],
        answer: 3, explanation: '若各条街测量时间不同，整座城市随时间升温也会造成读数差异。同步测量可减少这个因素的影响。',
      },
      {
        id: 'rx072', title: '热图与行人高度气温各反映什么', level: '进阶', seconds: 85,
        prompt: 'What distinction does the passage as a whole emphasize?',
        choices: ['Measurements taken at noon are consistently more accurate than those taken earlier.', 'Exposed pavement and tree crowns are the only surfaces relevant to city planning.', 'Surface imagery and pedestrian-level air measurements describe different aspects of urban heat.', 'Mobile thermometers mainly help researchers find the hottest surfaces.'],
        answer: 2, explanation: '第一段讲热图测表面温度，第二段讲步行测量如何取得行人高度的气温，两种方法描述的是城市热环境的不同方面。',
      },
    ],
  },
  {
    material: {
      title: 'How Floating Seeds Find Ground',
      text: `During a flood, a river can transport seeds away from the plants that produced them. A seed that floats for a long time may travel farther than one that quickly sinks, but distance alone does not determine whether it will become a new plant. To grow, a seed must eventually be left in a place that provides suitable conditions. A seed washed into deep, fast-moving water may travel a great distance without ever reaching such a place.

When floodwaters spread across low ground, grass and fallen branches can slow the flow and trap floating material. As the water recedes, seeds caught there may be left on moist soil. This process can create a narrow strip of seedlings where the water briefly reached. Still, a count of seedlings shows only which seeds arrived and survived long enough to grow. To learn what reached the site initially, a researcher could place small collection nets there during the flood and identify the seeds recovered afterward.`,
    },
    questions: [
      {
        id: 'rx073', title: '漂得远的种子为什么未必能长成植物', level: '基础', seconds: 70,
        prompt: 'Why does floating a long distance fail to guarantee that a seed will grow?',
        choices: ['Every floating seed loses its ability to grow after a fixed time.', 'The seed may never be deposited in conditions that allow it to grow.', 'A floating seed cannot become caught by objects on flooded ground.', 'Seeds can grow only directly beside their source plants.'],
        answer: 1, explanation: '种子还必须被留在适合生长的地方。长距离漂浮本身无法保证它停在这样的环境中。',
      },
      {
        id: 'rx074', title: '洪水退去后草与树枝旁为何有种子', level: '基础', seconds: 70,
        prompt: 'What do grass and fallen branches do during a flood, according to the passage?',
        choices: ['They cause seeds to sink as soon as water reaches the riverbank.', 'They carry seeds out of the floodwater and into deep channels.', 'They slow the water and catch material floating in it.', 'They dry out the soil before the water recedes.'],
        answer: 2, explanation: '草和落枝让漫上低地的水流减慢，并截留漂浮物。水位回落后，被截留的种子可能留在湿土上。',
      },
      {
        id: 'rx075', title: '幼苗数量为何无法代表所有到达的种子', level: '进阶', seconds: 85,
        prompt: 'What can a seedling count fail to record?',
        choices: ['Seeds that reached the site but did not grow there', 'The positions of the seedlings visible at the site', 'Whether any seeds grew at the site', 'The number of seedlings growing within a marked strip'],
        answer: 0, explanation: '幼苗统计只能涵盖到达且成功生长的种子。已经抵达却未萌发或未存活的种子不会出现在计数里。',
      },
      {
        id: 'rx076', title: '河水退去语境中的 recedes', level: '基础', seconds: 70,
        prompt: 'The word “recedes” in the passage is closest in meaning to:',
        choices: ['Speeds up', 'Draws back', 'Clouds over', 'Spreads out'],
        answer: 1, explanation: '下文说水过后种子留在湿土上，表明此处的 recedes 指洪水消退、水位回落。',
      },
    ],
  },
  {
    material: {
      title: 'Why Small Maps Leave Things Out',
      text: `A map covering an entire region on one page has less room for local detail than a map of a single neighborhood on a page of the same size. If a designer simply shrinks the neighborhood symbols in proportion, many become hard to see. If the symbols stay large, nearby features run into one another. To make the regional map readable, the designer may omit minor roads, smooth the bends of a river, or use a single symbol for a cluster of buildings.

Which changes make sense depends on the intended use of the map. A map for cyclists may preserve a narrow bridge that lets riders cross a river while dropping the outlines of nearby buildings. A map for locating historic houses might keep those outlines and leave out the bridge. Evaluating either map calls for asking whether it preserves the information its readers need. The total number of features shown is a poor measure of how well the map serves its purpose.`,
    },
    questions: [
      {
        id: 'rx077', title: '在区域地图上等比例缩小符号的后果', level: '基础', seconds: 70,
        prompt: 'What may happen if the designer shrinks every neighborhood symbol in proportion?',
        choices: ['The map will need a larger page than before.', 'A river will appear to have more bends than it does.', 'Important symbols will take up extra space.', 'Many symbols will become difficult to see.'],
        answer: 3, explanation: '第一段说明，符号按比例缩小会让许多符号看不清。若维持较大尺寸，则可能出现特征相互挤压的另一种问题。',
      },
      {
        id: 'rx078', title: '窄桥与历史建筑的例子说明什么', level: '进阶', seconds: 85,
        prompt: 'Why does the author compare a cycling map with a map of historic houses?',
        choices: ['To show that a map’s audience and purpose determine which features matter', 'To show that both maps need the same amount of detail about river crossings', 'To explain why building symbols are easier to see than symbols for bridges', 'To identify which maps normally cover the largest geographic area'],
        answer: 0, explanation: '骑行者需要知道如何过河，寻找古宅的人需要建筑位置。地图用途不同，值得保留的特征也不同。',
      },
      {
        id: 'rx079', title: '区域地图怎样简化单个地物的形状', level: '进阶', seconds: 85,
        prompt: 'Which change simplifies the shape of a feature while still showing that individual feature on the map?',
        choices: ['Leaving out a narrow bridge', 'Smoothing the bends of a river', 'Removing the outlines of buildings', 'Using one symbol for a whole group of buildings'],
        answer: 1, explanation: '把河道的弯曲画得平缓一些，简化的是形状，地图上仍能看见这条河。其他做法会省略地物或把多个地物合并为一个符号。',
      },
      {
        id: 'rx080', title: '区域地图文章中 those outlines 指什么', level: '基础', seconds: 70,
        prompt: 'What does “those outlines” in the second paragraph refer to?',
        choices: ['The edges of the regional page', 'The shapes of the river bends', 'The outlines of buildings near the bridge', 'The markings for a narrow crossing'],
        answer: 2, explanation: '上一句说骑行地图会舍去附近建筑的轮廓，those outlines 回指这些建筑轮廓。',
      },
    ],
  },
];

const clozeQuestions = [
  {
    id: 'rx081', title: '步行过街的交通标识', level: '基础', seconds: 35,
    material: {
      title: 'Crossing on Market Street',
      text: 'Please use the marked pedes_____ crossing by the pharmacy. The crossing outside the bakery is closed, so people on foot should walk one block east before crossing the street.',
    },
    accepted: ['pedestrian'], explanation: '后文的 people on foot 指步行的人。pedestrian crossing 是指供行人过街的斑马线或过街通道。',
  },
  {
    id: 'rx082', title: '以阻隔热传递减少房间热量流失', level: '进阶', seconds: 45,
    material: {
      title: 'Keeping Heat Indoors',
      text: 'The top floor cools quickly on winter nights because heat passes through the roof. Adding a layer of insul_____ above the ceiling slows that transfer and helps the rooms stay warm.',
    },
    accepted: ['insulation'], explanation: '这个材料层减缓热量经屋顶传出。a layer of 后接名词 insulation，表示保温材料。',
  },
  {
    id: 'rx083', title: '野餐前的沙拉冷藏要求', level: '基础', seconds: 35,
    material: {
      title: 'Kitchen Note for the Picnic',
      text: 'Leave the salad in the cooler until lunch. It should be kept refrige_____ until it is served, so place fresh ice packs around the container if the old ones have melted.',
    },
    accepted: ['refrigerated'], explanation: '冰袋替换说明沙拉上桌前要持续冷藏。kept refrigerated 表示一直保持冷藏状态。',
  },
  {
    id: 'rx084', title: '报销材料分成两个文件夹', level: '基础', seconds: 35,
    material: {
      title: 'Sorting Office Receipts',
      text: 'Keep the travel receipts and meal receipts in sepa____ folders. Put train and bus tickets in the first folder and restaurant bills in the second.',
    },
    accepted: ['separate'], explanation: '下句把车票放第一份、餐费账单放第二份，说明使用彼此分开的文件夹。separate 在这里修饰 folders。',
  },
  {
    id: 'rx085', title: '按原话记录访谈的文字稿', level: '进阶', seconds: 45,
    material: {
      title: 'Documenting an Interview',
      text: 'The historian listened to the recording and typed out the entire conversation word for word. The resulting transc____ includes each question and every reply in the order they were spoken.',
    },
    accepted: ['transcript'], explanation: 'word for word 说明这是逐字记录。完整单词 transcript 指访谈录音转写后的文字稿。',
  },
  {
    id: 'rx086', title: '能让水穿过的地面材料', level: '进阶', seconds: 45,
    material: {
      title: 'Paving That Lets Water Through',
      text: 'Rain runs off a solid concrete path, but it can pass through the small openings in this type of paving. Because water can move through it, the material is described as permea___.',
    },
    accepted: ['permeable'], explanation: '水可穿过材料的小孔。形容词 permeable 表示可渗透的，在这里作表语。',
  },
  {
    id: 'rx087', title: '临时还书箱的使用期限', level: '基础', seconds: 35,
    material: {
      title: 'Book Returns During Repairs',
      text: 'Use the return box beside the side door while the entrance is being repaired. This is a temp_____ arrangement that will end as soon as the main entrance reopens.',
    },
    accepted: ['temporary'], explanation: '正门一重新开放安排就结束，可知这是临时安排。temporary 作形容词修饰 arrangement。',
  },
  {
    id: 'rx088', title: '冷玻璃外侧形成水珠的过程', level: '进阶', seconds: 45,
    material: {
      title: 'Drops on the Outside of a Glass',
      text: 'After an iced drink sits for a few minutes, drops form on the outside of the glass. Water vapor in the nearby air cools and becomes liquid on the glass. This change is called conden______.',
    },
    accepted: ['condensation'], explanation: '空气中的水蒸气冷却变为液态水，这个过程叫 condensation，即凝结。',
  },
  {
    id: 'rx089', title: '公寓访客应由谁代签钥匙', level: '基础', seconds: 35,
    material: {
      title: 'Borrowing the Common Room Key',
      text: 'Visitors cannot sign out the common room key on their own. A resi____ of the building must sign for the key and return it to the front desk after the visit.',
    },
    accepted: ['resident'], explanation: '访客无法自行借钥匙，必须由楼里的住户签领。冠词 A 后接单数名词 resident。',
  },
  {
    id: 'rx090', title: '研究结果与预期不一致的表达', level: '进阶', seconds: 45,
    material: {
      title: 'Testing a Prediction',
      text: 'The model predicted that more light would increase the rate of growth, but the plants grew more slowly under brighter light. These observations contra____ the prediction instead of supporting it.',
    },
    accepted: ['contradict'], explanation: '模型预测增长更快，观察结果却是增长更慢，二者相矛盾。主语 observations 为复数，动词用原形 contradict。',
  },
  {
    id: 'rx091', title: '取消活动后的购票款退还', level: '基础', seconds: 35,
    material: {
      title: 'Canceled Screening',
      text: 'The screening has been canceled because the projector needs repair. If you paid by card, a ref___ for the full ticket price will appear on your card statement within a week.',
    },
    accepted: ['refund'], explanation: '活动取消后，整笔票款会退回付款卡。refund 是名词，表示退款。',
  },
  {
    id: 'rx092', title: '按先后日期整理档案信件', level: '进阶', seconds: 45,
    material: {
      title: 'Filing a Collection of Letters',
      text: 'The archivist arranges the letters in chronol______ order, starting with the earliest date and ending with the latest. Letters from the same month are ordered by day.',
    },
    accepted: ['chronological'], explanation: '从最早排到最晚，同月再按日排序，采用的是 chronological order，即时间顺序。',
  },
  {
    id: 'rx093', title: '可提到不同房间使用的投影仪', level: '基础', seconds: 35,
    material: {
      title: 'Presentations in Different Studios',
      text: 'We chose a port____ projector because our group meets in a different studio every week. It is light enough for one person to carry in its case.',
    },
    accepted: ['portable'], explanation: '设备要随小组在不同工作室之间移动，而且一人就能提走。portable 表示便于携带的。',
  },
  {
    id: 'rx094', title: '露天水盘失去液态水的过程', level: '进阶', seconds: 45,
    material: {
      title: 'Water in an Open Pan',
      text: 'A shallow pan held less water at sunset than at noon, even though it had no leak. The loss was due to evapor_____, as some of the liquid entered the air as water vapor.',
    },
    accepted: ['evaporation'], explanation: '水盘不漏水，水量减少是因为部分液态水进入空气成为水蒸气。evaporation 是名词，指蒸发。',
  },
  {
    id: 'rx095', title: '夜间交通补助的申请资格', level: '基础', seconds: 35,
    material: {
      title: 'Evening Travel Vouchers',
      text: 'Volunteers are elig____ for a travel voucher if their shift ends after the last bus. If your shift ends earlier and buses are still running, you cannot claim a voucher.',
    },
    accepted: ['eligible'], explanation: '只有下班时已经没有公交车的志愿者才能申领。be eligible for 表示具备获得某项福利的资格。',
  },
  {
    id: 'rx096', title: '剪纸图案的镜像对称', level: '进阶', seconds: 45,
    material: {
      title: 'A Folded Paper Design',
      text: 'When the paper pattern is folded along its center line, every point on one half meets its mirror point on the other. The two matching halves show reflection symm____.',
    },
    accepted: ['symmetry'], explanation: '沿中线折叠后每个点与另一侧的镜像点重合，说明图案具有反射对称性。reflection symmetry 是相应术语。',
  },
  {
    id: 'rx097', title: '会议结束后拔掉展示设备电源', level: '基础', seconds: 35,
    material: {
      title: 'Closing the Meeting Room',
      text: 'After your meeting, unpl__ the display by removing its power cord from the wall socket. Coil the loose cord and leave it on the cart for the next group.',
    },
    accepted: ['unplug'], explanation: 'removing its power cord from the wall socket 直接解释了动作。unplug 表示从插座拔掉设备的插头。',
  },
  {
    id: 'rx098', title: '把设备成本分摊到使用年限', level: '进阶', seconds: 45,
    material: {
      title: 'Accounting for a Printing Press',
      text: 'For an accounting exercise, students spread the cost of a printing press over its expected years of use. The entry for depre_______ records part of the press’s cost as an expense each year.',
    },
    accepted: ['depreciation'], explanation: '固定资产成本在预计使用年限内分期计入费用，这项会计处理叫 depreciation，即折旧。',
  },
  {
    id: 'rx099', title: '包裹标签上清楚可辨的地址', level: '基础', seconds: 35,
    material: {
      title: 'Address Labels for Parcels',
      text: 'Use dark ink and print each letter clearly. The address must be leg____ so that a delivery worker can read it at a glance.',
    },
    accepted: ['legible'], explanation: '工作人员应能一眼看清地址。legible 专指字迹或印刷文字清楚易读。',
  },
  {
    id: 'rx100', title: '用相同步骤复现实验发现', level: '进阶', seconds: 45,
    material: {
      title: 'Checking a Published Finding',
      text: 'A second team uses the same procedure on a new sample to see whether it obtains the same result. The team is attempting to repli____ the original finding.',
    },
    accepted: ['replicate'], explanation: '第二个团队照同样的程序测试新样本，以检验能否得到相同结果。replicate the finding 表示复现实验发现。',
  },
  {
    id: 'rx101', title: '指明签到处紧邻的储物房', level: '基础', seconds: 35,
    material: {
      title: 'Where to Leave Your Bag',
      text: 'Check in at the registration desk. You can leave your bag in the storage room adjac___ to the desk, immediately to its left.',
    },
    accepted: ['adjacent'], explanation: 'immediately to its left 指就在左边，补充了紧邻关系。adjacent to 表示与某处紧挨。',
  },
  {
    id: 'rx102', title: '河流筑坝后用于蓄水的区域', level: '进阶', seconds: 45,
    material: {
      title: 'Saving Water for the Dry Months',
      text: 'A dam holds part of the river’s flow during the rainy season. The water collects in a large reser____ upstream, where it can be stored for release during drier months.',
    },
    accepted: ['reservoir'], explanation: '大坝上游用来储水、待旱季放行的地方叫 reservoir，即水库。',
  },
  {
    id: 'rx103', title: '室外课程因天气改期', level: '基础', seconds: 35,
    material: {
      title: 'Outdoor Drawing Class Update',
      text: 'With heavy rain expected tomorrow, we have decided to postp___ the outdoor class until next Wednesday. Your place is reserved for the new date.',
    },
    accepted: ['postpone'], explanation: '课程仍举办，但移至下周三，因此用 postpone 表示推迟。',
  },
  {
    id: 'rx104', title: '土壤孔隙被水填满的状态', level: '进阶', seconds: 45,
    material: {
      title: 'A Soil Sample After Rain',
      text: 'After hours of steady rain, all the pore spaces in the soil sample were filled with water. The sample had become fully satur____, so extra water began to collect on the surface.',
    },
    accepted: ['saturated'], explanation: '所有孔隙都已充水，额外的水开始积在表面。fully saturated 表示完全饱和的状态。',
  },
  {
    id: 'rx105', title: '器材室逐项清点的库存记录', level: '进阶', seconds: 45,
    material: {
      title: 'Tracking Equipment in the Supply Room',
      text: 'At the end of each month, staff update the inven____ of equipment in the supply room. The list shows how many tripods, lights, and microphones are available.',
    },
    accepted: ['inventory'], explanation: '这里的记录列出每类所存器材的数量，inventory 是库存清单。下一句以 the list 回指这份记录。',
  },
  {
    id: 'rx106', title: '在配方中弥补减少的水分', level: '进阶', seconds: 45,
    material: {
      title: 'Adjusting a Bread Recipe',
      text: 'In a test batch, the baker uses dried fruit in place of chopped fresh fruit. To compen____ for the moisture lost with that change, she adds a little extra water to the dough.',
    },
    accepted: ['compensate'], explanation: '加一点水是为了弥补用干果代替新鲜水果后减少的水分。compensate for 表示弥补或抵消。',
  },
  {
    id: 'rx107', title: '公制长度单位的等值换算', level: '基础', seconds: 35,
    material: {
      title: 'Two Labels for the Same Length',
      text: 'The same point on a measuring stick is marked 1 m on one side and 100 cm on the other. Both labels are correct because one meter is equiva____ to one hundred centimeters.',
    },
    accepted: ['equivalent'], explanation: '一米和一百厘米表示同样的长度。be equivalent to 表示与另一数值或单位表述等值。',
  },
  {
    id: 'rx108', title: '田野日志中首次之后的观测', level: '进阶', seconds: 45,
    material: {
      title: 'Returning to an Observation Site',
      text: 'The first visit was used to mark the observation points. On subseq____ visits, the team returned to those marked points to count the insects present at each one.',
    },
    accepted: ['subsequent'], explanation: '第一次标位置，之后再回到标记点计数。subsequent 表示随后发生的，在这里修饰 visits。',
  },
  {
    id: 'rx109', title: '器材借用协议中的可续期条款', level: '进阶', seconds: 45,
    material: {
      title: 'Extending a Camera Loan',
      text: 'The initial camera loan lasts one week. It is renew____ for a second week if no one has put a hold on the camera and you request the extension before the due date.',
    },
    accepted: ['renewable'], explanation: '没人预约且在到期前提出请求时，可把借期延长一周。renewable 在此表示可续期的。',
  },
  {
    id: 'rx110', title: '考古样本中占主导的陶瓦类型', level: '进阶', seconds: 45,
    material: {
      title: 'Counting Tile Fragments',
      text: 'One type of roof tile accounts for 84 percent of the fragments found at the site. The report describes it as the domi____ tile type in the sample because none of the others is nearly as common.',
    },
    accepted: ['dominant'], explanation: '这种屋瓦占比达百分之八十四，其他类型远少于它。dominant 表示占主导地位的。',
  },
  {
    id: 'rx111', title: '在期限内正式退出课程', level: '基础', seconds: 35,
    material: {
      title: 'Course Enrollment Reminder',
      text: 'If you decide to leave the course, you may with____ from it without receiving a grade by submitting the form before Friday. Simply missing class does not remove your name from the course list.',
    },
    accepted: ['withdraw'], explanation: 'leave the course 和提交表格的要求表明这里指正式退课。withdraw from 表示从课程或活动中退出。',
  },
  {
    id: 'rx112', title: '两股气流朝同一条线汇集', level: '进阶', seconds: 45,
    material: {
      title: 'Reading Arrows on a Weather Map',
      text: 'The arrows show two streams of air flowing toward the same narrow band. In this context, meteorologists call the coming together of air from different directions conver_____.',
    },
    accepted: ['convergence'], explanation: '两股空气从不同方向向同一区域汇集，名词 convergence 在气象语境中表示辐合。',
  },
  {
    id: 'rx113', title: '容易破碎的展览灯罩', level: '基础', seconds: 35,
    material: {
      title: 'Handling the Glass Shades',
      text: 'The glass shades are thin and break easily. Because they are frag___, wrap each one in its own layer of padding before placing it in a crate.',
    },
    accepted: ['fragile'], explanation: '灯罩很薄、容易破碎，所以搬运前要独立包好。fragile 表示易碎的。',
  },
  {
    id: 'rx114', title: '数据记录中时有时无的信号', level: '进阶', seconds: 45,
    material: {
      title: 'Gaps in a Sensor Log',
      text: 'The receiver picked up a signal for a few seconds at a time, with silent gaps between bursts. The technician described the signal as interm______ because it repeatedly stopped and returned.',
    },
    accepted: ['intermittent'], explanation: '信号时而消失、时而恢复，关键词是 repeatedly stopped and returned。intermittent 表示间歇性的。',
  },
  {
    id: 'rx115', title: '后台参观中成人须全程陪同', level: '基础', seconds: 35,
    material: {
      title: 'Backstage Tour for Families',
      text: 'An adult must accomp___ each child on the backstage tour and remain with them throughout the visit. Dropping a child off at the entrance is not allowed.',
    },
    accepted: ['accompany'], explanation: '成人要全程和孩子在一起。情态动词 must 后用原形 accompany，意为陪同。',
  },
  {
    id: 'rx116', title: '合理但仍待检验的观测解释', level: '进阶', seconds: 45,
    material: {
      title: 'Explaining a Gap in the Rainfall Record',
      text: 'The station’s battery may have run out overnight. This is a plaus____ explanation for the missing readings, although the team will check the battery log before drawing a conclusion.',
    },
    accepted: ['plausible'], explanation: '电池耗尽可以合理解释记录缺失，但团队还要查日志确认。plausible 表示看起来合理、说得通。',
  },
];

export const readingV2 = [
  ...everydaySets.flatMap(({ material, questions }) => questions.map(question => ({
    ...question,
    section: 'reading',
    type: '日常阅读',
    material,
  }))),
  ...academicSets.flatMap(({ material, questions }) => questions.map(question => ({
    ...question,
    section: 'reading',
    type: '学术阅读',
    material,
  }))),
  ...clozeQuestions.map(question => ({
    ...question,
    section: 'reading',
    type: '词汇补全',
    prompt: 'Complete the missing word. Enter the full word.',
  })),
];
