import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const API_KEY = process.env.SAMBANOVA_API_KEY;
const MODEL = process.env.SAMBANOVA_MODEL || 'GLM-5.3';
const API_URL = process.env.SAMBANOVA_BASE_URL || 'https://api.sambanova.ai/v1';

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.get('/api/status', (_req, res) => {
  res.json({ provider: API_KEY ? 'SambaNova' : 'local-fallback', configured: Boolean(API_KEY), model: API_KEY ? MODEL : null });
});

app.post('/api/chat', async (req, res) => {
  if (!API_KEY) return res.status(503).json({ error: 'SambaNova API key is not configured' });
  const input = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const messages = input
    .filter(item => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
    .slice(-16)
    .map(item => ({ role: item.role, content: item.content.slice(0, 6000) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'A user message is required' });
  }

  try {
    const upstream = await fetch(`${API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{
          role: 'system',
          content: 'Ты NOVA — дружелюбный, естественный цифровой собеседник. Общайся на русском, если пользователь пишет по-русски. Отвечай содержательно и по существу, учитывай контекст последних сообщений, не повторяй шаблонные фразы. Будь тёплой, но не навязчивой. Не выдумывай факты, личный опыт или доступ к интернету. Если вопрос неоднозначен — уточни. Не утверждай, что ты человек.'
        }, ...messages],
        temperature: 0.7,
        max_tokens: 800,
      }),
      signal: AbortSignal.timeout(45000),
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('SambaNova API error:', upstream.status, payload?.error?.message || payload?.message || 'unknown error');
      return res.status(502).json({ error: 'SambaNova request failed' });
    }
    const reply = payload?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      return res.status(502).json({ error: 'SambaNova returned an empty response' });
    }
    res.json({ reply: reply.trim(), model: MODEL });
  } catch (error) {
    console.error('SambaNova connection error:', error.message);
    res.status(502).json({ error: 'Could not reach SambaNova' });
  }
});

const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`NOVA server listening on port ${PORT}`);
});
