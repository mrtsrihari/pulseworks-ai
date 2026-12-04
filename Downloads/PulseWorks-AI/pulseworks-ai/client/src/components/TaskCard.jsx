import { useNavigate } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from './Badge';
import { dueLabel } from '../utils/format';

export default function TaskCard({ task }) {
  const navigate = useNavigate();
  const open = () => navigate(`/tasks/${task._id}`);
  const overdue = task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date(new Date().toDateString());

  return (
    <article
      className="task-card"
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
      tabIndex={0}
      role="link"
      aria-label={`Open task ${task.title}`}
    >
      <h3 className="task-title" title={task.title}>
        {task.title}
      </h3>
      <div className="badges">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>
      <p className={`due${overdue ? ' overdue' : ''}`}>{dueLabel(task.dueDate)}</p>
    </article>
  );
}
