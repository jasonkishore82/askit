// Picks the document text sent with a question. This runs in the browser until the
// backend's embeddings exist: short folders go in whole, longer ones are cut into
// chunks and the chunks that share the most words with the question are kept.
const FULL_TEXT_LIMIT = 24000;
const MIN_TERM_LENGTH = 3;

function queryTerms(question) {
  return new Set(
    question
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((term) => term.length >= MIN_TERM_LENGTH)
  );
}

function chunkText(text, size, overlap) {
  const step = Math.max(1, size - overlap);
  const chunks = [];
  for (let start = 0; start < text.length; start += step) {
    chunks.push(text.slice(start, start + size));
    if (start + size >= text.length) break;
  }
  return chunks;
}

function scoreChunk(chunk, terms) {
  const words = chunk.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  return words.reduce((score, word) => score + (terms.has(word) ? 1 : 0), 0);
}

// readable: [{ name, text }]. Returns [{ name, text }] to place in the prompt.
export function selectPassages(readable, question, { chunkSize, chunkOverlap, topK }) {
  const total = readable.reduce((sum, doc) => sum + doc.text.length, 0);
  if (total <= FULL_TEXT_LIMIT) return readable;

  const terms = queryTerms(question);
  return readable
    .flatMap((doc) => chunkText(doc.text, chunkSize, chunkOverlap).map((text) => ({ name: doc.name, text })))
    .map((passage) => ({ ...passage, score: scoreChunk(passage.text, terms) }))
    .filter((passage) => passage.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, topK))
    .map(({ name, text }) => ({ name, text }));
}
