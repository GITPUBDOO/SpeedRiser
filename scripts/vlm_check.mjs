import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['home.png', 'race-center.png', 'race-calendar.png', 'premium.png'];
const zai = await ZAI.create();
for (const f of files) {
  const b64 = fs.readFileSync('/tmp/render/' + f).toString('base64');
  const r = await zai.chat.completions.createVision({
    model: "glm-4.6v",
    messages: [{
      thinking: { type: "disabled" },
      role: 'user', content: [
        { type: 'text', text: 'This is a screenshot of a Formula 1 analytics webpage (dark navy design). In 2-3 sentences: describe what you see, confirm whether the page looks properly rendered (not broken/blank/misaligned), and note any visual problems such as overlapping text, empty charts, or broken layout.' },
        { type: 'image_url', image_url: { url: 'data:image/png;base64,' + b64 } },
      ],
    }],
  });
  console.log('=== ' + f + ' ===');
  console.log(r.choices[0]?.message?.content || 'NO RESPONSE');
}
