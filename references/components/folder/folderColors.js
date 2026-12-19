// Keys must match the Color literal in backend/folders.py. The order is the order of
// the swatches in the folder menu: four rows of four, by hue.
export const FOLDER_COLORS = {
  grey: { label: 'Grey', back: '#3f3f46', front: '#52525b' },
  slate: { label: 'Slate', back: '#334155', front: '#475569' },
  stone: { label: 'Stone', back: '#44403c', front: '#57534e' },
  red: { label: 'Red', back: '#991b1b', front: '#dc2626' },

  orange: { label: 'Orange', back: '#9a3412', front: '#ea580c' },
  amber: { label: 'Amber', back: '#92400e', front: '#d97706' },
  yellow: { label: 'Yellow', back: '#854d0e', front: '#ca8a04' },
  lime: { label: 'Lime', back: '#3f6212', front: '#65a30d' },

  green: { label: 'Green', back: '#166534', front: '#16a34a' },
  teal: { label: 'Teal', back: '#115e59', front: '#0d9488' },
  cyan: { label: 'Cyan', back: '#155e75', front: '#0891b2' },
  blue: { label: 'Blue', back: '#1e40af', front: '#2563eb' },

  indigo: { label: 'Indigo', back: '#3730a3', front: '#4f46e5' },
  purple: { label: 'Purple', back: '#5b21b6', front: '#7c3aed' },
  pink: { label: 'Pink', back: '#9d174d', front: '#db2777' },
  rose: { label: 'Rose', back: '#9f1239', front: '#e11d48' },
}
