// Speaks text with Pocket TTS, which runs in a web worker (public/tts/pocket-worker.js).
// The model downloads once (about 200 MB) and is kept in the browser's cache.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

let worker = null;
let nextJobId = 1;
const jobs = new Map();
const listeners = new Set();
let audioContext = null;
let currentSource = null;

function notify(event) {
  for (const listener of listeners) listener(event);
}

function getWorker() {
  if (worker) return worker;
  worker = new Worker(`${basePath}/tts/pocket-worker.js`, { type: "module" });
  worker.onmessage = ({ data }) => {
    if (data.type === "progress") {
      notify({ type: "progress", loaded: data.loaded, total: data.total, cached: data.cached });
      return;
    }
    if (data.type === "ready") {
      notify({ type: "ready" });
      return;
    }
    const job = jobs.get(data.id);
    if (!job) return;
    if (data.type === "done") {
      jobs.delete(data.id);
      job.resolve(data);
    } else if (data.type === "error") {
      jobs.delete(data.id);
      job.reject(new Error(data.message));
    }
  };
  return worker;
}

export function onTtsEvent(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function stopSpeaking() {
  if (currentSource) {
    currentSource.onended = null;
    currentSource.stop();
    currentSource = null;
  }
}

function synthesize(text, voice) {
  const id = nextJobId++;
  return new Promise((resolve, reject) => {
    jobs.set(id, { resolve, reject });
    getWorker().postMessage({ id, text, voice });
  });
}

function joinChunks(chunks) {
  const out = new Float32Array(chunks.reduce((sum, c) => sum + c.audio.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk.audio, offset);
    offset += chunk.audio.length;
  }
  return out;
}

// Call from a click or key handler first, so browsers allow audio to play later.
export function unlockAudio() {
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") audioContext.resume();
}

export async function speak(text, voice) {
  stopSpeaking();
  unlockAudio();
  const result = await synthesize(text, voice);
  const samples = joinChunks(result.chunks);
  const buffer = audioContext.createBuffer(1, samples.length, result.rate);
  buffer.copyToChannel(samples, 0);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  currentSource = source;
  return new Promise((resolve) => {
    source.onended = () => {
      if (currentSource === source) currentSource = null;
      resolve();
    };
    source.start();
  });
}
