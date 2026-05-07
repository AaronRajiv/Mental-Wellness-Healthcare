# Chatbot V2

This folder contains a separate, richer chatbot implementation that does **not** replace the current live chatbot.

## What it improves

- More intents than the current bot
- More training phrases per intent
- More varied replies
- Lightweight session memory
- Follow-up prompts so replies feel less repetitive
- Support tools like breathing, grounding, tiny-step planning, and sleep resets
- Crisis keyword detection with a stronger escalation message

## Files

- `ChatbotV2.js`: main chatbot class
- `intents.js`: intent catalog, replies, tools, and crisis keywords
- `demo.js`: local CLI demo

## Interface

The main method is:

```js
const result = await chatbot.processMessage(message, session);
```

It returns an object like:

```js
{
  intent,
  response,
  reply,
  requiresEscalation,
  session,
  meta
}
```

That keeps it close to the current backend route shape, so swapping later is simple.

## How to try it locally

From the project root:

```bash
node chatbot-v2/demo.js
```

## How to swap it into the project later

In [`backend/routes/chatbot.js`](/Users/aaronrajiv/Mini-Project/Mental-Wellness-Healthcare/backend/routes/chatbot.js), the current live version imports:

```js
const Chatbot = require('../../chatbot/chatbot');
```

To test this improved version later, you would change that line to:

```js
const Chatbot = require('../../chatbot-v2/ChatbotV2');
```

If you want session continuity as well, the route should pass a session object into `processMessage()` and store the returned session state per user.
