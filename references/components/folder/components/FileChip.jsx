// Badge text and colour per file type. Extensions not listed show their own
// extension (up to 4 letters) in grey.
const TYPES = [
  { label: 'PDF', color: '#dc2626', exts: ['pdf'] },
  { label: 'DOC', color: '#2563eb', exts: ['doc', 'docx', 'odt', 'rtf'] },
  { label: 'XLS', color: '#16a34a', exts: ['xls', 'xlsx', 'xlsm', 'csv', 'ods'] },
  { label: 'PPT', color: '#ea580c', exts: ['ppt', 'pptx', 'odp'] },
  { label: 'IMG', color: '#0891b2', exts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'heic'], image: true },
  { label: 'TXT', color: '#52525b', exts: ['txt', 'md'] },
]

export function fileType(name) {
  const dot = name.lastIndexOf('.')
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
  const stem = dot > 0 ? name.slice(0, dot) : name
  const known = TYPES.find((t) => t.exts.includes(ext))
  return { stem, ...(known ?? { label: ext.slice(0, 4).toUpperCase() || 'FILE', color: '#71717a' }) }
}

// A page with a folded corner and a coloured type badge across its foot.
export function FileIcon({ label, color, image }) {
  return (
    <svg className="file-chip__icon" width="24" height="30" viewBox="0 0 24 30" aria-hidden="true">
      <path d="M2 1.5h13l7 7V28a.5.5 0 0 1-.5.5h-19A.5.5 0 0 1 2 28z" fill="#ffffff" stroke="#d4d4d8" />
      <path d="M15 1.5v6.5a.5.5 0 0 0 .5.5H22" fill="#f4f4f5" stroke="#d4d4d8" strokeLinejoin="round" />
      {image ? (
        <>
          <circle cx="8" cy="10" r="1.6" fill={color} />
          <path d="M4.5 18l4.5-5 3 3.2 2.5-2.2 4.5 4z" fill={color} opacity="0.7" />
        </>
      ) : (
        <path d="M5 8h7M5 11h12M5 14h12M5 17h9" stroke="#d4d4d8" strokeWidth="1.2" strokeLinecap="round" />
      )}
      <rect x="0" y="19.5" width="20" height="8" rx="1.5" fill={color} />
      <text x="10" y="25.6" textAnchor="middle" fontSize="6.4" fontWeight="700" fill="#ffffff" fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </svg>
  )
}

export default function FileChip({ name }) {
  const type = fileType(name)
  return (
    <span className="file-chip" title={name} data-file-name={name} style={{ '--file-color': type.color }}>
      <FileIcon {...type} />
      <span className="file-chip__name">{type.stem}</span>
    </span>
  )
}
