// The backend indexes each file in order: queued, chunking, embedding, storing, done (or failed).
const ORDER = { queued: 0, chunking: 1, embedding: 2, storing: 3, done: 4 }
const STEPS = [
  { key: 'chunking', label: 'Chunking', order: 1 },
  { key: 'embedding', label: 'Embedding', order: 2 },
  { key: 'vectors', label: 'Vectors', order: 3 },
]

// A file imported a moment ago has no stage yet; it is about to be queued.
const stageOf = (stages, name) => stages[name] ?? 'queued'

export function isIndexing(folder) {
  return folder.files.some((name) => !['done', 'failed'].includes(stageOf(folder.stages, name)))
}

// One StatusMark status per step for the folder's files as a whole. Failed files drop
// out of the count; if every file failed, every step shows failed.
export function pipelineSteps(folder) {
  const all = folder.files.map((name) => stageOf(folder.stages, name))
  const live = all.filter((stage) => stage !== 'failed').map((stage) => ORDER[stage])
  const failed = all.length - live.length
  const steps = STEPS.map(({ key, label, order }) => {
    if (!live.length) return { key, label, status: 'failed' }
    const passed = live.filter((o) => o > order).length
    if (passed === live.length) return { key, label, status: 'done' }
    if (!live.some((o) => o === order)) return { key, label, status: 'pending' }
    // With several files the ring fills as they finish; with one it spins.
    return { key, label, status: 'running', progress: live.length > 1 ? passed / live.length : undefined }
  })
  return { steps, failed }
}

// The Dashboard's single mark: spinning while any file is in the pipeline, Ready once
// every file is done or failed, failed only if no file could be read.
export function overallStatus(folder) {
  const { steps } = pipelineSteps(folder)
  if (steps.every((s) => s.status === 'failed')) return 'failed'
  return isIndexing(folder) ? 'running' : 'done'
}
