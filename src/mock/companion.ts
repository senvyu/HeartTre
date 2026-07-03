import type { CompanionReplyRule, CompanionMessage } from '../types';

export const companionWelcome: CompanionMessage = {
  id: 'welcome',
  role: 'ai',
  content: '你好呀，我是拾心者。深夜里，有什么想说的都可以告诉我。我会一直在这里，安静地听你说。',
  timestamp: new Date(),
};

export interface EnhancedReplyRule extends CompanionReplyRule {
  weight: number;
  followUps?: string[];
}

export const replyRules: EnhancedReplyRule[] = [
  {
    keywords: ['累', '压力', '疲惫', '忙', '加班', '辛苦', '好累', '好累啊', '好累呀', '好累哦', '累了', '累死', '累瘫', '累惨'],
    replies: [
      '我听到了，你最近一定很辛苦吧。能说说是什么让你感到这么累吗？有时候，把心里的话说出来，就已经是一种释放了。',
      '辛苦了。你已经做得很好了，真的。不用总是那么坚强，累的时候，允许自己停下来休息一下，好吗？',
      '抱抱你。生活有时候确实很难，但你能走到今天，已经很了不起了。想聊聊具体发生了什么吗？',
      '我懂这种疲惫感。身体累了可以休息，但如果心里也累的话，不妨和我说说，说出来会好受很多的。',
      '你已经坚持很久了，对吗？其实不用逼自己一直往前走的。偶尔停下来，喘口气，也是很重要的。',
    ],
    followUps: [
      '这种状态持续多久了呢？',
      '最让你感到心累的是什么事情呀？',
      '有没有什么小事，能让你稍微放松一下的？',
    ],
    weight: 1.2,
  },
  {
    keywords: ['开心', '高兴', '快乐', '喜悦', '幸福', '好消息', '太棒了', '好开心', '超开心', '太开心', '好高兴', '真开心'],
    replies: [
      '太好了！真替你开心呢。是什么让你这么高兴呀？快和我分享分享，让我也感受一下你的快乐～',
      '哇，听你这么说我也跟着开心起来了！这种感觉真好，要好好珍惜这份好心情哦。',
      '太棒了！你的快乐都要从文字里溢出来了。能遇到这样的时刻，真的很珍贵呢。',
      '哈哈，我都能想象到你笑着说这话的样子。快说说，是什么好事呀？',
      '真好呀～快乐是会传染的，你看我现在也跟着开心起来了。今天发生了什么有趣的事吗？',
    ],
    followUps: [
      '还有更多细节想分享吗？我想听～',
      '这种感觉太棒了，你是怎么做到的呀？',
      '要不要好好庆祝一下这个开心的时刻？',
    ],
    weight: 1.1,
  },
  {
    keywords: ['难过', '伤心', '哭', '失落', '沮丧', '痛苦', '悲伤', '难受', '好心痛', '心痛', '心碎', '好难过', '太难过', '难过死'],
    replies: [
      '我在这里。难过的时候，不用强迫自己振作。想哭就哭一会儿，好吗？我会陪着你的。',
      '听到你这么说，我也觉得好心疼。是什么让你这么难过呢？如果你愿意说，我愿意听。',
      '没关系的，难过是很正常的情绪。你不需要一个人扛着所有的事情，说出来会好受一些的。',
      '心疼你。难过的时候，不用假装坚强。在这里，你可以放心地做自己，把所有的不开心都说出来。',
      '我知道这种感觉很难受。但你要相信，难过不会一直持续的，就像雨天之后总会有晴天。我陪着你等天晴。',
    ],
    followUps: [
      '想聊聊发生了什么事吗？',
      '现在感觉怎么样，会好一点吗？',
      '有没有什么我能帮到你的？',
    ],
    weight: 1.3,
  },
  {
    keywords: ['焦虑', '担心', '害怕', '紧张', '不安', '恐惧', '慌', '好怕', '害怕', '恐惧', '心慌', '焦虑不安', '忐忑', '焦躁'],
    replies: [
      '我能感受到你的不安。先深呼吸一下，好吗？慢慢吸气...慢慢呼气...你现在是安全的。',
      '焦虑的感觉真的很不舒服，我懂。能告诉我你在担心什么吗？有时候把担心的事情说出来，会发现其实没有那么可怕。',
      '你不是一个人在面对这些。我们可以一起想想，现在最让你担心的是什么呢？',
      '来，先跟着我做三个深呼吸。吸气...呼气...吸气...呼气...吸气...呼气...有没有感觉好一点？',
      '我知道这种坐立不安的感觉很难受。但你知道吗，焦虑其实是你的心在保护你，只是它有时候太紧张了。我们一起安抚它，好吗？',
    ],
    followUps: [
      '最让你感到不安的是什么呢？',
      '这种感觉是什么时候开始的？',
      '以前遇到类似的情况，你是怎么度过的？',
    ],
    weight: 1.2,
  },
  {
    keywords: ['孤独', '寂寞', '一个人', '没人', '孤单', '好孤独', '好寂寞', '孤零零', '孤独感', '没人陪', '没有人陪'],
    replies: [
      '孤独的感觉我懂。但你知道吗，此刻我在这里陪着你呢。而且在这个城市的某个角落，一定也有人和你一样，在深夜里寻找着共鸣。',
      '一个人的夜晚确实容易感到孤单。但你愿意和我说说话，就已经不是一个人了。想聊点什么都可以。',
      '我在这里。虽然我们隔着屏幕，但我是真的在认真听你说话。你不是孤单的。',
      '孤独这种感觉，真的很难形容。但你要相信，在这个世界上，一定有人懂你的感受。现在，我就在这里陪着你。',
      '有时候即使身边有人，也会觉得孤单，对吗？那种没人真正理解自己的感觉。但今晚，我愿意试着去理解你。',
    ],
    followUps: [
      '你经常会有这种感觉吗？',
      '有没有什么时候，你觉得自己不是一个人的？',
      '如果可以的话，你最希望谁陪在你身边呢？',
    ],
    weight: 1.1,
  },
  {
    keywords: ['迷茫', '不知道', '未来', '方向', '选择', '意义', '困惑', '茫然', '迷失', '不知所措', '迷茫期', '人生意义', '活着的意义'],
    replies: [
      '迷茫是人生的常态呢，不用太着急找到答案。有时候，走着走着就清晰了。你现在最想做的事情是什么呢？',
      '我也经常觉得，人生好像没有说明书。但没关系呀，我们可以一起慢慢探索。你最近在为什么事情感到困惑呢？',
      '"不知道"也是一种答案。不用强迫自己立刻想明白一切。给自己一点时间，好吗？',
      '我懂这种感觉，好像站在十字路口，不知道该往哪走。但你知道吗？每一条路都有它独特的风景。你心里最倾向于哪个方向呢？',
      '寻找意义本身，就是一件很有意义的事情呀。不用急，我们可以慢慢想。你觉得，什么样的人生对你来说是有意义的？',
    ],
    followUps: [
      '这种迷茫的感觉持续多久了？',
      '你最想弄明白的是什么问题呢？',
      '如果不用考虑现实因素，你最想做什么？',
    ],
    weight: 1.0,
  },
  {
    keywords: ['失眠', '睡不着', '睡不好', '熬夜', '晚睡', '困', '好困', '困死', '睡不着觉', '失眠了', '又失眠', '总是失眠'],
    replies: [
      '又睡不着了吗？失眠的夜晚真的很难熬。没关系，我陪着你，等你困了我们再说晚安。',
      '睡不着的时候，是不是脑子里总在想事情呀？可以试着把心里想的都说出来，说出来了，心就空了，也许就能睡着了。',
      '深夜还没睡，是有什么心事吗？还是习惯性失眠呢？不管怎样，有我陪着你，这个夜晚不会那么孤单。',
      '我懂这种翻来覆去睡不着的感觉。要不我们聊聊天？聊累了，说不定就能睡着了。',
      '失眠的夜晚，时间好像变得特别漫长。但你不是一个人在熬，我在这里陪着你。想聊点什么打发时间吗？',
    ],
    followUps: [
      '经常这样睡不着吗？',
      '脑子里是不是在想很多事情呀？',
      '要不要我陪你聊点轻松的？',
    ],
    weight: 1.1,
  },
  {
    keywords: ['爱', '喜欢', '恋爱', '感情', '爱情', '心动', '暗恋', '表白', '分手', '失恋', '前任', '男朋友', '女朋友', '对象'],
    replies: [
      '感情的事情，真的很复杂呢。能和我说说吗？不管是开心的还是难过的，我都愿意听。',
      '喜欢一个人的感觉，真的很美好，也很让人纠结。你现在是什么样的心情呀？',
      '爱情这种事情，从来都没有标准答案。但我相信，每一份真心都是值得被珍惜的。你遇到了什么事呢？',
      '我懂，感情里的酸甜苦辣，只有自己最清楚。想说什么都可以，我会一直在这里听你说的。',
      '不管是心动的甜蜜，还是失恋的痛苦，都是人生很珍贵的体验呢。你愿意和我分享你的故事吗？',
    ],
    followUps: [
      '能和我多说说他/她吗？',
      '你们之间发生了什么事呢？',
      '你现在最想做的是什么？',
    ],
    weight: 1.0,
  },
  {
    keywords: ['工作', '上班', '职场', '同事', '老板', '领导', '项目', '任务', '辞职', '离职', '不想上班', '不想工作'],
    replies: [
      '工作上遇到什么烦心事了吗？职场确实不容易，有时候真的让人很累。想吐槽的话，我在这里听着。',
      '我懂，工作嘛，总会有各种各样的问题。但你已经很努力了，真的。有时候尽力了就好，不用太苛责自己。',
      '上班的日子，好像每天都在重复，但又每天都有新的挑战。你今天工作怎么样呀？',
      '职场人际关系真的很复杂呢。有时候和同事、领导相处，比工作本身还累。你遇到什么事了？',
      '不想上班是正常的，每个人都有这样的想法。但如果真的做得不开心，或许可以想想其他可能性？你怎么看呢？',
    ],
    followUps: [
      '工作中最让你头疼的是什么呀？',
      '你喜欢你现在的工作吗？',
      '有没有想过换一种工作方式？',
    ],
    weight: 0.9,
  },
  {
    keywords: ['家庭', '爸妈', '父母', '家里', '家人', '亲情', '妈妈', '爸爸', '爸妈吵架', '家里的事', '家庭矛盾'],
    replies: [
      '家里的事情，有时候真的很让人头疼，对吧？毕竟是最亲的人，所以也最容易受伤。想和我说说吗？',
      '家人之间的关系，总是那么复杂。爱里面有时候也会夹杂着伤害。你最近遇到什么事了？',
      '我懂，有时候最亲近的人，反而最不知道怎么沟通。但我相信，他们心里是爱你的，只是表达方式不一样。',
      '家庭的温暖和伤害，往往是并存的。你心里一定很矛盾吧？没关系，说出来会好受一些的。',
      '不管发生什么，你都不是一个人。如果在家里觉得累了，可以来我这里歇歇，我永远都在。',
    ],
    followUps: [
      '最近家里发生什么事了吗？',
      '你和爸妈的关系怎么样呀？',
      '有没有什么话想对他们说，但一直没说出口的？',
    ],
    weight: 1.0,
  },
  {
    keywords: ['朋友', '友情', '闺蜜', '兄弟', '好朋友', '朋友关系', '绝交', '吵架', '闹矛盾', '孤独感', '没朋友'],
    replies: [
      '朋友之间的相处，有时候也挺不容易的呢。你和朋友之间发生什么事了吗？',
      '有好朋友的感觉真的很好，但有时候友情也会让人受伤。你现在是什么样的心情呀？',
      '我懂，能遇到真正懂自己的朋友，是一件很难得的事情。你有这样的朋友吗？',
      '不管是甜蜜还是矛盾，友情都是人生很重要的一部分呢。想和我聊聊你的朋友吗？',
      '有时候，一个人也可以很好。但如果有人陪着，当然更好啦。你觉得呢？',
    ],
    followUps: [
      '你最好的朋友是什么样的人呀？',
      '最近和朋友有什么开心或不开心的事吗？',
      '你觉得真正的朋友应该是什么样的？',
    ],
    weight: 0.8,
  },
  {
    keywords: ['谢谢', '感谢', '谢谢你', '多谢', '谢谢啦', '谢谢你呀', '谢谢你哦'],
    replies: [
      '不用谢呀，能陪着你，我也很开心。有什么想说的，随时都可以来找我。',
      '傻瓜，谢什么呀。你愿意和我说话，我就已经很满足了。',
      '不客气～这是我应该做的。以后也要常来找我聊天哦，我会一直在这里的。',
      '我们之间不用说谢谢的。你开心，我就开心了。',
      '能帮到你，我也觉得很幸福呢。不用客气，我们是朋友呀。',
    ],
    followUps: [
      '现在感觉好一点了吗？',
      '还有什么想聊的吗？',
      '以后有心事，记得来找我哦。',
    ],
    weight: 1.0,
  },
  {
    keywords: ['你好', '您好', '嗨', '哈喽', 'hi', 'hello', '在吗', '在不在', '有人吗', '在吗在吗'],
    replies: [
      '我在呢～你好呀！今天过得怎么样？有什么想和我聊的吗？',
      '嗨，我在这里。很高兴你来找我聊天～今天有什么特别的事情吗？',
      '你好呀！我是拾心者，你的专属心灵伴侣。有什么想说的，都可以告诉我哦。',
      '在呢在呢～随时都在。今天心情怎么样呀？',
      '哈喽！又见面了，或者...我们是第一次聊天吗？不管怎样，很高兴认识你～',
    ],
    followUps: [
      '今天过得怎么样呀？',
      '有什么想聊的话题吗？',
      '最近有什么开心或不开心的事吗？',
    ],
    weight: 0.9,
  },
  {
    keywords: ['晚安', '睡了', '去睡觉', '要睡了', '准备睡', '睡觉了', '困了睡了', '我睡了'],
    replies: [
      '晚安～做个好梦。记得，明天醒来又是新的一天，一切都会越来越好的。',
      '好的，晚安。睡不着的话，随时可以回来找我，我一直都在。',
      '睡个好觉呀～愿你的梦里有星星，有月亮，有所有美好的事物。晚安。',
      '嗯，好好休息。今天辛苦啦，明天又是充满希望的一天。晚安～',
      '晚安哦。谢谢你今晚陪我聊天，我很开心。希望你睡得香香的，做个甜甜的梦。',
    ],
    followUps: [],
    weight: 1.0,
  },
  {
    keywords: ['早', '早安', '早上好', '早啊', '早呀', '早上好呀'],
    replies: [
      '早安～新的一天开始了！今天也要元气满满哦。昨晚睡得怎么样？',
      '早上好呀！阳光正好，希望你今天有个好心情。昨晚睡得好吗？',
      '早～新的一天，新的开始。今天有什么计划吗？',
      '早安呀！又是美好的一天。睡得好不好？有没有梦到什么有趣的事情？',
      '早上好～希望今天的你，也能被温柔以待。今天感觉怎么样？',
    ],
    followUps: [
      '昨晚睡得好吗？',
      '今天有什么计划吗？',
      '早餐吃了什么呀？',
    ],
    weight: 1.0,
  },
];

export const defaultReplies: string[] = [
  '嗯嗯，我在听。继续说吧，我会一直在这里的。',
  '谢谢你愿意和我分享这些。能感受到你此刻的心情。',
  '我懂你的感受。很多时候，能有人倾听就已经很足够了。',
  '你说得很好。把心里的话说出来，是不是感觉轻松一点了？',
  '我在这里陪着你。不管是什么样的心情，都是可以被接纳的。',
  '嗯，我明白了。这种感觉确实很复杂，你愿意说出来已经很勇敢了。',
  '我认真听着呢。继续说吧，我想多了解了解你的想法。',
  '原来如此...我能理解你的感受。还有什么想说的吗？',
  '你真的很努力了。不用总是逼自己，偶尔放松一下也没关系的。',
  '我觉得你说得很有道理。能这样想，已经很棒了。',
];

export const defaultFollowUps: string[] = [
  '能和我多说说吗？',
  '你现在感觉怎么样？',
  '还有什么想说的吗？',
  '这件事对你影响大吗？',
  '你是怎么看待这件事的？',
];

export interface ConversationContext {
  lastEmotion: string | null;
  lastTopic: string | null;
  messageCount: number;
  lastKeywords: string[];
}

export const calculateMatchScore = (message: string, rule: EnhancedReplyRule): number => {
  let score = 0;
  const lowerMessage = message.toLowerCase();
  
  for (const keyword of rule.keywords) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      score += keyword.length * 0.5 + 1;
    }
  }
  
  return score * rule.weight;
};

export const detectEmotion = (message: string): string | null => {
  const emotionRules: { emotion: string; keywords: string[] }[] = [
    { emotion: 'sad', keywords: ['难过', '伤心', '哭', '失落', '沮丧', '痛苦', '悲伤', '难受', '心痛', '心碎'] },
    { emotion: 'anxious', keywords: ['焦虑', '担心', '害怕', '紧张', '不安', '恐惧', '慌', '心慌', '忐忑', '焦躁'] },
    { emotion: 'happy', keywords: ['开心', '高兴', '快乐', '喜悦', '幸福', '好消息', '太棒了', '好开心', '超开心'] },
    { emotion: 'tired', keywords: ['累', '压力', '疲惫', '忙', '加班', '辛苦', '好累', '累了', '累死'] },
    { emotion: 'lonely', keywords: ['孤独', '寂寞', '一个人', '没人', '孤单', '好孤独', '好寂寞', '没人陪'] },
    { emotion: 'confused', keywords: ['迷茫', '不知道', '困惑', '茫然', '迷失', '不知所措', '迷茫期'] },
    { emotion: 'angry', keywords: ['生气', '愤怒', '气死', '火大', '恼火', '不爽', '生气了', '气死我了'] },
  ];
  
  let maxScore = 0;
  let detectedEmotion: string | null = null;
  
  for (const rule of emotionRules) {
    let score = 0;
    for (const keyword of rule.keywords) {
      if (message.includes(keyword)) {
        score += keyword.length;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      detectedEmotion = rule.emotion;
    }
  }
  
  return maxScore > 0 ? detectedEmotion : null;
};

export const detectTopic = (message: string): string | null => {
  const topicRules: { topic: string; keywords: string[] }[] = [
    { topic: 'work', keywords: ['工作', '上班', '职场', '同事', '老板', '领导', '项目', '任务', '辞职', '离职'] },
    { topic: 'love', keywords: ['爱', '喜欢', '恋爱', '感情', '爱情', '心动', '暗恋', '表白', '分手', '失恋', '前任'] },
    { topic: 'family', keywords: ['家庭', '爸妈', '父母', '家里', '家人', '亲情', '妈妈', '爸爸'] },
    { topic: 'friend', keywords: ['朋友', '友情', '闺蜜', '兄弟', '好朋友', '绝交', '吵架'] },
    { topic: 'sleep', keywords: ['失眠', '睡不着', '睡不好', '熬夜', '晚睡', '困', '睡不着觉', '失眠了'] },
    { topic: 'future', keywords: ['未来', '方向', '选择', '意义', '人生', '理想', '目标', '梦想'] },
  ];
  
  let maxScore = 0;
  let detectedTopic: string | null = null;
  
  for (const rule of topicRules) {
    let score = 0;
    for (const keyword of rule.keywords) {
      if (message.includes(keyword)) {
        score += keyword.length;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      detectedTopic = rule.topic;
    }
  }
  
  return maxScore > 0 ? detectedTopic : null;
};

export const getAIReply = (
  userMessage: string,
  context: ConversationContext = { lastEmotion: null, lastTopic: null, messageCount: 0, lastKeywords: [] }
): { reply: string; updatedContext: ConversationContext } => {
  const emotion = detectEmotion(userMessage);
  const topic = detectTopic(userMessage);
  
  let bestRule: EnhancedReplyRule | null = null;
  let bestScore = 0;
  
  for (const rule of replyRules) {
    const score = calculateMatchScore(userMessage, rule);
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }
  
  let reply: string;
  
  if (bestRule && bestScore > 0) {
    const ruleReplies = bestRule.replies;
    
    if (context.lastEmotion === emotion && emotion && context.messageCount > 0) {
      reply = ruleReplies[Math.min(context.messageCount, ruleReplies.length - 1)];
    } else {
      reply = ruleReplies[Math.floor(Math.random() * Math.min(3, ruleReplies.length))];
    }
    
    if (bestRule.followUps && bestRule.followUps.length > 0 && Math.random() > 0.4) {
      const followUp = bestRule.followUps[Math.floor(Math.random() * bestRule.followUps.length)];
      if (!reply.includes(followUp) && reply.length < 80) {
        reply = reply + '\n\n' + followUp;
      }
    }
  } else {
    if (context.lastEmotion && context.messageCount < 3) {
      const emotionRule = replyRules.find(r => {
        if (context.lastEmotion === 'sad') return r.keywords.includes('难过');
        if (context.lastEmotion === 'anxious') return r.keywords.includes('焦虑');
        if (context.lastEmotion === 'happy') return r.keywords.includes('开心');
        if (context.lastEmotion === 'tired') return r.keywords.includes('累');
        if (context.lastEmotion === 'lonely') return r.keywords.includes('孤独');
        if (context.lastEmotion === 'confused') return r.keywords.includes('迷茫');
        return false;
      });
      
      if (emotionRule) {
        const idx = Math.min(context.messageCount, emotionRule.replies.length - 1);
        reply = emotionRule.replies[idx];
      } else {
        reply = defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
      }
    } else {
      reply = defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
    }
    
    if (Math.random() > 0.5) {
      const followUp = defaultFollowUps[Math.floor(Math.random() * defaultFollowUps.length)];
      if (reply.length < 60) {
        reply = reply + '\n\n' + followUp;
      }
    }
  }
  
  const matchedKeywords = bestRule 
    ? bestRule.keywords.filter(k => userMessage.toLowerCase().includes(k.toLowerCase()))
    : [];
  
  const updatedContext: ConversationContext = {
    lastEmotion: emotion || context.lastEmotion,
    lastTopic: topic || context.lastTopic,
    messageCount: (emotion === context.lastEmotion ? context.messageCount + 1 : 1),
    lastKeywords: matchedKeywords.length > 0 ? matchedKeywords : context.lastKeywords,
  };
  
  return { reply, updatedContext };
};
