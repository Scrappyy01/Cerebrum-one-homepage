// Local stand-in for the OpenAI Responses API, for testing the assistant end to end without a key.
// It streams back the first sentences of approved source 1 with a [1] citation, so tests can check the
// plumbing: retrieval, streaming, citations and both interfaces. It says nothing about answer quality.
//
//   node scripts/mock-openai.mjs [port]        (default 4010)
//   OPENAI_BASE_URL=http://127.0.0.1:4010/v1 OPENAI_API_KEY=test npm run dev

import { createServer } from 'node:http';

const port = Number(process.argv[2] || 4010);

createServer((req, res) => {
  if (req.method !== 'POST' || !req.url.endsWith('/responses')) {
    res.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { message: 'Not found' } }));
    return;
  }
  if (!req.headers.authorization?.startsWith('Bearer ')) {
    res.writeHead(401, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { message: 'Missing key' } }));
    return;
  }
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', async () => {
    const body = JSON.parse(raw);
    const first = /<source number="1"[^>]*>\n([\s\S]*?)(\nQualifications to keep:|\n<\/source>)/.exec(body.instructions ?? '')?.[1] ?? '';
    const sentences = first.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]/g) ?? [first];
    const answer = `${sentences.slice(0, 2).join('').trim()} [1]`;
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    const emit = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    emit('response.created', { response: { model: body.model } });
    for (const piece of answer.match(/.{1,24}/gs) ?? []) {
      emit('response.output_text.delta', { delta: piece });
      await new Promise((r) => setTimeout(r, 15));
    }
    emit('response.completed', { response: { status: 'completed' } });
    res.end();
  });
}).listen(port, '127.0.0.1', () => console.log(`Mock OpenAI Responses API on http://127.0.0.1:${port}/v1`));
