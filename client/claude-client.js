/* Browser client for the Nachiyar backend. Provides the same window.claude.use(...) API the app expects,
   but talks to server/index.js over HTTP (+ Server-Sent Events for live updates). */
(function () {
  var TK = 'nc_token', me = null, es = null, subs = [];
  function tok() { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } }
  function api(method, path, body, raw) {
    return fetch('/api' + path, { method: method, headers: Object.assign({ authorization: 'Bearer ' + tok() }, body !== undefined && !raw ? { 'content-type': 'application/json' } : (raw ? { 'content-type': raw } : {})), body: body === undefined ? undefined : (raw ? body : JSON.stringify(body)) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw { code: j.code || ('http_' + r.status), message: j.message || r.statusText }; return j; }); });
  }
  function login() {
    return new Promise(function (ok) {
      function ask(msg) {
        var d = document.createElement('div');
        d.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,50,.92);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
        d.innerHTML = '<form style="background:#fff;padding:22px;border-radius:14px;width:min(92vw,340px)"><h3 style="margin:0 0 6px">Nachiyar Construction</h3><div style="color:#666;font-size:13px;margin-bottom:10px">Enter your access token</div><input type="password" autofocus placeholder="token" style="width:100%;padding:10px;font-size:16px;box-sizing:border-box"><div style="color:#c00;font-size:13px;min-height:18px;margin:6px 0">' + (msg || '') + '</div><button style="width:100%;padding:10px;font-size:16px;background:#0b2a5b;color:#fff;border:0;border-radius:8px">Sign in</button></form>';
        document.body.appendChild(d);
        d.querySelector('form').onsubmit = function (e) {
          e.preventDefault(); var t = d.querySelector('input').value.trim(); try { localStorage.setItem(TK, t); } catch (x) {}
          api('GET', '/me').then(function (u) { me = u; d.remove(); ok(u); }).catch(function () { d.remove(); ask('Wrong token'); });
        };
      }
      api('GET', '/me').then(function (u) { me = u; ok(u); }).catch(function () { ask(''); });
    });
  }
  function events() {
    if (es) return; es = new EventSource('/api/events?token=' + encodeURIComponent(tok()));
    es.onmessage = function (m) { var c; try { c = JSON.parse(m.data).col; } catch (e) { return; } subs.slice().forEach(function (f) { f(c); }); };
  }
  function snapDoc(id, d) { return { id: id, exists: d !== null && d !== undefined, data: function () { return d === null || d === undefined ? undefined : JSON.parse(JSON.stringify(d)); } }; }
  function docRef(col, id) {
    var url = '/db/' + encodeURIComponent(col) + '/' + encodeURIComponent(id);
    return {
      id: id,
      get: function () { return api('GET', url).then(function (r) { return snapDoc(id, r.data); }); },
      set: function (d, opt) { return api('PUT', url + (opt && opt.merge ? '?merge=1' : ''), d).then(function () {}); },
      update: function (d) { return api('PATCH', url, d).then(function () {}); },
      delete: function () { return api('DELETE', url).then(function () {}); },
      onSnapshot: function (ok, err) { var run = function () { api('GET', url).then(function (r) { ok(snapDoc(id, r.data)); }).catch(function (e) { err && err(e); }); }; var f = function (c) { if (c === col) run(); }; subs.push(f); events(); run(); return function () { subs = subs.filter(function (x) { return x !== f; }); }; }
    };
  }
  function query(col, st) {
    st = st || { w: [], o: null, l: 0 };
    function run() { return api('GET', '/db/' + encodeURIComponent(col) + '?q=' + encodeURIComponent(JSON.stringify(st))).then(function (r) { var docs = r.docs.map(function (x) { return snapDoc(x.id, x.data); }); return { docs: docs, size: docs.length, empty: !docs.length }; }); }
    return {
      doc: function (i) { return docRef(col, i); },
      where: function (f, op, v) { return query(col, { w: st.w.concat([[f, op, v]]), o: st.o, l: st.l }); },
      orderBy: function (f, d) { return query(col, { w: st.w, o: [f, d || 'asc'], l: st.l }); },
      limit: function (n) { return query(col, { w: st.w, o: st.o, l: n }); },
      get: run,
      onSnapshot: function (ok, err) { var f = function (c) { if (c === col) run().then(ok).catch(function (e) { err && err(e); }); }; subs.push(f); events(); run().then(ok).catch(function (e) { err && err(e); }); return function () { subs = subs.filter(function (x) { return x !== f; }); }; }
    };
  }
  var db = { collection: function (n) { return query(n); }, doc: function (p) { var q = String(p).split('/'); return docRef(q[0], q.slice(1).join('/')); } };
  var user = {
    me: function () { return Promise.resolve({ name: me.name, id: me.id, email: '' }); }, id: function () { return Promise.resolve(me.id); },
    canEdit: function () { return Promise.resolve(me.role === 'admin'); }, isOwner: function () { return Promise.resolve(me.role === 'admin'); },
    can: function () { return Promise.resolve(me.role !== 'viewer'); },
    profiles: function (ids) { var r = {}; (ids || []).forEach(function (i) { r[i] = { name: i === me.id ? me.name : i }; }); return Promise.resolve(r); }
  };
  var downloads = { save: function (o) { var b = o.data instanceof Blob ? o.data : new Blob([o.data]); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = o.filename || 'file'; document.body.appendChild(a); a.click(); a.remove(); return Promise.resolve(); } };
  var assets = { upload: function (b) { return api('POST', '/assets', b, b.type || 'application/octet-stream'); }, list: function () { return Promise.resolve({ assets: [], usage: {} }); }, delete: function () { return Promise.resolve(); } };
  var map = { db: db, user: user, downloads: downloads, assets: assets };
  var ready = null;
  window.claude = { use: function (n) { if (!map[n]) return Promise.resolve(null); if (!ready) ready = login(); return ready.then(function () { return map[n]; }); } };
})();
