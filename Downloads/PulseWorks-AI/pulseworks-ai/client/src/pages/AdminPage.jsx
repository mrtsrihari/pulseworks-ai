import { useEffect, useState } from 'react';
import Spinner from '../components/Spinner';
import Button from '../components/Button';
import { listUsers } from '../services/adminService';
import { errorMessage } from '../services/api';

const PAGE_SIZE = 10;

// Admin-only: paginated list of all registered users (GET /api/v1/admin/users)
export default function AdminPage() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listUsers(page, PAGE_SIZE)
      .then((r) => (setResult(r), setError('')))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="page">
      <header className="page-header">
        <h1>Admin · Users</h1>
        {result && <span className="muted">{result.pagination.total} registered</span>}
      </header>
      {error && <div className="error-banner">{error}</div>}
      {loading && !result ? (
        <Spinner />
      ) : (
        result && (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Tasks</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name || '—'}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-chip role-${u.role}`}>{u.role}</span>
                      </td>
                      <td>{u.taskCount}</td>
                      <td>{new Date(u.createdAt).toLocaleDateString('en-GB')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pager">
              <Button variant="ghost" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
                ← Prev
              </Button>
              <span>
                Page {result.pagination.page} of {result.pagination.pages}
              </span>
              <Button
                variant="ghost"
                disabled={page >= result.pagination.pages || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </Button>
            </div>
          </>
        )
      )}
    </div>
  );
}
