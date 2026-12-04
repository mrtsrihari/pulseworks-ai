export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' },
];
export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];
export const statusLabel = (v) => STATUS_OPTIONS.find((o) => o.value === v)?.label || v;
export const priorityLabel = (v) => PRIORITY_OPTIONS.find((o) => o.value === v)?.label || v;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Due 05-Dec" */
export function dueLabel(date) {
  if (!date) return 'No due date';
  const d = new Date(date);
  return `Due ${String(d.getUTCDate()).padStart(2, '0')}-${MONTHS[d.getUTCMonth()]}`;
}

/** ISO -> "dd-mm-yyyy" */
export function toDMY(date) {
  if (!date) return '';
  const d = new Date(date);
  return `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${d.getUTCFullYear()}`;
}

/** Validates "dd-mm-yyyy" and that it is a real calendar date */
export function isValidDMY(s) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (!m) return false;
  const [, dd, mm, yyyy] = m.map(Number);
  const d = new Date(Date.UTC(yyyy, mm - 1, dd));
  return d.getUTCFullYear() === yyyy && d.getUTCMonth() === mm - 1 && d.getUTCDate() === dd;
}

/** "yyyy-mm-dd" (native date picker) <-> "dd-mm-yyyy" */
export const isoToDMY = (iso) => (iso ? iso.split('-').reverse().join('-') : '');
export const dmyToIso = (dmy) => (isValidDMY(dmy) ? dmy.split('-').reverse().join('-') : '');

/** 1258291 -> "1.2 MB" */
export function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${bytes} B`;
}

export function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d}d ago` : new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}
