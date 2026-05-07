const readline = require('readline');
const ChatbotV2 = require('./ChatbotV2');

async function run() {
  const bot = new ChatbotV2();
  let session = {};

  await bot.ready;
  console.log('Chatbot V2 demo ready. Type "exit" to quit.\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'you> '
  });

  rl.prompt();

  rl.on('line', async (line) => {
    const input = line.trim();
    if (!input || input.toLowerCase() === 'exit') {
      rl.close();
      return;
    }

    const result = await bot.processMessage(input, session);
    session = result.session || session;

    console.log(`bot> ${result.response}\n`);
    rl.prompt();
  });
}

run().catch((error) => {
  console.error('Demo failed:', error);
  process.exit(1);
});
