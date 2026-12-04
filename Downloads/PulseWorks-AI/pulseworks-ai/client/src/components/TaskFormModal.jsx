import { useEffect, useRef, useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { PRIORITY_OPTIONS, STATUS_OPTIONS, dmyToIso, isoToDMY, isValidDMY, toDMY } from '../utils/format';
import { errorMessage } from '../services/api';

const TITLE_ERROR = 'Title must be 3-120 characters';
const empty = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

/**
 * SCR-04 Create Task (also reused for editing).
 * onSubmit(payload) must return a promise; the modal closes when it resolves.
 */
export default function TaskFormModal({ open, onClose, onSubmit, initial, heading = 'New Task' }) {
  const [form, setForm] = useState(empty);
  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setForm(initial ? { ...empty, ...initial, dueDate: toDMY(initial.dueDate) } : empty);
    setTouched({});
    setApiError('');
  }, [open, initial]);

  const titleLen = form.title.trim().length;
  const errors = {
    title: titleLen < 3 || titleLen > 120 ? TITLE_ERROR : '',
    dueDate: form.dueDate && !isValidDMY(form.dueDate) ? 'Use dd-mm-yyyy' : '',
  };
  const show = (f) => touched[f] && errors[f];

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ title: true, dueDate: true });
    if (errors.title || errors.dueDate) return;
    setSaving(true);
    setApiError('');
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description,
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || null,
      });
      onClose();
    } catch (err) {
      setApiError(errorMessage(err, 'Could not save task'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={saving ? undefined : onClose} labelledBy="task-form-title">
      <form className="task-form" onSubmit={submit} noValidate>
        <h2 id="task-form-title">{heading}</h2>
        {apiError && <div className="error-banner">{apiError}</div>}

        <label className="field">
          <span>Title</span>
          <input
            value={form.title}
            onChange={set('title')}
            onBlur={blur('title')}
            className={show('title') ? 'invalid' : ''}
            aria-invalid={!!show('title')}
            maxLength={200}
            autoFocus
          />
          {show('title') && <small className="field-error">{errors.title}</small>}
        </label>

        <label className="field">
          <span>Description</span>
          <textarea rows={4} value={form.description} onChange={set('description')} />
        </label>

        <div className="meta-grid">
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Priority</span>
            <select value={form.priority} onChange={set('priority')}>
              {PRIORITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <div className="field">
            <label htmlFor="due-date">Due date</label>
            <div className="date-input">
              <input
                id="due-date"
                placeholder="dd-mm-yyyy"
                value={form.dueDate}
                onChange={set('dueDate')}
                onBlur={blur('dueDate')}
                inputMode="numeric"
                pattern="\d{2}-\d{2}-\d{4}"
                className={show('dueDate') ? 'invalid' : ''}
              />
              <button
                type="button"
                className="date-btn"
                aria-label="Open calendar"
                onClick={() => pickerRef.current?.showPicker?.() ?? pickerRef.current?.click()}
              >
                📅
              </button>
              <input
                ref={pickerRef}
                type="date"
                className="hidden-picker"
                tabIndex={-1}
                aria-hidden="true"
                value={dmyToIso(form.dueDate)}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: isoToDMY(e.target.value) }))}
              />
            </div>
            {show('dueDate') && <small className="field-error">{errors.dueDate}</small>}
          </div>
        </div>

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
