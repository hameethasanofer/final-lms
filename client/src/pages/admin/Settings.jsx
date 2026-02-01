import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  blockUser,
  createUser,
  deleteUser,
  listUsers,
  resetUserPassword,
  unblockUser,
} from '../../services/admin.service';

const wrap = { background: '#fff', border: '1px solid #eee', borderRadius: 14, padding: 16 };

function Modal({ title, children, onClose }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 50,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{ width: 'min(650px, 96vw)', background: '#fff', borderRadius: 14, padding: 16 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{title}</h3>
          <button onClick={onClose} style={{ border: '1px solid #ddd', background: '#fff', borderRadius: 10, padding: '6px 10px', cursor: 'pointer' }}>
            Close
          </button>
        </div>
        <div style={{ marginTop: 12 }}>{children}</div>
      </div>
    </div>
  );
}

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [open, setOpen] = useState(false);
  const [tempPassword, setTempPassword] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'student', password: '' });

  const params = useMemo(() => {
    const p = {};
    if (roleFilter) p.role = roleFilter;
    if (search.trim()) p.search = search.trim();
    return p;
  }, [roleFilter, search]);

  const load = useCallback(async () => {
  setLoading(true);
  setError('');
  try {
    const data = await listUsers(params);
    setUsers(data);
  } catch (e) {
    setError(e?.response?.data?.message || e?.message || 'Failed to load users');
  } finally {
    setLoading(false);
  }
}, [params]);

  useEffect(() => {
  load();
}, [load]);

  function openCreate() {
    setTempPassword(null);
    setForm({ name: '', email: '', role: 'student', password: '' });
    setOpen(true);
  }
  //Change Password

  async function submit() {
    setError('');
    try {
      if (!form.name.trim() || !form.email.trim()) {
        setError('Name and email are required');
        return;
      }
      const res = await createUser({
        name: form.name,
        email: form.email,
        role: form.role,
        password: form.password || undefined,
      });
      setTempPassword(res.tempPassword || null);
      setForm((p) => ({ ...p, password: '' }));
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed');
    }
  }

  async function onToggleBlock(u) {
    setError('');
    try {
      if (u.isBlocked) {
        await unblockUser(u._id);
      } else {
        const reason = window.prompt('Reason (optional):', '') || '';
        await blockUser(u._id, reason);
      }
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed');
    }
  }

  async function onResetPassword(u) {
  setError('');

  // Cancel => prompt returns null
  const entered = window.prompt(
    `Enter a NEW password for ${u.email}\n(Leave empty or Cancel = keep current password)`,
    ''
  );

  // ✅ Cancel => keep old password
  if (entered === null) return;

  const newPassword = entered.trim();

  // ✅ Empty => keep old password
  if (!newPassword) return;

  try {
    await resetUserPassword(u._id, newPassword);
    alert('Password updated successfully');
  } catch (e) {
    setError(e?.response?.data?.message || e?.message || 'Failed');
  }
}



  async function onDelete(u) {
    if (!window.confirm(`Delete user: ${u.email}?`)) return;
    setError('');
    try {
      await deleteUser(u._id);
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Failed');
    }
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Admin Settings</h2>
          <p style={{ margin: '6px 0 0', color: '#666' }}>
            Manage login credentials, block/unblock access, and control who can use the system
          </p>
        </div>
        <button
          onClick={openCreate}
          style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #ddd', background: '#7c3aed', color: '#fff', cursor: 'pointer', fontWeight: 700 }}
        >
          + Add Login
        </button>
      </div>

      {error && <div style={{ marginBottom: 12, padding: 12, background: '#fee2e2', borderRadius: 10, color: '#991b1b' }}>{error}</div>}

      <div style={{ ...wrap, marginBottom: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid #ddd' }}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="trainer">Trainer</option>
          <option value="student">Student</option>
        </select>

        <input
          placeholder="Search by name/email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 240, padding: 10, borderRadius: 10, border: '1px solid #ddd' }}
        />

        <button onClick={load} style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>
          Refresh
        </button>
      </div>

      <div style={wrap}>
        {loading ? (
          <div style={{ color: '#666' }}>Loading...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                  <th style={{ padding: 10 }}>Name</th>
                  <th style={{ padding: 10 }}>Email (Username)</th>
                  <th style={{ padding: 10 }}>Role</th>
                  <th style={{ padding: 10 }}>Access</th>
                  <th style={{ padding: 10 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} style={{ borderBottom: '1px solid #f2f2f2' }}>
                    <td style={{ padding: 10, fontWeight: 800 }}>{u.name}</td>
                    <td style={{ padding: 10 }}>{u.email}</td>
                    <td style={{ padding: 10, textTransform: 'capitalize' }}>{u.role}</td>
                    <td style={{ padding: 10 }}>
                      {u.isBlocked ? (
                        <span style={{ color: '#b91c1c', fontWeight: 900 }}>Blocked</span>
                      ) : (
                        <span style={{ color: '#166534', fontWeight: 900 }}>Allowed</span>
                      )}
                    </td>
                    <td style={{ padding: 10 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button onClick={() => onToggleBlock(u)} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                        <button onClick={() => onResetPassword(u)} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>
                          Change Password
                        </button>
                        <button onClick={() => onDelete(u)} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', cursor: 'pointer', color: '#b91c1c', fontWeight: 900 }}>
                          Delete
                        </button>
                      </div>
                      {u.blockedReason ? <div style={{ marginTop: 6, fontSize: 12, color: '#666' }}>Reason: {u.blockedReason}</div> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!users.length && <div style={{ padding: 12, color: '#666' }}>No users found.</div>}
          </div>
        )}
      </div>

      {open && (
        <Modal title="Add Login" onClose={() => setOpen(false)}>
          {tempPassword && (
            <div style={{ marginBottom: 10, padding: 10, background: '#ecfccb', border: '1px solid #d9f99d', borderRadius: 12 }}>
              Temporary password: <b>{tempPassword}</b>
              <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>Copy it now. You won’t see it again.</div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Full Name</label>
              <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #ddd', marginTop: 6 }} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Role</label>
              <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #ddd', marginTop: 6 }}>
                <option value="student">Student</option>
                <option value="trainer">Trainer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / span 2' }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Email (Username)</label>
              <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #ddd', marginTop: 6 }} />
            </div>
            <div style={{ gridColumn: '1 / span 2' }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Password (optional)</label>
              <input
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Leave empty to auto-generate"
                style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #ddd', marginTop: 6 }}
              />
            </div>
          </div>

          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button onClick={() => setOpen(false)} style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontWeight: 700 }}>
              Cancel
            </button>
            <button onClick={submit} style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #ddd', background: '#7c3aed', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>
              Create Login
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
