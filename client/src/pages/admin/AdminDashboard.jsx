import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSocket } from '../../services/socket';
import { getAdminSummary } from '../../services/admin.service';

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

const tabBtn = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1px solid #ddd',
  background: '#7c3aed',
  color: '#fff',
  cursor: 'pointer',
  fontWeight: 700,
};

const card = {
  background: '#fff',
  border: '1px solid #eee',
  borderRadius: 12,
  padding: 16,
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);
  const [activities, setActivities] = useState([]);

  const socket = useMemo(() => createSocket(), []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminSummary();
      setSummary(data);
      setActivities(data.recentActivities || []);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    socket.on('activity:new', (evt) => {
      setActivities((prev) => {
        const next = [evt, ...prev];
        return next.slice(0, 10);
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {error && (
        <div style={{ marginBottom: 12, padding: 12, background: '#fee2e2', borderRadius: 10, color: '#991b1b' }}>
          {error}
        </div>
      )}

      <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 14, padding: 18 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>Admin Overview</h2>
        <p style={{ margin: '6px 0 0', color: '#666' }}>Quick actions + summary of users, courses, feedback and activity</p>

        <div
          style={{
            display: 'grid',
            // ✅ responsive: auto-wrap buttons
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 14,
            marginTop: 16,
          }}
        >
          <button style={tabBtn} onClick={() => navigate('/admin/users')}>Manage Users</button>
          <button style={tabBtn} onClick={() => navigate('/admin/courses')}>Manage Courses</button>
          <button style={tabBtn} onClick={() => navigate('/admin/settings')}>Settings</button>
        </div>

        <div
          style={{
            display: 'grid',
            // ✅ responsive: auto-wrap cards
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 14,
            marginTop: 16,
          }}
        >
          <div style={card}>
            <div style={{ color: '#666', fontWeight: 600 }}>Total Users</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>
              {loading ? '--' : summary?.users?.total ?? '--'}
            </div>
            {!loading && summary?.users && (
              <div style={{ marginTop: 6, color: '#666', fontSize: 13 }}>
                Admins: {summary.users.admins} • Trainers: {summary.users.trainers} • Students: {summary.users.students}
              </div>
            )}
          </div>

          <div style={card}>
            <div style={{ color: '#666', fontWeight: 600 }}>Active Courses</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>
              {loading ? '--' : summary?.courses?.published ?? '--'}
            </div>
            {!loading && summary?.courses && (
              <div style={{ marginTop: 6, color: '#666', fontSize: 13 }}>
                Total courses: {summary.courses.total}
              </div>
            )}
          </div>

          <div style={card}>
            <div style={{ color: '#666', fontWeight: 600 }}>System Status</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>
              {loading ? '--' : summary?.systemStatus ?? 'Online'}
            </div>
            {!loading && summary?.feedbacks && (
              <div style={{ marginTop: 6, color: '#666', fontSize: 13 }}>
                Total feedbacks: {summary.feedbacks.total}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: 18, borderTop: '1px solid #f0f0f0', paddingTop: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Recent Activity</h3>
            <button
              onClick={load}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}
            >
              Refresh
            </button>
          </div>

          <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
            {loading && <div style={{ color: '#666' }}>Loading...</div>}

            {!loading && activities.length === 0 && <div style={{ color: '#666' }}>No activity yet.</div>}

            {!loading && activities.map((a) => (
              <div
                key={a._id}
                style={{
                  background: '#f9fafb',
                  border: '1px solid #eee',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontWeight: 600 }}>
                  {a.action === 'LOGIN' ? 'Login' : a.action === 'LOGOUT' ? 'Logout' : 'Blocked login'} -{' '}
                  {a.userId?.name || a.meta?.name || a.meta?.email || 'User'}
                </div>
                <div style={{ color: '#7c3aed', fontWeight: 600 }}>{formatTime(a.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
