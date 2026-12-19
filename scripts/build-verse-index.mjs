import { readFile, writeFile } from 'node:fs/promises';

const token = process.env.HF_TOKEN;
if (!token) {
  console.log('HF_TOKEN not set; skipping verse-index generation (local/CI build). Set HF_TOKEN in Vercel to build the semantic index.');
  process.exit(0);
}

const { verses } = JSON.parse(await readFile(new URL('../src/data/gita.json', import.meta.url), 'utf8'));
const model = 'sentence-transformers/all-MiniLM-L6-v2';
const endpoint = `https://router.huggingface.co/hf-inference/models/${model}/pipeline/feature-extraction`;
const batchSize = 16;
const index = [];

function meanPool(tokenVectors) {\n  const dimensions = tokenVectors[0].length;\n  const pooled = Array(dimensions).fill(0);\n  for (const token of tokenVectors) for (let i = 0; i < dimensions; i++) pooled[i] += token[i];\n  return pooled.map(value => value / tokenVectors.length);\n}\n\nasync function embedBatch(texts) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs: texts, options: { wait_for_model: true } }),
    });
    if (response.ok) {
      const vectors = await response.json();
      if (Array.isArray(vectors) && vectors.length === texts.length && Array.isArray(vectors[0])) return vectors.map(vector => Array.isArray(vector[0]) ? meanPool(vector) : vector);
      if (texts.length === 1 && Array.isArray(vectors) && typeof vectors[0] === 'number') return [vectors];
      throw new Error('Unexpected embedding response shape from Hugging Face.');
    }
    const detail = await response.text();
    if (![429, 503].includes(response.status) || attempt === 3) throw new Error(`Hugging Face embedding request failed (${response.status}): ${detail.slice(0, 400)}`);
    await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)));
  }
}

for (let start = 0; start < verses.length; start += batchSize) {
  const batch = verses.slice(start, start + batchSize);
  const texts = batch.map(v => `Bhagavad Gita chapter ${v.chapter}, verse ${v.verse}. Sanskrit: ${v.sanskrit}. Transliteration: ${v.transliteration}. English translation: ${v.english || v.english_alt || ''}`);
  const vectors = await embedBatch(texts);
  batch.forEach((verse, i) => index.push({
    id: verse.id, chapter: verse.chapter, verse: verse.verse,
    text: verse.english || verse.english_alt || '', embedding: vectors[i].map(n => Number(Number(n).toFixed(6))),
  }));
  console.log(`Embedded ${Math.min(start + batch.length, verses.length)}/${verses.length} verses`);
}

await writeFile(new URL('../api/verseEmbeddings.js', import.meta.url), `// Generated during the Vercel build. Do not edit by hand.\nexport default ${JSON.stringify(index)};\n`);
console.log(`Wrote semantic index for ${index.length} Bhagavad Gita verses.`);
