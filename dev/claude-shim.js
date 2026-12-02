/* Local stand-in for the Claude artifact runtime (window.claude.use). DEV ONLY – not part of the app.
   db        -> browser localStorage (key prefix "nc:")  – data stays in THIS browser only
   user      -> a fake local Admin/Owner
   downloads -> normal browser file download
   assets    -> stores uploads as data-URLs in localStorage (small files only)
   sample (AI) and dictation (voice) -> null: those features need the real Claude runtime. */
(function () {
  var P = 'nc:', subs = [];
  function load(c) { try { return JSON.parse(localStorage.getItem(P + c) || '{}'); } catch (e) { return {}; } }
  function save(c, o) { localStorage.setItem(P + c, JSON.stringify(o)); subs.forEach(function (f) { f(c); }); }
  function snapDoc(id, d) { return { id: id, exists: d !== undefined, data: function () { return d === undefined ? undefined : JSON.parse(JSON.stringify(d)); } }; }
  function setDeep(o, key, v) { var p = key.split('.'), t = o; for (var i = 0; i < p.length - 1; i++) { t = t[p[i]] = t[p[i]] && typeof t[p[i]] === 'object' ? t[p[i]] : {}; } t[p[p.length - 1]] = v; }
  function docRef(col, id) {
    return {
      id: id,
      get: function () { return Promise.resolve(snapDoc(id, load(col)[id])); },
      set: function (d, opt) { var o = load(col); o[id] = opt && opt.merge ? Object.assign({}, o[id], d) : JSON.parse(JSON.stringify(d)); save(col, o); return Promise.resolve(); },
      update: function (d) { var o = load(col); if (o[id] === undefined) return Promise.reject({ code: 'not_found', message: 'no such doc' }); Object.keys(d).forEach(function (k) { setDeep(o[id], k, d[k]); }); save(col, o); return Promise.resolve(); },
      delete: function () { var o = load(col); delete o[id]; save(col, o); return Promise.resolve(); },
      onSnapshot: function (ok) { var f = function (c) { if (c === col) ok(snapDoc(id, load(col)[id])); }; subs.push(f); setTimeout(function () { f(col); }, 0); return function () { subs = subs.filter(function (x) { return x !== f; }); }; }
    };
  }
  function query(col, st) {
    st = st || { w: [], o: null, l: 0 };
    function run() {
      var o = load(col), arr = Object.keys(o).map(function (k) { return { id: k, d: o[k] }; });
      st.w.forEach(function (w) { arr = arr.filter(function (x) { var v = x.d[w[0]], t = w[2]; return { '==': v === t, '!=': v !== t, '<': v < t, '<=': v <= t, '>': v > t, '>=': v >= t, 'in': (t || []).indexOf(v) >= 0, 'array-contains': (v || []).indexOf(t) >= 0 }[w[1]]; }); });
      if (st.o) arr.sort(function (a, b) { var x = a.d[st.o[0]], y = b.d[st.o[0]]; return (x > y ? 1 : x < y ? -1 : 0) * (st.o[1] === 'desc' ? -1 : 1); });
      if (st.l) arr = arr.slice(0, st.l);
      return { docs: arr.map(function (x) { return snapDoc(x.id, x.d); }), size: arr.length, empty: !arr.length };
    }
    return {
      doc: function (i) { return docRef(col, i); },
      where: function (f, op, v) { return query(col, { w: st.w.concat([[f, op, v]]), o: st.o, l: st.l }); },
      orderBy: function (f, d) { return query(col, { w: st.w, o: [f, d || 'asc'], l: st.l }); },
      limit: function (n) { return query(col, { w: st.w, o: st.o, l: n }); },
      get: function () { return Promise.resolve(run()); },
      onSnapshot: function (ok) { var f = function (c) { if (c === col) ok(run()); }; subs.push(f); setTimeout(function () { f(col); }, 0); return function () { subs = subs.filter(function (x) { return x !== f; }); }; }
    };
  }
  var db = {
    collection: function (n) { return query(n); },
    doc: function (p) { var q = String(p).split('/'); return docRef(q[0], q.slice(1).join('/')); }
  };
  // first run: load seed documents (Brand Library links) from the dev server
  fetch('/api/seed').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return fetch('seed.json').then(function (r) { return r.json(); }); }).then(function (s) {
    Object.keys(s).forEach(function (c) { var o = load(c); if (!Object.keys(o).length) { s[c].forEach(function (d) { o[d.id] = d; }); localStorage.setItem(P + c, JSON.stringify(o)); } });
  }).catch(function () {});
  var user = {
    me: function () { return Promise.resolve({ name: 'Local Admin', id: 'local-admin', email: 'admin@local.test' }); },
    id: function () { return Promise.resolve('local-admin'); },
    canEdit: function () { return Promise.resolve(true); }, isOwner: function () { return Promise.resolve(true); },
    can: function () { return Promise.resolve(true); },
    profiles: function (ids) { var r = {}; (ids || []).forEach(function (i) { r[i] = { name: 'Local Admin' }; }); return Promise.resolve(r); }
  };
  var downloads = { save: function (o) { var b = o.data instanceof Blob ? o.data : new Blob([o.data]); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = o.filename || 'file'; document.body.appendChild(a); a.click(); a.remove(); return Promise.resolve(); } };
  var assets = { upload: function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { var id = 'a' + Date.now().toString(16) + Math.random().toString(16).slice(2, 8); try { localStorage.setItem(P + 'asset:' + id, r.result); } catch (e) { return no({ code: 'quota', message: 'Local storage full' }); } ok({ id: id, url: r.result, sizeBytes: b.size, contentType: b.type }); }; r.onerror = no; r.readAsDataURL(b); }); }, list: function () { return Promise.resolve({ assets: [], usage: {} }); }, delete: function () { return Promise.resolve(); } };
  var map = { db: db, user: user, downloads: downloads, assets: assets };
  window.claude = { use: function (n) { return Promise.resolve(map[n] || null); } };
})();
