import verseIndex from './verseEmbeddings.js';
import { pipeline, env } from '@huggingface/transformers';
import { mkdir } from 'node:fs/promises';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
env.allowLocalModels = false;
env.useBrowserCache = false;
// Vercel's /var/task filesystem is read-only. Keep downloaded model files in writable /tmp.
env.cacheDir = '/tmp/tattva-transformers-cache';

let extractorPromise;
function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      await mkdir(env.cacheDir, { recursive: true });
      return pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    })();
  }
  return extractorPromise;
}

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; normA += a[i] * a[i]; normB += b[i] * b[i]; }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

async function getQueryEmbedding(question) {
  const extractor = await getExtractor();
  const output = await extractor(question, { pooling: 'mean', normalize: true });
  return output.tolist()[0];
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed.' }); }
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return res.status(503).json({ error: 'The Gita guide is not configured yet. Add GROQ_API_KEY to Vercel environment variables, then redeploy.' });
  if (!Array.isArray(verseIndex) || !verseIndex.length) return res.status(503).json({ error: 'The verse index is missing. Redeploy so the semantic verse index can be generated.' });

  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question && req.body?.mode !== 'daily') return res.status(400).json({ error: 'Please enter a question.' });
  if (question.length > 1000) return res.status(400).json({ error: 'Please keep your question under 1,000 characters.' });

  if (req.body?.mode === 'daily') {
    const verseId = typeof req.body?.verseId === 'string' ? req.body.verseId : '';
    const verse = verseIndex.find(item => item.id === verseId);
    if (!verse) return res.status(404).json({ error: 'The selected daily verse could not be found.' });
    try {
      const response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: MODEL, temperature: 0.35, max_completion_tokens: 420,
          messages: [
            { role: 'system', content: 'You are Tattva, a warm and thoughtful Bhagavad Gita companion. Explain only the supplied verse in accessible, spiritually sensitive language. Give the central meaning, a little context if it can be safely inferred, and one practical way to carry the teaching into daily life. Do not invent context, claim this is the only interpretation, or add unsupported scripture quotations. Write 2–3 short paragraphs, without headings or markdown lists. Make it feel like a calm daily reflection, not a lecture.' },
            { role: 'user', content: `Give today’s reflection for Bhagavad Gita ${verse.chapter}.${verse.verse}. Translation context: ${verse.text}` }
          ]
        })
      });
      const payload = await response.json();
      if (!response.ok) return res.status(502).json({ error: payload?.error?.message || 'Groq could not prepare today’s reflection.' });
      const answer = payload?.choices?.[0]?.message?.content?.trim();
      if (!answer) return res.status(502).json({ error: 'The model returned an empty daily reflection.' });
      return res.status(200).json({ answer, verseId: verse.id, chapter: verse.chapter, verse: verse.verse });
    } catch (error) {
      console.error('Tattva daily wisdom error:', error);
      return res.status(502).json({ error: 'Today’s reflection is temporarily unavailable.' });
    }
  }

  let stage = 'loading embedding model';
  try {
    const queryVector = await getQueryEmbedding(question);
    stage = 'searching verse index';
    const matches = verseIndex.map(item => ({ ...item, score: cosineSimilarity(queryVector, item.embedding) }))
      .sort((a, b) => b.score - a.score).slice(0, 5);
    const context = matches.map((v, i) => `[Source ${i + 1}: Bhagavad Gita ${v.chapter}.${v.verse} | ${v.id}]\n${v.text}`).join('\n\n');
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6).filter(m => ['user', 'assistant'].includes(m?.role) && typeof m?.content === 'string').map(m => ({ role: m.role, content: m.content.slice(0, 2000) })) : [];
    stage = 'calling Groq API';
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
    stage = 'reading Groq response';
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({ error: payload?.error?.message || 'Groq could not generate a response. Please try again.' });
    const answer = payload?.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
    return res.status(200).json({ answer, sources: matches.map(({ id, chapter, verse, score }) => ({ id, chapter, verse, relevance: Number(score.toFixed(3)) })) });
  } catch (error) {
    console.error('Tattva Gita chat error:', { stage, message: error?.message, stack: error?.stack });
    return res.status(502).json({ error: 'The Gita guide is temporarily unavailable. Please try again in a moment.', diagnostic: { stage, message: String(error?.message || 'Unknown server error').slice(0, 240) } });
  }
}
