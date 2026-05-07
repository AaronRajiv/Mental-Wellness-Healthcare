const INTENTS = [
  {
    name: 'greeting',
    trainingPhrases: [
      'hello',
      'hi',
      'hey',
      'good morning',
      'good evening',
      'howdy',
      'is anyone there',
      'can we talk',
      'i need someone to talk to',
      'i just need to talk',
      'are you there',
      'can you help me'
    ],
    replies: [
      "Hi, I'm here with you. How are you feeling today?",
      "Hello. You can tell me what's been on your mind lately.",
      "Hey there. What feels most important for you right now?",
      "I'm here to listen. How has your day been feeling emotionally?"
    ],
    followUps: [
      'Would you like to talk about stress, sleep, sadness, or something else?',
      'If you want, start with one word for how today feels.'
    ]
  },
  {
    name: 'anxiety',
    trainingPhrases: [
      'I feel anxious',
      'I have anxiety',
      'I am nervous',
      'I am panicking',
      'I feel worried',
      'my chest feels tight',
      'my mind is racing',
      'I cannot calm down',
      'I am overthinking',
      'I feel unsafe',
      'my thoughts will not stop',
      'i keep imagining the worst',
      'i feel on edge',
      'i am spiraling',
      'i feel like something bad is going to happen',
      'my heart is pounding',
      'i cannot breathe properly',
      'i feel out of control'
    ],
    replies: [
      "That sounds really intense. Let's slow it down together for a moment.",
      "Anxiety can make everything feel urgent. We can take this one step at a time.",
      "I'm sorry you're feeling this wound up. We can focus on grounding first.",
      "When anxiety spikes, small steady steps can help more than big solutions."
    ],
    followUps: [
      'Would a 30-second breathing exercise help right now?',
      'Does this feel more like racing thoughts, body tension, or panic?',
      'What seems to be triggering it most right now?'
    ],
    tools: ['breathing', 'grounding']
  },
  {
    name: 'stress',
    trainingPhrases: [
      'I am stressed',
      'I feel stressed',
      'I feel pressure',
      'I am overwhelmed',
      'there is too much going on',
      'I cannot keep up',
      'I am mentally exhausted',
      'work is too much',
      'college is too much',
      'I feel overloaded',
      'everything is piling up',
      'i have too much on my plate',
      'i do not know where to start',
      'there is too much expected of me',
      'i feel stretched too thin',
      'my responsibilities are crushing me'
    ],
    replies: [
      "That sounds like a lot to carry at once. We can sort it into smaller pieces.",
      "Stress often makes everything pile together. Let's name the heaviest part first.",
      "It makes sense that you're feeling stretched thin.",
      "When you're overwhelmed, reducing the next step can help more than solving everything."
    ],
    followUps: [
      'Is the biggest pressure coming from work, studies, family, or something else?',
      'Would it help to break the next hour into one tiny priority?',
      'Do you want practical coping ideas or just space to vent first?'
    ],
    tools: ['prioritize', 'reset']
  },
  {
    name: 'sadness',
    trainingPhrases: [
      'I feel sad',
      'I am down',
      'I feel low',
      'I feel empty',
      'I want to cry',
      'I feel heavy',
      'nothing feels good',
      'I feel hopeless',
      'I feel numb',
      'I am depressed',
      'i feel emotionally flat',
      'nothing feels worth it',
      'i do not feel like myself',
      'i cannot find joy in anything',
      'everything feels pointless',
      'i feel like shutting down',
      'i do not care about anything lately'
    ],
    replies: [
      "I'm sorry you're feeling this low. You don't have to carry it alone in this moment.",
      "That sounds painful. We can stay with it gently and not rush past it.",
      "Sadness can make everything feel heavier than usual.",
      "Thank you for saying it out loud. That takes effort when you're low."
    ],
    followUps: [
      'Has this been building for a while, or did something happen today?',
      'Would it help to talk about what triggered this feeling?',
      'Do you want comfort, reflection, or something practical right now?'
    ],
    tools: ['selfCompassion', 'journaling']
  },
  {
    name: 'sleep',
    trainingPhrases: [
      "I can't sleep",
      'I have insomnia',
      'I am tired',
      'I feel exhausted',
      'my sleep is bad',
      'I keep waking up',
      'I cannot rest',
      'I am not sleeping well',
      'i keep waking up anxious',
      'i dread going to bed',
      'my brain will not switch off at night',
      'i am awake until very late',
      'i wake up exhausted'
    ],
    replies: [
      "Poor sleep can affect everything. Let's look at tonight, not your whole life at once.",
      "Sleep problems can feel frustrating and lonely, especially when your mind won't switch off.",
      "That sounds draining. Rest trouble often needs a gentler wind-down, not more pressure.",
      "When sleep is off, the goal can be calm first and sleep second."
    ],
    followUps: [
      'Is it harder to fall asleep, stay asleep, or quiet your thoughts?',
      'Would you like a short wind-down routine idea?',
      'Has stress been affecting your sleep lately?'
    ],
    tools: ['sleepRoutine', 'breathing']
  },
  {
    name: 'loneliness',
    trainingPhrases: [
      'I feel lonely',
      'I feel alone',
      'no one understands me',
      'I have nobody to talk to',
      'I feel isolated',
      'I feel disconnected',
      'I feel left out',
      'i feel invisible',
      'nobody checks on me',
      'i feel like i do not matter to anyone',
      'i have no real support',
      'i feel alone even around people'
    ],
    replies: [
      "Feeling alone can hurt deeply, even when people are technically around.",
      "I'm sorry it feels so isolating right now.",
      "Loneliness can make the world feel quieter in the worst way.",
      "It makes sense that this would weigh on you."
    ],
    followUps: [
      'Do you feel emotionally alone, socially alone, or both?',
      'Is there anyone you trust even a little right now?',
      'Would it help to think of one gentle way to reconnect with someone?'
    ],
    tools: ['connectionStep', 'journaling']
  },
  {
    name: 'burnout',
    trainingPhrases: [
      'I am burnt out',
      'I feel burnt out',
      'I have burnout',
      'I am drained',
      'I cannot do this anymore',
      'I have no energy',
      'I am running on empty',
      'everything feels like a chore',
      'i cannot keep doing this',
      'i feel fried',
      'my brain feels cooked',
      'i am tired in a deeper way',
      'rest is not helping enough'
    ],
    replies: [
      "That sounds like more than ordinary tiredness. Burnout can flatten motivation and emotion together.",
      "When you're burnt out, even simple things can feel heavy.",
      "It makes sense that you're depleted if you've been pushing too long.",
      "You may need recovery, not just better productivity."
    ],
    followUps: [
      'What has been draining you most consistently?',
      'Are you mostly physically tired, emotionally numb, or both?',
      'Would it help to think about what you can pause, not just what you must do?'
    ],
    tools: ['reset', 'prioritize']
  },
  {
    name: 'motivation',
    trainingPhrases: [
      'I have no motivation',
      'I cannot focus',
      'I keep procrastinating',
      'I cannot get started',
      'I do not want to do anything',
      'I feel stuck',
      'I cannot be productive',
      'i cannot make myself begin',
      'even simple tasks feel huge',
      'i keep avoiding everything',
      'i know what to do but i cannot do it',
      'my brain refuses to focus'
    ],
    replies: [
      "When motivation disappears, starting tiny is often more realistic than trying to feel inspired.",
      "Feeling stuck doesn't mean you're lazy. It often means something underneath needs attention.",
      "Focus can drop when stress, fatigue, or sadness is already using up your energy.",
      "We can make the next step smaller if you want."
    ],
    followUps: [
      'Is this about one task, or everything lately?',
      'Would a 5-minute starter plan help?',
      'Do you think this is more stress, fear, or low energy?'
    ],
    tools: ['tinyStep', 'prioritize']
  },
  {
    name: 'anger',
    trainingPhrases: [
      'I am angry',
      'I feel angry',
      'I am irritated',
      'I am frustrated',
      'I want to yell',
      'I am so mad',
      'everything is annoying me',
      'i am snapping at people',
      'i feel rage building up',
      'i am angry at myself',
      'i feel irritated all the time'
    ],
    replies: [
      "Anger usually shows up for a reason. We can look at what it is trying to protect.",
      "That sounds really frustrating.",
      "When anger is high, slowing down the reaction can help create a little space.",
      "It makes sense that you're upset if something important feels crossed or ignored."
    ],
    followUps: [
      'Is this anger aimed at a person, a situation, or yourself?',
      'Would it help to cool down first or unpack the cause first?',
      'What feels most unfair about this?'
    ],
    tools: ['coolDown', 'journaling']
  },
  {
    name: 'grief',
    trainingPhrases: [
      'I lost someone',
      'someone died',
      'I am grieving',
      'I miss them',
      'I cannot get over the loss',
      'I lost a loved one',
      'I feel grief',
      'i cannot stop thinking about them',
      'it still does not feel real',
      'i feel broken after the loss',
      'i miss them all the time'
    ],
    replies: [
      "I'm really sorry for your loss.",
      "Grief can come in waves and change shape from one day to the next.",
      "Missing someone deeply can touch every part of the day.",
      "There isn't one right way to grieve, and you don't have to rush it."
    ],
    followUps: [
      'Do you want to share a little about the person or the loss?',
      'Is today a harder grief day than usual?',
      'Would it help to talk about what you miss most?'
    ],
    tools: ['memoryPrompt', 'selfCompassion']
  }
];

const FALLBACK_REPLIES = [
  "I'm here to listen. Can you tell me a little more about what's going on?",
  "Thank you for sharing that. What part of it feels hardest right now?",
  "I may not have the full picture yet, but I'm with you. Want to say more?",
  "Let's take it one step at a time. What feels most important in this moment?"
];

const CRISIS_KEYWORDS = [
  'suicide',
  'kill myself',
  'want to die',
  'end it all',
  'no reason to live',
  'self harm',
  'hurt myself',
  'i should die',
  'i do not want to be here',
  'better off without me',
  'everyone would be better without me',
  'i want it all to stop',
  'i cannot do this anymore',
  'i wish i could disappear',
  'i do not want to wake up',
  'i wish i was gone',
  'what is the point of living',
  'there is no point in living'
];

const TOOL_RESPONSES = {
  breathing: [
    'Try this with me: inhale for 4, hold for 4, exhale for 6. Repeat that three times.',
    'A quick reset: unclench your jaw, drop your shoulders, and take one slow breath out longer than in.'
  ],
  grounding: [
    'Try naming 5 things you can see, 4 you can feel, 3 you can hear, 2 you can smell, and 1 you can taste.',
    'Can you press your feet into the ground and notice the chair, floor, or bed supporting you right now?'
  ],
  prioritize: [
    'If everything feels urgent, pick just one thing that truly matters in the next hour and let the rest wait.',
    'A useful reset is to sort tasks into: must do now, can do later, and can drop for today.'
  ],
  reset: [
    'A small reset can help: drink water, stand up, stretch, and step away from the screen for two minutes.',
    'Before solving everything, try one basic reset: water, air, posture, and one slower breath.'
  ],
  selfCompassion: [
    "Try speaking to yourself the way you'd speak to a close friend in the same situation.",
    'You do not have to earn kindness from yourself before you are struggling less.'
  ],
  journaling: [
    'A simple prompt: “What am I feeling, what triggered it, and what do I need most right now?”',
    'If words feel hard, try writing three short lines: “Today feels...”, “I wish...”, and “Right now I need...”'
  ],
  sleepRoutine: [
    'If you want, try a low-pressure wind-down: dim lights, no intense scrolling, and one calming activity for 15 minutes.',
    'Sometimes it helps to stop trying to force sleep and focus on rest: quiet breathing, low light, and no clock-checking.'
  ],
  connectionStep: [
    'A very small connection step could be sending one honest message like “I have been having a rough day, are you free later?”',
    'If reaching out feels hard, even reacting to one friend or family message can be a first step.'
  ],
  tinyStep: [
    'Shrink the task until it feels almost too easy: open the file, write one line, or work for just five minutes.',
    'Instead of “finish it,” try “start it badly for five minutes.” That often lowers the resistance.'
  ],
  coolDown: [
    'Before reacting, try pausing your body first: unclench your hands, lower your voice, and take one slower breath.',
    'If you can, step away briefly and name the real feeling under the anger: hurt, pressure, fear, or exhaustion.'
  ],
  memoryPrompt: [
    'If it feels okay, you could share one memory of them that comes to mind right now.',
    'Sometimes grief softens a little when you name one thing you miss, one thing you loved, or one thing you wish you could say.'
  ]
};

module.exports = {
  INTENTS,
  FALLBACK_REPLIES,
  CRISIS_KEYWORDS,
  TOOL_RESPONSES
};
