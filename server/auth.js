// Token sign-in. USERS="id:Name:token:role,…"  role: admin | user | viewer
module.exports = function createAuth(env) {
  const users = String(env.USERS || '').split(',').map(s => s.trim()).filter(Boolean).map(s => { const [id, name, token, role] = s.split(':'); return { id, name, token, role: role || 'user' }; });
  return {
    users,
    find: (token) => users.find(u => u.token && u.token === token) || null,
    // Server-side rules (the browser app also enforces its own permission map):
    canWrite(u, col, id) {
      if (!u || u.role === 'viewer') return false;
      if (u.role === 'admin') return true;
      if (col === 'invites' || (col === 'access' && id === 'perms')) return false;   // only admin changes users / access
      return true;
    }
  };
};
