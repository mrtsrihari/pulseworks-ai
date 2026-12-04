import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from '../components/Badge';
import AttachmentManager from '../components/AttachmentManager';
import TaskFormModal from '../components/TaskFormModal';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import { ask, deleteTask, getTask, summarise, updateTask } from '../services/taskService';
import { errorMessage } from '../services/api';
import { STATUS_OPTIONS, dueLabel } from '../utils/format';

// SCR-05 Task detail & attachments
export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  // AI summary
  const [summary, setSummary] = useState('');
  const [summLoading, setSummLoading] = useState(false);
  // Ask your documents
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [askLoading, setAskLoading] = useState(false);
  const [askError, setAskError] = useState('');

  useEffect(() => {
    setTask(null);
    setError('');
    setSummary('');
    setAnswer(null);
    getTask(id)
      .then(setTask)
      .catch((err) => setError(errorMessage(err, 'Could not load task')));
  }, [id]);

  if (error)
    return (
      <div className="detail-error">
        <div className="error-banner">{error}</div>
        <Link to="/tasks">← Back to tasks</Link>
      </div>
    );
  if (!task) return <Spinner />;

  const changeStatus = async (status) => {
    const prev = task;
    setTask({ ...task, status }); // optimistic
    try {
      setTask(await updateTask(task._id, { status }));
    } catch (err) {
      setTask(prev);
      alert(errorMessage(err));
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${task.title}"? This also removes its attachments.`)) return;
    try {
      await deleteTask(task._id);
      navigate('/tasks', { replace: true });
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const runSummary = async () => {
    setSummLoading(true);
    try {
      setSummary((await summarise(task._id)).summary);
    } catch (err) {
      setSummary(errorMessage(err));
    } finally {
      setSummLoading(false);
    }
  };

  const runAsk = async (e) => {
    e.preventDefault();
    if (question.trim().length < 3) return setAskError('Type a question first');
    setAskError('');
    setAskLoading(true);
    try {
      setAnswer(await ask(task._id, question.trim()));
    } catch (err) {
      setAskError(errorMessage(err));
    } finally {
      setAskLoading(false);
    }
  };

  return (
    <div className="detail">
      <section className="detail-main">
        <Link to="/tasks" className="back-link">
          ← Tasks
        </Link>
        <header className="detail-header">
          <h1>{task.title}</h1>
          <div className="detail-actions">
            <Button variant="ghost" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button variant="danger" onClick={remove}>
              Delete
            </Button>
          </div>
        </header>
        <div className="badges lg">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          <span className="due-inline">{dueLabel(task.dueDate)}</span>
          <label className="status-switch">
            Move to
            <select value={task.status} onChange={(e) => changeStatus(e.target.value)}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="description">
          {task.description ? task.description : <span className="muted">No description.</span>}
        </div>

        <AttachmentManager task={task} onChange={setTask} />
      </section>

      <aside className="detail-side">
        <div className="side-card">
          <h3>AI summary</h3>
          <Button onClick={runSummary} loading={summLoading}>
            Summarise
          </Button>
          <div className="preview">
            {summary ? (
              <p style={{ whiteSpace: 'pre-line' }}>{summary}</p>
            ) : (
              <p className="muted">Click Summarise to generate an overview of this task.</p>
            )}
          </div>
        </div>

        <div className="side-card">
          <h3>Ask your documents</h3>
          <form className="ask-row" onSubmit={runAsk}>
            <input placeholder="Question" value={question} onChange={(e) => setQuestion(e.target.value)} />
            <Button type="submit" loading={askLoading}>
              Ask
            </Button>
          </form>
          {askError && <small className="field-error">{askError}</small>}
          <div className="preview">
            {answer ? <p>{answer.answer}</p> : <p className="muted">Ask about this task’s description or files.</p>}
          </div>
          <footer className="sources">
            Sources: {answer?.sources?.length ? answer.sources.join(', ') : '—'}
          </footer>
        </div>
      </aside>

      <TaskFormModal
        open={editing}
        heading="Edit Task"
        initial={task}
        onClose={() => setEditing(false)}
        onSubmit={async (payload) => setTask(await updateTask(task._id, payload))}
      />
    </div>
  );
}
