// ../token-dance/src/lib/persona/axes.ts
var axes = [
  { question: "想往哪儿聊？", name: "思路", sides: [
    { letter: "W", name: "多看几条路", word: "Wide" },
    { letter: "M", name: "沿一条深挖", word: "Magnify" }
  ] },
  { question: "希望 AI 怎么回应？", name: "反馈", sides: [
    { letter: "I", name: "帮我补强", word: "Inspire" },
    { letter: "E", name: "替我挑刺", word: "Examine" }
  ] },
  { question: "谁先提出具体想法？", name: "起步", sides: [
    { letter: "L", name: "我先提", word: "Lead" },
    { letter: "N", name: "AI 先提", word: "Navigate" }
  ] },
  { question: "最后一版谁来整理？", name: "收尾", sides: [
    { letter: "D", name: "我来收尾", word: "DIY" },
    { letter: "T", name: "AI 来收尾", word: "Transfer" }
  ] }
];
function isRole(code) {
  return !!code && code.length === axes.length && axes.every((axis, i) => axis.sides.some((side) => side.letter === code[i]));
}

// ../token-dance/src/lib/persona/roles.ts
var clans = {
  WI: { name: "灵感派", motto: "“还有呢？”", trait: "喜欢让 AI 给一个点子接出好几种可能，再给每一种添点趣味。" },
  WE: { name: "换位派", motto: "“换个人会怎么说？”", trait: "请 AI 坐到桌子的另一边，从不同立场找出你没想到的问题。" },
  MI: { name: "深潜派", motto: "“就刚才那句，展开讲。”", trait: "盯住一件事，请 AI 补例子、补细节，一起把模糊的想法讲清楚。" },
  ME: { name: "推敲派", motto: "“这一点真的成立吗？”", trait: "让 AI 追着一个关键假设问，看看它在哪些情况下会失灵。" }
};
var clanIds = Object.keys(clans);
var roles = {
  WILD: {
    name: "灵感嫁接者",
    line: "我有半个点子。你给它长几根枝，我来修。",
    story: "开头是你的，结尾也是你的。中间最有意思的那一段，是看 AI 把一个念头带去了哪些你原本想不到的地方。",
    aside: "提了八个方案，被看中的是第三个方案里的一个形容词。"
  },
  WILT: {
    name: "主题变奏者",
    line: "同一个开头，给我拍出三个完全不同的结局。",
    story: "你先定一个不动的核心，剩下的空间都留给 AI。你愿意看到好几种可能，也想让它把这些点子变成拿得出手的版本。",
    aside: "收到，主角不换。今天先试喜剧、悬疑和纪录片。"
  },
  WIND: {
    name: "灵感采样者",
    line: "A 的开头，C 的结尾。中间那段我有主意了。",
    story: "你喜欢让 AI 先铺开一桌想法。看到它们的那一刻，你才发现自己想把哪两件事放在一起。最后拼出来的，往往是选项里没有的那一个。",
    aside: "出了四个选项，你选了第五个。我也算帮上忙了。"
  },
  WINT: {
    name: "惊喜委托者",
    line: "我只说一个愿望，剩下的请给我惊喜。",
    story: "你把想要的感觉交给 AI，让它从第一声提议一路忙到最后一版。比起一条稳妥答案，你更想收到一份有选择余地的惊喜。",
    aside: "最难猜的要求通常只有四个字，‘有意思点’。"
  },
  WELD: {
    name: "反方召集者",
    line: "我先说我的。现在，请反对我的人依次发言。",
    story: "你带着主张来，借 AI 把不同意见请到同一张桌上。让你改主意的，常常是一个之前没被请到场的人。最后你自己重写结论。",
    aside: "我一个人坐满了会议桌的另一侧。"
  },
  WELT: {
    name: "沙盘推演者",
    line: "按我的想法走一遍，先替各方为难一下它。",
    story: "你先定方向，再让 AI 扮演不同的人，一人指出一个麻烦。等这些意见都吵完，你希望它带着改好的版本回来。",
    aside: "上午当甲方，下午当乙方，晚上还得自己改。"
  },
  WEND: {
    name: "逆向筛选者",
    line: "每推荐一个，顺便告诉我一个放弃它的理由。",
    story: "你让 AI 先摆出几条路，尤其爱看每条路会让你失去什么。等它把选项一个个劝退，你反而想清楚了自己最在乎哪一点。",
    aside: "第一次碰见靠删选项找到答案的人。"
  },
  WENT: {
    name: "擂台发起者",
    line: "正反两边你都演一下。辩完了，记得给判词。",
    story: "你给 AI 出一道题，让它自己找候选、换立场、互相质疑。你对一长串并列答案没什么兴趣，想看它权衡过后会交出哪一版。",
    aside: "本场选手、裁判和赛后记者均由我担任。"
  },
  MILD: {
    name: "原声守护者",
    line: "我想说的是这个意思。再陪我找找那个词。",
    story: "你已经有了想表达的东西，只差把它说准。AI 递来一个细节、一个比喻，你挑中合适的部分，最后还是用自己的口吻说出来。",
    aside: "今天的任务是帮你听见你自己。"
  },
  MILT: {
    name: "细节委托者",
    line: "方向就这么定，帮我把铅笔稿描成实线。",
    story: "你带来清楚的轮廓，请 AI 沿着它把空白一格一格补满。最让你开心的时刻，是它连你没来得及展开的细节也接住了。",
    aside: "收到一张餐巾纸草图，交付时连折痕都想留着。"
  },
  MIND: {
    name: "拆招学习者",
    line: "你先示范一次，最后一步留给我。",
    story: "你愿意让 AI 带路，遇到一个没看懂的弯就停下来，让它换个例子再走一遍。直到自己能从头讲出来，这段对话才算结束。",
    aside: "讲到一半，你已经把白板笔接过去了。"
  },
  MINT: {
    name: "一键出发者",
    line: "今天就想吃顿晚饭，别让我先做一套选择题。",
    story: "你把目标说清，请 AI 先选一条顺手的路，再把容易漏掉的小步骤补齐。你最喜欢的回答，读到最后一句就知道怎么开始。",
    aside: "这次我把‘还有以下九种方案’咽回去了。"
  },
  MELD: {
    name: "漏洞追猎者",
    line: "这一步是我推的。帮我找个能推翻它的例子。",
    story: "你挑出自己最拿不准的那一环，专门请 AI 来找破绽。找到问题以后，你会把笔拿回来，亲手补上刚才漏掉的那一步。",
    aside: "指出一个漏洞，你回了我三个感叹号表示感谢。"
  },
  MELT: {
    name: "极限验收者",
    line: "照我的方案做，先试试怎么把它弄坏。",
    story: "你定好方案，把最不放心的地方指给 AI。你希望它沿着这里追到底，指出问题，修过一遍，再把经得住追问的版本交回来。",
    aside: "交稿要求里最醒目的一条是‘先为难一下自己’。"
  },
  MEND: {
    name: "追根求证者",
    line: "你先给判断，再说说哪一条证据最薄弱。",
    story: "AI 的第一条建议给了你一个靶心。你会追着它问，哪个前提一变就得重来。等那条边界清楚了，你才肯自己下结论。",
    aside: "我说‘通常’，你问‘例外呢’。我就知道要加班了。"
  },
  MENT: {
    name: "复核委托者",
    line: "请把第一版交给十分钟后更挑剔的你。",
    story: "你把问题交出去，希望 AI 先提出一条解法，再换成审稿人的眼光挑出薄弱处。等它把这一轮修改做完，你再看结果和仍然存疑的地方。",
    aside: "初稿的第一位差评，来自我自己。"
  }
};
var roleIds = Object.keys(roles);
var readings = {
  WILD: {
    strength: "你有一双认得出好零件的眼睛。哪怕整版都不合适，也能从一句跑题的话里救回一个好开头。",
    trap: "每根新枝都舍不得剪，最后反而看不见最初让你兴奋的那个点子。",
    tip: "沿着我的想法试三条路，各留一个最意外的细节。先别替我拼起来。"
  },
  WILT: {
    strength: "你懂得划分什么绝对要留、什么尽管改。同一个主题交出去，能收回好几种完全不同的成品。",
    trap: "如果只说“再来一版”，收回来的可能是同一篇文章换了三套形容词。",
    tip: "保留我这句开场白，分别写给新手和老朋友。两版都写完，连举例也要换。"
  },
  WIND: {
    strength: "一张白纸很难让你报出喜好，几张草稿却能让你立刻指出哪两处放在一起会有意思。",
    trap: "一直等下一个更喜欢的版本，自己本来想写的那句可能就溜走了。",
    tip: "先给我三个互不相似的开头，每个只写两句。等我挑出想接着写的那一句。"
  },
  WINT: {
    strength: "你能把一个模糊的愿望变成一次有趣的试演。看到成品时，你很快就知道哪一种感觉对了。",
    trap: "只说想要惊喜，AI 可能把精力全花在形式上，忘了有些条件动不得。",
    tip: "用同一份预算，替我安排一个安静的周末和一个热闹的周末。两份都要能直接照着走。"
  },
  WELD: {
    strength: "你会替没来开会的人留个位子。把支持和反对的声音拼在一起，自己改出一个更周全的主张。",
    trap: "模拟出来的质疑听起来太像真人，很容易替真正的当事人把话说完。",
    tip: "请分别站在第一次用和每天用的两个人那边质疑我的方案，列出我还得亲自问他们的问题。"
  },
  WELT: {
    strength: "你习惯让计划先在纸上碰几次壁。借 AI 把不同人的难处提前带进下一版，省去不少临场补救。",
    trap: "一份照顾到所有人的修订稿，可能悄悄牺牲了你最想保住的那个目标。",
    tip: "按我的计划分别推演人手减半和提前交付，改出一版能执行的安排，标出放弃了什么。"
  },
  WEND: {
    strength: "你对取舍很敏感。看到几个漂亮方案各自的代价，反而更容易说出自己的底线。",
    trap: "看久了缺点，连原本完全能接受的小麻烦也可能变成一票否决。",
    tip: "先给三种选择，各写一个放弃它的理由，再区分哪些代价还能补救。最后我来选。"
  },
  WENT: {
    strength: "你擅长给一场辩论定规则。让 AI 把不同方案放到同一把尺子下比完，再交出有理由的推荐。",
    trap: "同一个 AI 既出题又投票，几个看起来针锋相对的选手可能共享着同一个错误前提。",
    tip: "先列候选，再让每一方质疑别人的假设。给出你的推荐，并指出换一个什么条件就会改判。"
  },
  MILD: {
    strength: "你听得出“挺好”和“像我说的”之间那点微妙的差距，也知道什么时候该把一句话改回去。",
    trap: "在一个词上来回斟酌太久，读的人真正想知道的事可能还没说出口。",
    tip: "保留我本来的语气，只给这句话补一个具体的画面。其余部分留给我。"
  },
  MILT: {
    strength: "你给的轮廓能让搭档看懂什么叫完成。AI 顺着那个框架填空，你就有精力把握整件事的走向。",
    trap: "空白被填得太自然时，未经确认的数字和细节也容易混进定稿。",
    tip: "按我给的提纲补成可交付的一版。凡是我没提供、又需要核实的细节，请留空标出来。"
  },
  MIND: {
    strength: "你知道自己在哪一步跟丢了。一个恰好的示范就能让你把一项新本领从屏幕上搬到自己手里。",
    trap: "跟着示范走得很顺，可能要等到换一道题，才发现有一步还只能照着做。",
    tip: "先用最小的例子示范，把关键一步讲慢些。再出一道只换一个条件的题，等我自己做完。"
  },
  MINT: {
    strength: "你会把一个“改天试试”的念头变成今天能照做的清单。少一点挑选，就多一分真正开始的机会。",
    trap: "顺手的默认方案有时默认了你家里有烤箱、周末有整天，或者手边刚好有个帮手。",
    tip: "我只有半小时和一口锅。请直接定一道菜，写好用量、顺序和每一步要多久。"
  },
  MELD: {
    strength: "你敢把最舍不得推翻的那一步单独拎出来。找到一个反例，常常比再听十遍赞同更有用。",
    trap: "反复追着一个极少出现的例外改，可能把原本清楚的主线也改得难懂了。",
    tip: "针对我标出的这一步，给出能推翻它的最小反例。说清触发条件，修订留给我。"
  },
  MELT: {
    strength: "你能把一句“总觉得这里不对”变成具体的验收条件，让 AI 带着修复前后的差异回来。",
    trap: "一份写得像测试报告的解释，容易让人忘记追问哪些检查真的跑过。",
    tip: "按我的方案实现，先试最担心的边界情况再修正。交付时把实测结果和预计表现分开写。"
  },
  MEND: {
    strength: "你对答案里那个小小的“通常”特别敏锐。一旦摸清适用边界，就有底气自己判断这次算不算例外。",
    trap: "如果一直沿着第一条解释求证，可能忘了回头看看问题最开始有没有问对。",
    tip: "先给出你认为最可能的解释，指出它最依赖的那条证据，告诉我到哪里可以亲自核对。"
  },
  MENT: {
    strength: "你习惯把返工也算进委托。拿到修订稿时，最值得你花时间的，往往是它还不敢确定的那一处。",
    trap: "初稿和复核都来自同一个搭档。它第一遍没注意到的事，第二遍也可能跳过去。",
    tip: "请先独立完成一版，再逐条对照原始材料修订。把改动的依据和仍然无法确认的地方一起交给我。"
  }
};

// ../token-dance/src/lib/persona/english.ts
var messages = {
  "周末出游": [
    "Weekend plans",
    "AI has suggested a route for a friend's visit. What would you ask next?",
    "What else could we do? Give me a few very different routes.",
    "Let's take this route. What should we do at each stop?"
  ],
  "照片配文": [
    "Photo captions",
    "You want to caption a set of photos. How do you get started?",
    "Looking at these photos, how would you open the caption?",
    "I'd start with “Summer is nearly over.” Help me take it from there."
  ],
  "工作提案": [
    "Pitching an idea",
    "You have a new idea for the team. What kind of feedback would help first?",
    "Add an example that makes my point easy to grasp.",
    "What will my teammates challenge? Find a hole in my pitch."
  ],
  "学习笔记": [
    "Study notes",
    "A new concept just clicked. How will you save it for later?",
    "Turn our discussion into notes I can review later.",
    "Just list the key terms. I'll write the notes in my own words."
  ],
  "挑耳机": [
    "Headphones",
    "You have a favorite out of two pairs. What else would you like to hear?",
    "What might I regret about buying this pair?",
    "How would its strengths help on my daily commute?"
  ],
  "婉拒邀请": [
    "Saying no",
    "You've settled on how to decline an invitation. Who writes the message?",
    "Recap the points for me. I'll put them into words.",
    "Write a message I can send in the tone we discussed."
  ],
  "学新知识": [
    "Learning",
    "An example is starting to make sense. What would you ask next?",
    "Break down this example for me, starting at step one.",
    "Give me a few other examples to see it from different angles."
  ],
  "生日聚会": [
    "Birthday plans",
    "You know the time and budget for the party. Who suggests the first plan?",
    "How could we fit in a picnic and an outdoor movie?",
    "We have Saturday afternoon and $30 each. Suggest a plan."
  ],
  "工作汇报": [
    "Work report",
    "You've agreed on the content and order. How do you finish the summary?",
    "Write the one-page summary in this order.",
    "Flag the three main points. I'll write the summary."
  ],
  "写故事": [
    "Fiction",
    "Your protagonist suddenly moves to the coast. What kind of reader do you want AI to be?",
    "Add a detail that makes the reader want to go too.",
    "What feels unconvincing about this sudden move?"
  ],
  "解题": [
    "Problem solving",
    "You understand the exercise, but the problem is new to you. Who goes first?",
    "I'd draw a diagram and then write an equation. Will that work?",
    "Show me how you'd start solving this."
  ],
  "排查问题": [
    "Troubleshooting",
    "Your totals are off. AI suspects formatting. How do you investigate?",
    "Let's follow that lead. How do I find the exact cell?",
    "What else could explain why the totals are off?"
  ],
  "聊心事": [
    "Talking it over",
    "A conversation left you uneasy. How would you bring it up with AI?",
    "Here's what happened. Why do you think I feel uneasy?",
    "I think I felt left out. Help me unpack that feeling."
  ],
  "做海报": [
    "Poster design",
    "You like the first poster. What should the next round focus on?",
    "Try some completely different layouts and styles.",
    "Keep this layout. Fine-tune the headline font and colors."
  ],
  "实现功能": [
    "Coding",
    "You've talked through a small feature. How do you finish it?",
    "Give me the steps. I'd like to write the code myself.",
    "Finish the code as discussed. I'll run it and check it."
  ],
  "复习": [
    "Revision",
    "You've explained a principle you just learned. What should AI do next?",
    "Find a counterexample to test the gaps in my explanation.",
    "Add an everyday analogy to make the idea clearer."
  ],
  "工作规划": [
    "Scheduling",
    "You have a workable schedule and ten minutes left to discuss it. What's next?",
    "Show me a few other ways to schedule the work.",
    "Keep this schedule and break down the timing of each step."
  ],
  "聚餐采购": [
    "Shopping list",
    "The menu and headcount are set. Who makes the shopping list?",
    "Give me quantities for each dish. I'll make the list myself.",
    "Combine duplicate ingredients into one complete shopping list."
  ],
  "整理文件": [
    "Sorting files",
    "You've designed rules to sort files automatically. What should AI look at first?",
    "Give me a few everyday examples for each category.",
    "Find edge cases that my rules would put in the wrong folder."
  ],
  "做分享": [
    "Giving a talk",
    "You're giving a talk on a familiar topic. Who decides how to structure it?",
    "The topic is remote work. Suggest an outline for my talk.",
    "I'd open with a mistake and then share the lesson. Thoughts?"
  ]
};
function englishQuestion(key) {
  const [context, title, top, bottom] = messages[key];
  return { context, title, top, bottom };
}
var englishClans = {
  WI: { name: "Creators", motto: "“What else?”", trait: "You use AI to branch out and give each idea a bit of character." },
  WE: { name: "Challengers", motto: "“Who might disagree?”", trait: "You invite different voices to uncover what you missed." },
  MI: { name: "Divers", motto: "“Stay with that thought.”", trait: "You and AI make one idea clearer through examples and detail." },
  ME: { name: "Investigators", motto: "“Does it hold up?”", trait: "You test one key assumption to learn where it breaks." }
};
var englishRoles = {
  WILD: {
    name: "The Grafter",
    line: "Give my idea a few branches. I'll do the pruning.",
    story: "You write the opening and the ending. The fun is seeing where AI takes your idea in between.",
    aside: "Eight proposals, and you kept one adjective.",
    strength: "You spot a useful fragment in an otherwise forgettable draft.",
    trap: "Keeping every new branch can hide the original idea.",
    tip: "Take my idea in three directions. Give me one surprising detail from each."
  },
  WILT: {
    name: "The Director",
    line: "Same opening. Three completely different endings.",
    story: "You set one nonnegotiable theme. AI gets room to turn it into several finished versions.",
    aside: "Same lead actor. Comedy, mystery and documentary coming up.",
    strength: "You know exactly what can change and what must stay.",
    trap: "A vague request for another version may only swap a few adjectives.",
    tip: "Keep my first line. Write a full version for beginners and another for old friends."
  },
  WIND: {
    name: "The Sampler",
    line: "The opening from A, the ending from C. I've got the middle.",
    story: "You like AI to spread out the options. Seeing them together sparks an idea that wasn't on the list.",
    aside: "I gave you four choices. You picked the fifth.",
    strength: "You see connections between drafts that look unrelated.",
    trap: "Waiting for one more option can cost you an idea of your own.",
    tip: "Give me three unrelated openings, two sentences each. Let me take it from there."
  },
  WINT: {
    name: "The Adventurer",
    line: "I'll make a wish. Surprise me.",
    story: "You describe a feeling and let AI take it from the first pitch to a handful of finished surprises.",
    aside: "The toughest brief is always “make it interesting.”",
    strength: "You recognize the right direction as soon as you see it.",
    trap: "The quest for novelty can eclipse your practical constraints.",
    tip: "Use the same budget to plan two weekends, one quiet and one lively. Make both ready to follow."
  },
  WELD: {
    name: "The Convener",
    line: "Here's my take. Now bring in the opposition.",
    story: "You start with a position and invite AI to voice the people missing from the room. You rewrite the conclusion yourself.",
    aside: "I filled every seat on the other side of the table.",
    strength: "You make room for voices that often go unheard.",
    trap: "A convincing imitation can drown out what real people have to say.",
    tip: "Challenge this as a new user and as a regular. What should I ask them in person?"
  },
  WELT: {
    name: "The Planner",
    line: "Put my plan through a rehearsal before opening night.",
    story: "You set a course, ask AI to act out the objections of different people, then expect a revised plan.",
    aside: "Client by morning, supplier by noon, editor by night.",
    strength: "You anticipate how a decision will land with different people.",
    trap: "A compromise may quietly give up your most important goal.",
    tip: "Test my plan with half the staff and an earlier deadline. Revise it and name the trade-offs."
  },
  WEND: {
    name: "The Curator",
    line: "Give me one reason to walk away from every option.",
    story: "AI lays out the choices and their costs. Eliminating a few helps you recognize what matters most.",
    aside: "We found the answer by deleting options.",
    strength: "You find your priorities by weighing real trade-offs.",
    trap: "Minor inconveniences can start to look like deal breakers.",
    tip: "Offer three choices. What could rule out each, and which costs could I reduce?"
  },
  WENT: {
    name: "The Referee",
    line: "Play both sides. Then give me the verdict.",
    story: "You ask AI to find contenders, let them question each other and deliver a reasoned recommendation.",
    aside: "I'm the contestants, the judge and the reporter.",
    strength: "You give different proposals a shared standard of comparison.",
    trap: "Opponents generated by one model may share a hidden assumption.",
    tip: "Compare the options, challenge their assumptions, then recommend one. What would change your mind?"
  },
  MILD: {
    name: "The Voice Keeper",
    line: "That's the feeling. Help me find the word.",
    story: "You bring the meaning. AI supplies images and details. The last sentence still sounds like you.",
    aside: "Today I'm helping you hear yourself.",
    strength: "You can tell when polished prose has lost your voice.",
    trap: "Perfecting one word can delay saying what matters.",
    tip: "Add one concrete image to this line. Keep my tone and leave the rest to me."
  },
  MILT: {
    name: "The Outliner",
    line: "Here's the sketch. Ink in the details.",
    story: "You provide a clear outline and ask AI to fill the gaps, including the little details you never had time to expand.",
    aside: "I'm tempted to preserve the folds in your napkin sketch.",
    strength: "You give collaborators a clear picture of done.",
    trap: "Plausible details can slip into the final draft unchecked.",
    tip: "Expand my outline into a draft. Flag and leave blank any facts you still need."
  },
  MIND: {
    name: "The Apprentice",
    line: "Show me once. Leave the last step to me.",
    story: "You let AI lead and pause at a tricky turn. The lesson ends when you can explain it in your own words.",
    aside: "Halfway through, you took the marker from my hand.",
    strength: "You notice the exact step where you lost the thread.",
    trap: "Following an example can feel easier than solving a new problem alone.",
    tip: "Work through a tiny example. Change one condition and give me a second problem to solve."
  },
  MINT: {
    name: "The Starter",
    line: "It's dinner. Please spare me the multiple-choice quiz.",
    story: "You share a goal and want AI to choose one practical route and fill in the steps so you can start.",
    aside: "I suppressed the urge to offer nine alternatives.",
    strength: "You turn a vague intention into something you can do today.",
    trap: "An easy plan might assume you own an oven or have an afternoon free.",
    tip: "I have one pan and thirty minutes. Pick one dish and give quantities, steps and timings."
  },
  MELD: {
    name: "The Fault Finder",
    line: "I made this claim. Find one thing that disproves it.",
    story: "You single out the weakest link in your argument and ask AI to break it. Then you take the pen back.",
    aside: "I found a flaw and got three exclamation points of thanks.",
    strength: "You can put a cherished assumption on trial.",
    trap: "Fixing rare exceptions can obscure a simple argument.",
    tip: "Give me the smallest counterexample to this step. Explain the conditions and leave the revision to me."
  },
  MELT: {
    name: "The Stress Tester",
    line: "Build it my way. Then see how it breaks.",
    story: "You identify the riskiest part of your plan and expect AI to test it, make repairs and return a stronger version.",
    aside: "The brief says I must challenge my own work.",
    strength: "You turn unease into concrete acceptance criteria.",
    trap: "A convincing test report can hide which checks actually ran.",
    tip: "Try this edge case and fix it. Separate observed results from predictions."
  },
  MEND: {
    name: "The Verifier",
    line: "Give me your verdict and the weakest piece of evidence.",
    story: "AI gives you a starting claim. You follow it to its limits and then draw your own conclusion.",
    aside: "I said “usually.” You asked about exceptions.",
    strength: "You know how to find the boundary of an explanation.",
    trap: "Following the first lead can distract you from the original question.",
    tip: "Give the likeliest explanation, the evidence it depends on and where I can check that evidence."
  },
  MENT: {
    name: "The Commissioner",
    line: "Hand the first draft to a more skeptical version of yourself.",
    story: "You want AI to propose a solution, examine the weak spots and deliver a revision with open questions marked.",
    aside: "I wrote the first negative review of my own draft.",
    strength: "You make revision part of the assignment.",
    trap: "The same assistant may overlook the same detail twice.",
    tip: "Write a draft, check it against the source material, then show the changes and remaining uncertainties."
  }
};

// ../token-dance/src/lib/persona/questionnaire.ts
var questions = [
  {
    axis: 0,
    context: "周末出游",
    title: "朋友来玩半天，AI 已经排好路线。接下来你会问哪句？",
    top: "还有别的玩法吗？给我几条风格不同的路线。",
    bottom: "就走这条吧。帮我细排一下每一站怎么玩。"
  },
  {
    axis: 2,
    reversed: true,
    context: "照片配文",
    title: "想给一组照片配点文字。你会怎么开这个头？",
    top: "看完这几张照片，你会怎么写第一句？",
    bottom: "我想用「夏天快结束了」开头，一起往下写吧。"
  },
  {
    axis: 1,
    context: "工作提案",
    title: "准备给团队讲一个新点子。你想让 AI 先帮什么忙？",
    top: "帮我补个例子，让大家一听就懂。",
    bottom: "同事最可能质疑哪一点？帮我找找漏洞。"
  },
  {
    axis: 3,
    reversed: true,
    context: "学习笔记",
    title: "和 AI 聊懂了一个知识点。最后你会怎么留笔记？",
    top: "把刚才聊的整理成一份我能直接复习的笔记。",
    bottom: "列几个关键词就好，笔记我想用自己的话写。"
  },
  {
    axis: 1,
    reversed: true,
    context: "挑耳机",
    title: "两款耳机里，你已经看中一款。还想听 AI 说点什么？",
    top: "帮我挑挑毛病，买完后我可能会后悔什么？",
    bottom: "结合我每天的通勤，说说它的优点怎么用得上。"
  },
  {
    axis: 3,
    context: "婉拒邀请",
    title: "已经想好了怎么婉拒朋友的邀请。最后这条消息怎么写？",
    top: "帮我捋一下要点，我自己写给他。",
    bottom: "按刚才商量的语气，写一条能直接发的消息。"
  },
  {
    axis: 0,
    reversed: true,
    context: "学新知识",
    title: "AI 举了个例子，你好像有点懂了。接下来怎么问？",
    top: "就用这个例子，从第一步开始拆开讲讲。",
    bottom: "换几个不同的例子，让我从别的角度理解一下。"
  },
  {
    axis: 2,
    context: "生日聚会",
    title: "朋友们要一起过生日，时间和预算都定了。第一版安排怎么来？",
    top: "我想先野餐再看露天电影，帮我看看怎么安排。",
    bottom: "周六下午，人均两百。你先帮我想个活动方案。"
  },
  {
    axis: 3,
    reversed: true,
    context: "工作汇报",
    title: "汇报的内容和顺序都定了，还差一页摘要。你会怎么收尾？",
    top: "按这个顺序，直接把这一页摘要写出来吧。",
    bottom: "标出最关键的三点，摘要我来写。"
  },
  {
    axis: 1,
    context: "写故事",
    title: "故事的主角突然决定搬去海边。你想请 AI 做哪种读者？",
    top: "帮我添个细节，让读者也想跟着他去海边。",
    bottom: "他突然要搬走，哪里看起来不太说得通？"
  },
  {
    axis: 2,
    context: "解题",
    title: "碰到一道没见过的练习题，题意看懂了。谁先提出解法？",
    top: "我想先画图再列式，你看这个思路行吗？",
    bottom: "你先示范一下，看到这道题会从哪儿入手？"
  },
  {
    axis: 0,
    reversed: true,
    context: "排查问题",
    title: "表格的合计数对不上，AI 猜是格式问题。下一步你想怎么查？",
    top: "先顺着格式查，教我怎么定位到具体的单元格。",
    bottom: "除了格式，还有哪些原因也会导致合计不对？"
  },
  {
    axis: 2,
    reversed: true,
    context: "聊心事",
    title: "聊完天心里有点堵。你会怎么和 AI 说起这件事？",
    top: "我把经过讲给你听，你觉得我为什么不舒服？",
    bottom: "我觉得自己被忽略了，陪我理理这种感觉吧。"
  },
  {
    axis: 0,
    context: "做海报",
    title: "AI 给的第一张海报还不错。下一轮你会把时间花在哪儿？",
    top: "同一场活动，再试几种完全不同的构图和画风。",
    bottom: "保留这张的构图，细调一下标题字体和配色。"
  },
  {
    axis: 3,
    context: "实现功能",
    title: "你们讨论好了一个小功能的做法。最后一步你会交给谁？",
    top: "给我列个实现步骤，代码我想亲手写一遍。",
    bottom: "按这个思路把代码写完，我来运行和检查。"
  },
  {
    axis: 1,
    reversed: true,
    context: "复习",
    title: "你把刚学的原理讲给 AI 听。你希望它接下来做什么？",
    top: "给个反例试试，看看我哪里还没讲通。",
    bottom: "帮我添个生活里的比喻，把这个意思说清楚。"
  },
  {
    axis: 0,
    context: "工作规划",
    title: "会议还剩十分钟，AI 刚给了一份可行的排期。你想接着看什么？",
    top: "还有其他排法吗？列几种不同的方案给我看看。",
    bottom: "就按这份排期，把每一步的时间拆细一点。"
  },
  {
    axis: 3,
    context: "聚餐采购",
    title: "菜单和人数定好了，准备出门买菜。购物清单怎么来？",
    top: "告诉我每道菜的用量，采购清单我自己列。",
    bottom: "把相同食材合并一下，列成一张完整的购物单。"
  },
  {
    axis: 1,
    context: "整理文件",
    title: "你想让电脑自动整理文件，已经想好分类规则。先请 AI 看什么？",
    top: "照我这套规则，给每一类补几个常见的文件例子。",
    bottom: "帮我找几个会被这套规则分错的特殊文件。"
  },
  {
    axis: 2,
    reversed: true,
    context: "做分享",
    title: "要给同事讲一个熟悉的话题。谁先决定这次分享怎么展开？",
    top: "主题是远程协作，你先帮我搭个分享框架吧。",
    bottom: "我打算先讲一次失败的经历，再讲经验。你看呢？"
  }
];
var scale = [-3, -2, -1, 0, 1, 2, 3];
function scoreSurvey(answers) {
  if (answers.length !== questions.length || questions.some((_, i) => !scale.includes(answers[i]))) return null;
  const scores = axes.map((axis, i) => {
    const items = questions.flatMap((q, index) => {
      if (q.axis !== i) return [];
      const choice = answers[index];
      return [{ index, context: q.context, choice, points: q.reversed ? -choice : choice }];
    });
    const count = items.length;
    const sum = items.reduce((s, item) => s + item.points, 0);
    const letter = !sum ? "X" : axis.sides[sum > 0 ? 1 : 0].letter;
    const high = Math.round(50 + 50 * Math.abs(sum) / (3 * count));
    const left = sum <= 0 ? high : 100 - high;
    const degree = !sum ? "持平" : high < 60 ? "略偏" : high < 75 ? "偏向" : "明显偏向";
    const first = items.find((item) => item.points < 0)?.context;
    const second = items.find((item) => item.points > 0)?.context;
    return { axis, items, count, letter, high, left, degree, first, second };
  });
  const code = scores.map((s) => s.letter).join("");
  const matches = roleIds.filter((id) => scores.every((s, i) => s.letter === "X" || s.letter === id[i]));
  return { code, role: isRole(code) ? code : null, scores, matches };
}
export {
  axes,
  clans,
  englishClans,
  englishQuestion,
  englishRoles,
  questions,
  readings,
  roleIds,
  roles,
  scale,
  scoreSurvey
};
