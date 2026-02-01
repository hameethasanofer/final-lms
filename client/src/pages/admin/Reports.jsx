import { useEffect, useState } from 'react';
import { deleteFeedback, listFeedbacks } from '../../services/admin.service';

const wrap = { background: '#fff', border: '1px solid #eee', borderRadius: 14, padding: 16 };

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function FeedbackReview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await listFeedbacks();
      setFeedbacks(data);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load feedbacks');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onDelete(f) {
    if (!window.confirm('Delete this feedback?')) return;
    setError('');
    try {
      await deleteFeedback(f._id);
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed to delete');
    }
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Feedback Review</h2>
          <p style={{ margin: '6px 0 0', color: '#666' }}>View and delete feedbacks from students to trainers</p>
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
                  <th style={{ padding: 10 }}>Student</th>
                  <th style={{ padding: 10 }}>Trainer</th>
                  <th style={{ padding: 10 }}>Course</th>
                  <th style={{ padding: 10 }}>Rating</th>
                  <th style={{ padding: 10 }}>Comment</th>
                  <th style={{ padding: 10 }}>Date</th>
                  <th style={{ padding: 10 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map((f) => (
                  <tr key={f._id} style={{ borderBottom: '1px solid #f2f2f2' }}>
                    <td style={{ padding: 10 }}>
                      <div style={{ fontWeight: 800 }}>{f.studentId?.name || 'Student'}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{f.studentId?.email || ''}</div>
                    </td>
                    <td style={{ padding: 10 }}>
                      <div style={{ fontWeight: 800 }}>{f.trainerId?.name || 'Trainer'}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{f.trainerId?.email || ''}</div>
                    </td>
                    <td style={{ padding: 10 }}>{f.courseId?.title || '-'}</td>
                    <td style={{ padding: 10, fontWeight: 900 }}>{f.rating ?? '-'}</td>
                    <td style={{ padding: 10, maxWidth: 380 }}>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{f.comment || '-'}</div>
                    </td>
                    <td style={{ padding: 10 }}>{fmt(f.createdAt)}</td>
                    <td style={{ padding: 10 }}>
                      <button onClick={() => onDelete(f)} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer', color: '#b91c1c', fontWeight: 800 }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!feedbacks.length && <div style={{ padding: 12, color: '#666' }}>No feedbacks found.</div>}
          </div>
        )}
      </div>
    </div>
  );
}
