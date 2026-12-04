import { timeAgo } from '../utils/format';

const DOT = {
  task_created: 'dot-blue',
  status_changed: 'dot-amber',
  task_updated: 'dot-gray',
  task_deleted: 'dot-red',
  attachment_added: 'dot-green',
  attachment_removed: 'dot-gray',
};

export default function ActivityFeed({ items, loading }) {
  return (
    <aside className="activity-panel" aria-label="Activity feed">
      <h2>Activity feed</h2>
      {loading && !items.length ? (
        <ul className="activity-list">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="activity-item skeleton">
              <span className="dot" />
              <div>
                <span className="sk-line" />
                <span className="sk-line short" />
              </div>
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <p className="muted">No activity yet. Create a task to get started.</p>
      ) : (
        <ul className="activity-list">
          {items.map((a) => (
            <li key={a._id} className="activity-item">
              <span className={`dot ${DOT[a.type] || ''}`} />
              <div>
                <p>{a.message}</p>
                <time dateTime={a.createdAt} title={new Date(a.createdAt).toLocaleString()}>
                  {timeAgo(a.createdAt)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
