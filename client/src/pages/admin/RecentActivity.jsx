import { useEffect, useMemo, useState } from 'react';
import { createSocket } from '../../services/socket';
import { listActivities } from '../../services/admin.service';

const wrap = { background: '#fff', border: '1px solid #eee', borderRadius: 14, padding: 16 };

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function RecentActivity() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);

  const socket = useMemo(() => createSocket(), []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await listActivities(100);
      setItems(data);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load activity');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    socket.on('activity:new', (evt) => {
      setItems((prev) => {
        const next = [evt, ...prev];
        return next.slice(0, 100);
      });
    });

    return () => socket.disconnect();
  }, [socket]);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Recent Activity</h2>
          <p style={{ margin: '6px 0 0', color: '#666' }}>Real-time login activity for Admin, Trainers and Students</p>
        </div>
        <button onClick={load} style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>
          Refresh
        </button>
      </div>

      {error && <div style={{ marginBottom: 12, padding: 12, background: '#fee2e2', borderRadius: 10, color: '#991b1b' }}>{error}</div>}

      <div style={wrap}>
        {loading ? (
          <div style={{ color: '#666' }}>Loading...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                  <th style={{ padding: 10 }}>Action</th>
                  <th style={{ padding: 10 }}>User</th>
                  <th style={{ padding: 10 }}>Role</th>
                  <th style={{ padding: 10 }}>IP</th>
                  <th style={{ padding: 10 }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => (
                  <tr key={a._id} style={{ borderBottom: '1px solid #f2f2f2' }}>
                    <td style={{ padding: 10, fontWeight: 800 }}>{a.action}</td>
                    <td style={{ padding: 10 }}>
                      <div style={{ fontWeight: 800 }}>{a.userId?.name || a.meta?.name || '-'}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{a.userId?.email || a.meta?.email || ''}</div>
                    </td>
                    <td style={{ padding: 10 }}>{a.role}</td>
                    <td style={{ padding: 10 }}>{a.ip || '-'}</td>
                    <td style={{ padding: 10 }}>{fmt(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!items.length && <div style={{ padding: 12, color: '#666' }}>No activity found.</div>}
          </div>
        )}
      </div>
    </div>
  );
}
