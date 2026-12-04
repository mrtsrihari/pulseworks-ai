import { useEffect, useState } from 'react';
import Spinner from '../components/Spinner';
import { listTasks } from '../services/taskService';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/format';
import { errorMessage } from '../services/api';

function BarList({ title, options, tasks, field }) {
  const max = Math.max(1, ...options.map((o) => tasks.filter((t) => t[field] === o.value).length));
  return (
    <div className="side-card">
      <h3>{title}</h3>
      {options.map((o) => {
        const n = tasks.filter((t) => t[field] === o.value).length;
        return (
          <div key={o.value} className="bar-row">
            <span className="bar-label">{o.label}</span>
            <div className="bar-track">
              <div className={`bar-fill ${field}-${o.value}`} style={{ width: `${(n / max) * 100}%` }} />
            </div>
            <span className="bar-value">{n}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPage() {
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listTasks().then(setTasks).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <div className="error-banner">{error}</div>;
  if (!tasks) return <Spinner />;

  const today = new Date(new Date().toDateString());
  const done = tasks.filter((t) => t.status === 'done').length;
  const overdue = tasks.filter((t) => t.dueDate && t.status !== 'done' && new Date(t.dueDate) < today).length;
  const rate = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Analytics</h1>
      </header>
      <div className="stat-row">
        <div className="stat">
          <span className="stat-value">{tasks.length}</span>
          <span className="stat-label">Total tasks</span>
        </div>
        <div className="stat">
          <span className="stat-value">{rate}%</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat">
          <span className="stat-value">{overdue}</span>
          <span className="stat-label">Overdue</span>
        </div>
      </div>
      <div className="two-col">
        <BarList title="By status" options={STATUS_OPTIONS} tasks={tasks} field="status" />
        <BarList title="By priority" options={PRIORITY_OPTIONS} tasks={tasks} field="priority" />
      </div>
    </div>
  );
}
