import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import ActivityFeed from '../components/ActivityFeed';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import { createTask, listActivity, listTasks } from '../services/taskService';
import { errorMessage } from '../services/api';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To do' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' },
];

// SCR-03 Tasks dashboard
export default function TasksDashboard() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadActivity = useCallback(() => listActivity({ limit: 15 }).then(setActivity).catch(() => {}), []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    // Fetch all once; tabs filter client-side so switching is instant (no reload)
    listTasks(q ? { q } : {})
      .then((data) => alive && (setTasks(data), setError('')))
      .catch((err) => alive && setError(errorMessage(err, 'Could not load tasks')))
      .finally(() => alive && setLoading(false));
    loadActivity();
    return () => {
      alive = false;
    };
  }, [q, loadActivity]);

  const counts = useMemo(
    () => tasks.reduce((acc, t) => ({ ...acc, [t.status]: (acc[t.status] || 0) + 1 }), { all: tasks.length }),
    [tasks]
  );
  const visible = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  const handleCreate = async (payload) => {
    const task = await createTask(payload);
    setTasks((prev) => [task, ...prev]);
    loadActivity();
  };

  return (
    <div className="dashboard">
      <section className="dashboard-main">
        <header className="page-header">
          <h1>Tasks</h1>
          <Button onClick={() => setModalOpen(true)}>+ New Task</Button>
        </header>

        {q && (
          <div className="search-note">
            Showing results for “{q}”{' '}
            <button className="link-btn" onClick={() => setParams({})}>
              Clear
            </button>
          </div>
        )}

        <div className="filter-tabs" role="tablist" aria-label="Filter by status">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={filter === t.value}
              className={`tab${filter === t.value ? ' active' : ''}`}
              onClick={() => setFilter(t.value)}
            >
              {t.label}
              <span className="tab-count">{counts[t.value] || 0}</span>
            </button>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <Spinner />
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <p>{tasks.length ? 'No tasks in this column.' : 'No tasks yet.'}</p>
            {!tasks.length && <Button onClick={() => setModalOpen(true)}>Create your first task</Button>}
          </div>
        ) : (
          <div className="task-grid">
            {visible.map((t) => (
              <TaskCard key={t._id} task={t} />
            ))}
          </div>
        )}
      </section>

      <ActivityFeed items={activity} loading={loading} />

      <TaskFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleCreate} />
    </div>
  );
}
