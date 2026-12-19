import { readFile, writeFile } from 'node:fs/promises';
import { pipeline, env } from '@huggingface/transformers';

// Use the public model files directly; Hugging Face Inference Provider credits are not required.
env.allowLocalModels = false;
env.useBrowserCache = false;

const { verses } = JSON.parse(await readFile(new URL('../src/data/gita.json', import.meta.url), 'utf8'));
const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
const index = [];

for (let start = 0; start < verses.length; start += 16) {
  const batch = verses.slice(start, start + 16);
  const texts = batch.map(v => `Bhagavad Gita chapter ${v.chapter}, verse ${v.verse}. Sanskrit: ${v.sanskrit}. Transliteration: ${v.transliteration}. English translation: ${v.english || v.english_alt || ''}`);
  const output = await extractor(texts, { pooling: 'mean', normalize: true });
  const vectors = output.tolist();
  batch.forEach((verse, i) => index.push({
    id: verse.id, chapter: verse.chapter, verse: verse.verse,
    text: verse.english || verse.english_alt || '', embedding: vectors[i].map(n => Number(Number(n).toFixed(6))),
  }));
  console.log(`Embedded ${Math.min(start + batch.length, verses.length)}/${verses.length} verses`);
}

await writeFile(new URL('../api/verseEmbeddings.js', import.meta.url), `// Generated during the Vercel build. Do not edit by hand.\nexport default ${JSON.stringify(index)};\n`);
console.log(`Wrote semantic index for ${index.length} Bhagavad Gita verses.`);
