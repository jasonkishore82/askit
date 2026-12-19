import { useRef, useState } from 'react'
import FolderFloat from './FolderFloat'
import FileChip from './FileChip'
import StatusMark from './StatusMark'
import { overallStatus, pipelineSteps } from '../pipeline'
import { FOLDER_COLORS } from '../folderColors'

// More floating files than this crowd the space above the folder. The backend
// lists files newest first, so these are the latest imports.
const MAX_SHOWN = 6

function RenameInput({ name, accent, onDone }) {
  const [draft, setDraft] = useState(name)
  // Enter commits and unmounts the input; this stops the blur that may follow from committing twice.
  const done = useRef(false)

  function finish(save) {
    if (done.current) return
    done.current = true
    const next = draft.trim()
    onDone(save && next && next !== name ? next : null)
  }

  return (
    <div className="folder-rename" style={{ '--folder-accent': accent }}>
      <input
        className="folder-rename__input"
        aria-label="Folder name"
        aria-describedby="folder-rename-hint"
        value={draft}
        maxLength={100}
        autoFocus
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') finish(true)
          if (e.key === 'Escape') finish(false)
        }}
        onBlur={() => finish(true)}
      />
      <span id="folder-rename-hint" className="folder-rename__hint">
        Enter to save · Esc to cancel
      </span>
    </div>
  )
}

// Files from a drop, without any directories: the backend imports files only.
function droppedFiles(dataTransfer) {
  const result = { files: [], skippedFolders: 0 }
  for (const item of dataTransfer.items) {
    if (item.kind !== 'file') continue
    if (item.webkitGetAsEntry?.()?.isDirectory) result.skippedFolders += 1
    else result.files.push(item.getAsFile())
  }
  return result
}

// Shown under the folder while it is hovered. The Dashboard gets one mark (indexing or
// ready); For Nerds (`detailed`) gets each step of the pipeline.
function PipelineStatus({ files, stages, detailed }) {
  if (!detailed) {
    const status = overallStatus({ files, stages })
    return (
      <div className="folder-pipeline">
        <StatusMark
          status={status}
          label={{ running: 'Indexing', done: 'Ready', failed: 'Could not read the files' }[status]}
          color={status === 'failed' ? 'var(--danger)' : 'var(--success)'}
          doneColor="var(--success)"
          errorColor="var(--danger)"
          size={14}
          fontSize={12}
          strike={false}
        />
      </div>
    )
  }
  const { steps, failed } = pipelineSteps({ files, stages })
  return (
    <div className="folder-pipeline" aria-label="Indexing">
      {steps.map((step) => (
        <StatusMark
          key={step.key}
          status={step.status}
          progress={step.progress}
          label={step.label}
          color="var(--text-muted)"
          size={14}
          fontSize={12}
          strike={false}
        />
      ))}
      {failed > 0 && (
        <span className="folder-pipeline__failed">
          {failed} {failed === 1 ? 'file' : 'files'} could not be read
        </span>
      )}
    </div>
  )
}

const carriesFiles = (e) => e.dataTransfer.types.includes('Files')

export default function Folder({
  id,
  name,
  color,
  files,
  stages,
  detailed,
  error,
  editing,
  dragging,
  selected,
  carried,
  groupSize,
  hint,
  onStartEditing,
  onStopEditing,
  onRename,
  onContextMenu,
  onDropFiles,
}) {
  const palette = FOLDER_COLORS[color] ?? FOLDER_COLORS.grey
  const count = files.length
  const [dropping, setDropping] = useState(false)
  // dragenter/dragleave also fire when moving between the folder's own children.
  const dragDepth = useRef(0)

  let sublabel = count === 0 ? 'Empty' : `${count} ${count === 1 ? 'file' : 'files'}`
  if (dropping) sublabel = 'Drop to import'

  return (
    <div
      className="folder"
      title={hint}
      data-folder-id={id}
      data-dragging={dragging ? '' : undefined}
      data-selected={selected ? '' : undefined}
      data-carried={carried ? '' : undefined}
      data-group-size={groupSize > 1 ? groupSize : undefined}
      data-dropping={dropping ? '' : undefined}
      style={{ '--folder-accent': palette.front }}
      onDragEnter={(e) => {
        if (!carriesFiles(e)) return
        dragDepth.current += 1
        setDropping(true)
      }}
      onDragOver={(e) => {
        if (!carriesFiles(e)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
      }}
      onDragLeave={(e) => {
        if (!carriesFiles(e)) return
        dragDepth.current -= 1
        if (dragDepth.current === 0) setDropping(false)
      }}
      onDrop={(e) => {
        if (!carriesFiles(e)) return
        e.preventDefault()
        dragDepth.current = 0
        setDropping(false)
        const { files: dropped, skippedFolders } = droppedFiles(e.dataTransfer)
        onDropFiles(dropped, skippedFolders)
      }}
      onDoubleClick={onStartEditing}
      onContextMenu={(e) => {
        e.preventDefault()
        // A right-click on a floating file card is about that file, not the folder.
        const file = e.target.closest('[data-file-name]')?.dataset.fileName ?? null
        onContextMenu(e.clientX, e.clientY, file)
      }}
      onKeyDown={(e) => {
        if (e.key === 'F2' && !editing) onStartEditing()
      }}
    >
      <FolderFloat
        label={name}
        sublabel={sublabel}
        items={files.slice(0, MAX_SHOWN)}
        physics={count > 0}
        folderColor={palette.back}
        frontColor={palette.front}
        renderItem={(item) => <FileChip name={item.label} />}
      />
      {editing && (
        <RenameInput
          name={name}
          accent={palette.front}
          onDone={(next) => {
            onStopEditing()
            if (next) onRename(next)
          }}
        />
      )}
      {count > 0 && !editing && !error && <PipelineStatus files={files} stages={stages} detailed={detailed} />}
      {error && !editing && (
        <p className="notice folder__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
