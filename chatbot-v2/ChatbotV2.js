const { NlpManager } = require('node-nlp');
const {
  INTENTS,
  FALLBACK_REPLIES,
  CRISIS_KEYWORDS,
  TOOL_RESPONSES
} = require('./intents');

class ChatbotV2 {
  constructor() {
    this.manager = new NlpManager({ languages: ['en'], forceNER: true });
    this.ready = this.train();
  }

  async train() {
    for (const intent of INTENTS) {
      for (const phrase of intent.trainingPhrases) {
        this.manager.addDocument('en', phrase, intent.name);
      }

      for (const reply of intent.replies) {
        this.manager.addAnswer('en', intent.name, reply);
      }
    }

    for (const reply of FALLBACK_REPLIES) {
      this.manager.addAnswer('en', 'None', reply);
    }

    await this.manager.train();
  }

  pickVariant(items, offset = 0) {
    if (!items || items.length === 0) return '';
    return items[(offset + Math.floor(Math.random() * items.length)) % items.length];
  }

  getIntentConfig(intentName) {
    return INTENTS.find((intent) => intent.name === intentName) || null;
  }

  buildCrisisReply() {
    return [
      "I'm really glad you said that out loud.",
      'If you might act on these thoughts or feel in immediate danger, please contact local emergency services right now or reach out to a crisis helpline immediately.',
      'If you can, tell a trusted person near you what is happening and stay with someone rather than being alone.'
    ].join(' ');
  }

  normalizeText(message) {
    return (message || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  scorePatternMatches(text, patterns, weight = 1) {
    let score = 0;
    for (const pattern of patterns) {
      if (pattern.test(text)) score += weight;
    }
    return score;
  }

  detectCrisis(message, session = {}) {
    const lower = this.normalizeText(message);
    const recentMessages = Array.isArray(session.recentUserMessages) ? session.recentUserMessages : [];
    const priorText = recentMessages.map((entry) => this.normalizeText(entry)).join(' ');

    if (CRISIS_KEYWORDS.some((keyword) => lower.includes(keyword))) {
      return { detected: true, score: 100, reason: 'explicit_keyword' };
    }

    const hopelessnessPatterns = [
      /\b(no point|pointless|meaningless|nothing matters)\b/,
      /\b(can't do this anymore|cannot do this anymore|done with everything)\b/,
      /\b(i'm a burden|i am a burden|better off without me)\b/,
      /\b(i want to disappear|wish i could disappear|wish i was gone)\b/,
      /\b(don't want to wake up|do not want to wake up)\b/,
      /\b(no reason to keep going|no reason to go on)\b/
    ];

    const selfHarmPatterns = [
      /\b(hurt myself|harm myself|self harm)\b/,
      /\b(cut myself|cutting myself)\b/,
      /\b(end this|end everything)\b/
    ];

    const despairPatterns = [
      /\b(i give up|i've given up|i have given up)\b/,
      /\b(i'm broken|i am broken|i feel broken)\b/,
      /\b(i can't go on|i cannot go on)\b/,
      /\b(everyone would be better without me)\b/,
      /\b(i don't want to be here|i do not want to be here)\b/
    ];

    const highDistressPatterns = [
      /\b(i'm not safe|i am not safe|unsafe with myself)\b/,
      /\b(i'm scared of what i'll do|i am scared of what i will do)\b/,
      /\b(i might do something bad|i might hurt myself)\b/
    ];

    let score = 0;
    score += this.scorePatternMatches(lower, hopelessnessPatterns, 3);
    score += this.scorePatternMatches(lower, despairPatterns, 4);
    score += this.scorePatternMatches(lower, selfHarmPatterns, 6);
    score += this.scorePatternMatches(lower, highDistressPatterns, 7);

    const turnCount = session.turnCount || 0;
    const previousIntent = session.lastIntent;
    const distressAnchors = [
      /\b(empty|numb|hopeless|worthless|done|broken|trapped|alone|disappear|gone)\b/,
      /\b(can't do this|cannot do this|too much|not safe|no point)\b/
    ];
    const currentHasDistressAnchor = this.scorePatternMatches(lower, distressAnchors, 1) > 0;

    if (
      turnCount > 0 &&
      currentHasDistressAnchor &&
      (previousIntent === 'sadness' || previousIntent === 'grief' || previousIntent === 'burnout' || previousIntent === 'crisis')
    ) {
      score += this.scorePatternMatches(priorText, hopelessnessPatterns, 1);
      score += this.scorePatternMatches(priorText, despairPatterns, 1);
    }

    const severeWords = [
      'empty',
      'numb',
      'hopeless',
      'worthless',
      'trapped',
      'done',
      'gone'
    ];
    const severeWordHits = severeWords.filter((word) => lower.includes(word)).length;
    if (severeWordHits >= 2) score += 2;

    return {
      detected: score >= 6,
      score,
      reason: score >= 6 ? 'pattern_score' : 'none'
    };
  }

  shouldOfferTool(session, intentConfig) {
    if (!intentConfig?.tools?.length) return false;
    const turns = session.turnCount || 0;
    return turns === 0 || turns % 2 === 1;
  }

  composeReply({ baseReply, followUp, toolReply, useContinuation }) {
    const parts = [];

    parts.push(baseReply);

    if (useContinuation) {
      parts.push('We can keep this simple and take just the next small step.');
    }

    if (toolReply) {
      parts.push(toolReply);
    }

    if (followUp) {
      parts.push(followUp);
    }

    return parts.join(' ');
  }

  async processMessage(message, session = {}) {
    await this.ready;

    const trimmed = (message || '').trim();
    if (!trimmed) {
      return {
        intent: 'general',
        response: 'Please send a message so I can respond.',
        reply: 'Please send a message so I can respond.',
        requiresEscalation: false,
        session
      };
    }

    const recentUserMessages = [...(session.recentUserMessages || []), trimmed].slice(-3);
    const crisis = this.detectCrisis(trimmed, {
      ...session,
      recentUserMessages
    });

    if (crisis.detected) {
      const response = this.buildCrisisReply();
      return {
        intent: 'crisis',
        response,
        reply: response,
        requiresEscalation: true,
        session: {
          ...session,
          lastIntent: 'crisis',
          turnCount: (session.turnCount || 0) + 1,
          recentUserMessages
        }
      };
    }

    const nlpResult = await this.manager.process('en', trimmed);
    const detectedIntent = nlpResult.intent === 'None' ? 'general' : nlpResult.intent;
    const previousIntent = session.lastIntent || null;
    const stayingOnSameTopic = previousIntent && previousIntent === detectedIntent;
    const intentConfig = this.getIntentConfig(detectedIntent);

    const baseReply =
      nlpResult.answer ||
      this.pickVariant(intentConfig?.replies || FALLBACK_REPLIES, session.turnCount || 0);

    const followUp = this.pickVariant(intentConfig?.followUps || [
      'Would you like to tell me a bit more about that?',
      'What part of this feels biggest right now?'
    ], (session.turnCount || 0) + 1);

    let toolReply = '';
    if (this.shouldOfferTool(session, intentConfig)) {
      const toolName = this.pickVariant(intentConfig?.tools || []);
      if (toolName) {
        toolReply = this.pickVariant(TOOL_RESPONSES[toolName], session.turnCount || 0);
      }
    }

    const response = this.composeReply({
      baseReply,
      followUp,
      toolReply,
      useContinuation: stayingOnSameTopic
    });

    return {
      intent: detectedIntent,
      response,
      reply: response,
      requiresEscalation: false,
      session: {
        ...session,
        lastIntent: detectedIntent,
        turnCount: (session.turnCount || 0) + 1,
        lastToolUsed: toolReply || session.lastToolUsed || null,
        recentUserMessages
      },
      meta: {
        matchedIntent: nlpResult.intent,
        score: nlpResult.score
      }
    };
  }
}

module.exports = ChatbotV2;
