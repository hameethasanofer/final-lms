import { useEffect, useState } from 'react';
import { deleteCourse, listCourses, topCourses } from '../../services/admin.service';

const wrap = { background: '#fff', border: '1px solid #eee', borderRadius: 14, padding: 16 };

function fmt(iso) {
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return iso;
  }
}

export default function ManageCourses() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState([]);
  const [top, setTop] = useState([]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [c, t] = await Promise.all([listCourses(), topCourses(5)]);
      setCourses(c);
      setTop(t);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onDelete(course) {
    if (!window.confirm(`Delete course: ${course.title}?\nThis will also delete enrollments, modules, lessons, assignments and grades for this course.`)) {
      return;
    }
    setError('');
    try {
      await deleteCourse(course._id);
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed to delete course');
    }
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Manage Courses</h2>
          <p style={{ margin: '6px 0 0', color: '#666' }}>View all courses, see top enrolled courses, delete courses</p>
        </div>
        <button onClick={load} style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>
          Refresh
        </button>
      </div>

      {error && (
        <div style={{ marginBottom: 12, padding: 12, background: '#fee2e2', borderRadius: 10, color: '#991b1b' }}>{error}</div>
      )}

      <div
        style={{
          display: 'grid',
          gap: 12,
          marginBottom: 12,
          // ✅ responsive: wrap cards on small screens
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        }}
      >
        <div style={wrap}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>Highly Enrolled Courses</h3>
          <p style={{ margin: '6px 0 12px', color: '#666' }}>Top 5 by enrollment</p>

          {loading ? (
            <div style={{ color: '#666' }}>Loading...</div>
          ) : top.length ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {top.map((t) => (
                <div key={t.courseId} style={{ padding: 12, border: '1px solid #eee', borderRadius: 12, background: '#f9fafb' }}>
                  <div style={{ fontWeight: 800 }}>{t.title}</div>
                  <div style={{ marginTop: 4, fontSize: 13, color: '#666' }}>
                    Enrolled: <b>{t.enrolledCount}</b> • Trainer: {t.trainerName || '-'} • Status: {t.status}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#666' }}>No enrollments yet.</div>
          )}
        </div>

        <div style={wrap}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>Quick Summary</h3>
          <p style={{ margin: '6px 0 12px', color: '#666' }}>Simple overview</p>

          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ padding: 12, border: '1px solid #eee', borderRadius: 12 }}>
              <div style={{ color: '#666', fontWeight: 700 }}>Total Courses</div>
              <div style={{ fontSize: 24, fontWeight: 900 }}>{loading ? '--' : courses.length}</div>
            </div>
            <div style={{ padding: 12, border: '1px solid #eee', borderRadius: 12 }}>
              <div style={{ color: '#666', fontWeight: 700 }}>Published Courses</div>
              <div style={{ fontSize: 24, fontWeight: 900 }}>
                {loading ? '--' : courses.filter((c) => c.status === 'published').length}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={wrap}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>All Courses</h3>
        <p style={{ margin: '6px 0 12px', color: '#666' }}>Delete a course if needed</p>

        {loading ? (
          <div style={{ color: '#666' }}>Loading...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                  <th style={{ padding: 10 }}>Title</th>
                  <th style={{ padding: 10 }}>Trainer</th>
                  <th style={{ padding: 10 }}>Status</th>
                  <th style={{ padding: 10 }}>Enrolled</th>
                  <th style={{ padding: 10 }}>Created</th>
                  <th style={{ padding: 10 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id} style={{ borderBottom: '1px solid #f2f2f2' }}>
                    <td style={{ padding: 10, fontWeight: 800 }}>{c.title}</td>
                    <td style={{ padding: 10 }}>{c.trainerName || c.trainer?.name || '-'}</td>
                    <td style={{ padding: 10 }}>{c.status}</td>
                    <td style={{ padding: 10 }}>{c.enrolledCount ?? 0}</td>
                    <td style={{ padding: 10 }}>{fmt(c.createdAt)}</td>
                    <td style={{ padding: 10 }}>
                      <button
                        onClick={() => onDelete(c)}
                        style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer', color: '#b91c1c', fontWeight: 800 }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!courses.length && <div style={{ padding: 12, color: '#666' }}>No courses found.</div>}
          </div>
        )}
      </div>
    </div>
  );
}
