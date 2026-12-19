import verseIndex from './verseEmbeddings.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const HF_URL = 'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2/pipeline/feature-extraction';
const MODEL = 'openai/gpt-oss-120b';

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; normA += a[i] * a[i]; normB += b[i] * b[i]; }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

async function getQueryEmbedding(question, token) {
  const response = await fetch(HF_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputs: question, options: { wait_for_model: true } }),
  });
  if (!response.ok) throw new Error(`Embedding service returned ${response.status}: ${(await response.text()).slice(0, 250)}`);
  const result = await response.json();
  let vector = result;
  if (Array.isArray(result?.[0]) && typeof result[0][0] === 'number') {
    vector = result.length === 1 ? result[0] : result.reduce((sum, token) => sum.map((value, i) => value + token[i]), Array(result[0].length).fill(0)).map(value => value / result.length);
  } else if (Array.isArray(result?.[0]?.[0])) {
    vector = result[0];\n  }\n  if (Array.isArray(vector?.[0])) {
    const tokens = vector;
    const dimensions = tokens[0].length;
    vector = Array(dimensions).fill(0);
    for (const token of tokens) for (let i = 0; i < dimensions; i++) vector[i] += token[i];
    vector = vector.map(value => value / tokens.length);
  }
  if (!Array.isArray(vector) || typeof vector[0] !== 'number') throw new Error('The embedding service returned an unexpected response.');
  return vector;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed.' }); }
  const groqKey = process.env.GROQ_API_KEY;
  const hfToken = process.env.HF_TOKEN;
  if (!groqKey || !hfToken) return res.status(503).json({ error: 'The Gita guide is not configured yet. Add GROQ_API_KEY and HF_TOKEN to the Vercel environment variables, then redeploy.' });
  if (!verseIndex.length) return res.status(503).json({ error: 'The verse index is missing. Ensure HF_TOKEN is available during the Vercel build, then redeploy.' });

  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question) return res.status(400).json({ error: 'Please enter a question.' });
  if (question.length > 1000) return res.status(400).json({ error: 'Please keep your question under 1,000 characters.' });

  try {
    const queryVector = await getQueryEmbedding(question, hfToken);
    const matches = verseIndex.map(item => ({ ...item, score: cosineSimilarity(queryVector, item.embedding) }))
      .sort((a, b) => b.score - a.score).slice(0, 5);
    const context = matches.map((v, i) => `[Source ${i + 1}: Bhagavad Gita ${v.chapter}.${v.verse} | ${v.id}]\n${v.text}`).join('\n\n');
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6).filter(m => ['user', 'assistant'].includes(m?.role) && typeof m?.content === 'string').map(m => ({ role: m.role, content: m.content.slice(0, 2000) })) : [];
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL, temperature: 0.25, max_completion_tokens: 900,
        messages: [
          { role: 'system', content: `You are Tattva, a thoughtful Bhagavad Gita study companion. Answer the user's question using ONLY the retrieved Bhagavad Gita verse context below as scriptural evidence. Do not invent quotations, verse numbers, or teachings. Explain the relevant teaching in clear, compassionate, practical language. Distinguish your explanation from the verse's literal translation. Cite supporting verses inline as (Bhagavad Gita X.Y). If the retrieved verses do not adequately support an answer, say honestly that the available verses do not establish a clear answer; you may suggest what to read next, but do not fabricate. Do not claim to be a guru or give absolute religious rulings. Keep answers focused and useful.\n\nRETRIEVED VERSE CONTEXT:\n${context}` },
          ...history, { role: 'user', content: question },
        ],
      }),
    });
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({ error: payload?.error?.message || 'Groq could not generate a response. Please try again.' });
    const answer = payload?.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
    return res.status(200).json({ answer, sources: matches.map(({ id, chapter, verse, score }) => ({ id, chapter, verse, relevance: Number(score.toFixed(3)) })) });
  } catch (error) {
    console.error('Tattva Gita chat error:', error);
    return res.status(502).json({ error: 'The Gita guide is temporarily unavailable. Please try again in a moment.' });
  }
}
