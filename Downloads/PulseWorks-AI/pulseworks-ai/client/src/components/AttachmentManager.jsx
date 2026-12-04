import { useRef, useState } from 'react';
import { formatBytes } from '../utils/format';
import { attachmentUrl, deleteAttachment, uploadAttachment } from '../services/taskService';
import { errorMessage } from '../services/api';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/png', 'image/jpeg'];
const EXT_OK = /\.(png|jpe?g)$/i;

/** Client-side check (the server validates again: MIME, extension, magic bytes, size) */
function validate(file) {
  if (!ALLOWED.includes(file.type) || !EXT_OK.test(file.name)) {
    return `"${file.name}" is not a PNG or JPG image.`;
  }
  if (file.size > MAX_BYTES) return `"${file.name}" is ${formatBytes(file.size)} — the limit is 5 MB.`;
  return null;
}

export default function AttachmentManager({ task, onChange }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(null); // { name, progress }
  const [alert, setAlert] = useState('');
  const inputRef = useRef(null);

  const handleFiles = async (fileList) => {
    setAlert('');
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const problems = [];
    let latest = task;
    for (const file of files) {
      const problem = validate(file);
      if (problem) {
        problems.push(problem);
        continue;
      }
      try {
        setUploading({ name: file.name, progress: 0 });
        latest = await uploadAttachment(task._id, file, (p) => setUploading({ name: file.name, progress: p }));
        onChange(latest);
      } catch (err) {
        problems.push(`${file.name}: ${errorMessage(err, 'upload failed')}`);
      }
    }
    setUploading(null);
    if (problems.length) setAlert(problems.join('\n'));
    if (inputRef.current) inputRef.current.value = '';
  };

  const remove = async (att) => {
    if (!window.confirm(`Remove ${att.originalName}?`)) return;
    try {
      onChange(await deleteAttachment(task._id, att._id));
    } catch (err) {
      setAlert(errorMessage(err, 'Could not remove attachment'));
    }
  };

  return (
    <section className="attachments">
      <h3>Attachments</h3>
      {task.attachments.length > 0 && (
        <ul className="file-list">
          {task.attachments.map((a) => (
            <li key={a._id} className="file-row">
              <a href={attachmentUrl(task._id, a._id)} target="_blank" rel="noreferrer" className="file-name">
                {a.originalName}
              </a>
              <span className="file-size">{formatBytes(a.size)}</span>
              <button className="file-remove" onClick={() => remove(a)} aria-label={`Remove ${a.originalName}`}>
                x
              </button>
            </li>
          ))}
        </ul>
      )}

      {alert && (
        <div className="error-banner" role="alert" style={{ whiteSpace: 'pre-line' }}>
          {alert}
        </div>
      )}

      <div
        className={`dropzone${dragging ? ' dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        {uploading ? (
          <span>
            Uploading {uploading.name}… {uploading.progress}%
          </span>
        ) : (
          <span>
            Drop PNG / JPG here (max 5 MB)
            <br />
            <small>or click to browse</small>
          </span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,.png,.jpg,.jpeg"
          multiple
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </section>
  );
}
