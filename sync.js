/*
Sincronizzazione tra dispositivi: i dati di un'app (una mappa percorso → documento) stanno in un file
JSON in un repository GitHub privato. Ogni documento porta l'ora dell'ultima modifica: unendo locale
e remoto vince la più recente; una cancellazione lascia una "lapide" con la sua ora.
Il token e il nome del repository restano in questo browser e vengono mandati solo ad api.github.com.
*/
const Sync = (() => {
  const LSg = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const LSs = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const API = 'https://api.github.com';
  let opt = null, meta = null, timer = null, running = null, again = false, state = { st: 'off', msg: '', at: 0 };
  const listeners = [];

  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; };
  const repo = () => (LSg('sync.repo') || 'nicolaq-ai/octopus-dati').trim();
  const token = () => (LSg('sync.token') || '').trim();
  const enabled = () => !!token();
  const metaKey = () => 'sync.meta.' + opt.file;
  const loadMeta = () => { try { meta = JSON.parse(LSg(metaKey()) || 'null'); } catch (e) { meta = null; } if (!meta) meta = { t: {}, del: {}, known: {}, first: true }; };
  const saveMeta = () => LSs(metaKey(), JSON.stringify(meta));
  const tell = (st, msg) => { state = { st, msg: msg || '', at: st === 'ok' ? Date.now() : state.at }; listeners.forEach((f) => { try { f(state); } catch (e) {} }); };

  // segna l'ora dei documenti cambiati qui dall'ultima volta (le modifiche fatte prima della prima sincronizzazione valgono "vecchie": se il dato c'è già online, vince quello)
  function stamp() {
    const now = Date.now(), data = opt.get(), seen = {};
    for (const p in data) {
      if (opt.exclude(p)) continue;
      seen[p] = 1;
      const h = hash(JSON.stringify(data[p]));
      if (meta.known[p] !== h) { meta.known[p] = h; meta.t[p] = meta.first ? 0 : now; delete meta.del[p]; }
    }
    for (const p in meta.known) if (!seen[p]) { delete meta.known[p]; delete meta.t[p]; meta.del[p] = now; }
    saveMeta();
  }

  async function gh(path, init) {
    let r;
    try { r = await fetch(API + path, { cache: 'no-store', ...init, headers: { Authorization: 'Bearer ' + token(), 'X-GitHub-Api-Version': '2022-11-28', ...(init && init.headers) } }); }
    catch (e) { throw { code: 'offline' }; }
    return r;
  }
  async function readRemote() {
    const r = await gh('/repos/' + repo() + '/contents/', { headers: { Accept: 'application/vnd.github+json' } });
    if (r.status === 401) throw { code: 'token' };
    if (r.status === 404) {
      // repository vuoto (nessun file ancora) oppure non raggiungibile con questo token
      const r2 = await gh('/repos/' + repo(), { headers: { Accept: 'application/vnd.github+json' } });
      if (r2.ok) return { sha: null, data: { docs: {}, del: {} } };
      throw { code: r2.status === 401 ? 'token' : 'repo' };
    }
    if (r.status === 403) throw { code: 'perm' };
    if (!r.ok) throw { code: 'http', status: r.status };
    const list = await r.json();
    const f = (Array.isArray(list) ? list : []).find((x) => x.name === opt.file);
    if (!f) return { sha: null, data: { docs: {}, del: {} } };
    const b = await gh('/repos/' + repo() + '/git/blobs/' + f.sha, { headers: { Accept: 'application/vnd.github.raw+json' } });
    if (!b.ok) throw { code: 'http', status: b.status };
    let data;
    try { data = JSON.parse(await b.text()); } catch (e) { throw { code: 'corrupt' }; }
    return { sha: f.sha, data: { docs: data.docs || {}, del: data.del || {} } };
  }
  function b64(s) {
    const u = new TextEncoder().encode(s); let bin = '';
    for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  async function writeRemote(sha, out) {
    const body = { message: 'Sincronizzazione ' + opt.file + ' · ' + new Date().toISOString().slice(0, 16).replace('T', ' '), content: b64(JSON.stringify(out)) };
    if (sha) body.sha = sha;
    const r = await gh('/repos/' + repo() + '/contents/' + encodeURIComponent(opt.file), { method: 'PUT', headers: { Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) throw { code: 'race' };
    if (r.status === 401) throw { code: 'token' };
    if (r.status === 403 || r.status === 404) throw { code: 'perm' };
    if (!r.ok) throw { code: 'http', status: r.status };
  }

  async function cycle() {
    stamp();
    const local = opt.get();
    const rem = await readRemote();
    const docs = {}, del = {};
    const paths = new Set([...Object.keys(rem.data.docs), ...Object.keys(rem.data.del), ...Object.keys(meta.known), ...Object.keys(meta.del)]);
    for (const p of paths) {
      if (opt.exclude(p)) continue;
      const rd = rem.data.docs[p], rx = rem.data.del[p];
      const lt = meta.known[p] != null ? (meta.t[p] || 0) : null, lx = meta.del[p];
      // candidati: [ora, valore|undefined per cancellato, provenienza]; a parità vince il remoto
      const c = [];
      if (rd) c.push([rd.t || 0, rd.d, 1]);
      if (rx != null) c.push([rx, undefined, 1]);
      if (lt != null) c.push([lt, local[p], 0]);
      if (lx != null) c.push([lx, undefined, 0]);
      c.sort((a, b) => b[0] - a[0] || b[2] - a[2]);
      const w = c[0];
      if (w[1] === undefined) del[p] = w[0]; else docs[p] = { t: w[0], d: w[1] };
    }
    // vecchie lapidi oltre i 90 giorni: non servono più
    const lim = Date.now() - 90 * 86400000;
    for (const p in del) if (del[p] < lim) delete del[p];
    const out = { v: 1, app: opt.file, docs, del };

    // applica in locale ciò che arriva da fuori
    const next = {}; let changedHere = false;
    for (const p in local) if (opt.exclude(p)) next[p] = local[p];
    for (const p in docs) next[p] = docs[p].d;
    const keysA = Object.keys(local).filter((p) => !opt.exclude(p)), keysB = Object.keys(docs);
    if (keysA.length !== keysB.length) changedHere = true;
    else for (const p of keysB) if (!(p in local) || JSON.stringify(local[p]) !== JSON.stringify(docs[p].d)) { changedHere = true; break; }
    meta = { t: {}, del: { ...del }, known: {}, first: false };
    for (const p in docs) { meta.t[p] = docs[p].t; meta.known[p] = hash(JSON.stringify(docs[p].d)); }
    saveMeta();
    if (changedHere) { opt.set(next); }

    const remoteSame = JSON.stringify(sortObj(rem.data.docs)) === JSON.stringify(sortObj(docs)) && JSON.stringify(sortObj(rem.data.del)) === JSON.stringify(sortObj(del));
    if (!remoteSame || !rem.sha) await writeRemote(rem.sha, out);
    if (changedHere && opt.onRemote) opt.onRemote();
  }
  const sortObj = (o) => Object.keys(o).sort().reduce((a, k) => { a[k] = o[k]; return a; }, {});

  async function now() {
    if (!opt || !enabled()) { tell('off'); return; }
    if (running) { again = true; return running; }
    running = (async () => {
      tell('busy');
      for (let i = 0; i < 3; i++) {
        try { await cycle(); tell('ok'); break; }
        catch (e) {
          if (e && e.code === 'race' && i < 2) continue;
          const c = e && e.code;
          tell('err', c === 'offline' ? 'Offline: sincronizzo appena torna la rete.'
            : c === 'token' ? 'GitHub non accetta il token: controllalo.'
            : c === 'repo' ? 'Non trovo il repository ' + repo() + ' con questo token.'
            : c === 'perm' ? 'Il token non può scrivere in ' + repo() + ': serve il permesso Contents in lettura e scrittura.'
            : c === 'corrupt' ? 'Il file online è danneggiato: non lo tocco.'
            : 'Errore di GitHub' + (e && e.status ? ' (' + e.status + ')' : '') + ': riprovo più tardi.');
          break;
        }
      }
    })();
    try { await running; } finally { running = null; }
    if (again) { again = false; return now(); }
  }
  function changed() {
    if (!opt) return;
    try { stamp(); } catch (e) {}
    if (!enabled()) return;
    clearTimeout(timer); timer = setTimeout(now, 2500);
  }
  function attach(o) {
    opt = { exclude: () => false, ...o };
    loadMeta();
    if (!enabled()) { tell('off'); return; }
    now();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) now(); else if (timer) { clearTimeout(timer); now(); } });
    setInterval(() => { if (!document.hidden) now(); }, 90000);
  }
  function configure(repoName, tok) {
    if (repoName != null) LSs('sync.repo', repoName.trim() || null);
    if (tok != null) LSs('sync.token', tok.trim() || null);
    if (opt && enabled()) { now(); } else tell('off');
  }
  return { attach, changed, now, configure, enabled, repo, onState: (f) => { listeners.push(f); f(state); }, state: () => state };
})();

/* riquadro delle impostazioni: lo stesso nelle due app */
function syncPanel(boxId) {
  const box = document.getElementById(boxId); if (!box) return;
  box.innerHTML = '<h3>Sincronizzazione</h3>' +
    '<p class="tip">Tiene allineati iPhone e computer: i dati di questa app stanno anche in un file del tuo repository GitHub privato. Serve un token GitHub che può leggere e scrivere solo in quel repository (Contents: Read and write). Resta in questo browser e va solo ad api.github.com. La prima volta attivala sul dispositivo con i dati più aggiornati.</p>' +
    '<form id="fSync"><label class="fld">Repository<input id="syRepo" autocomplete="off"></label>' +
    '<label class="fld">Token GitHub<input id="syTok" type="password" autocomplete="off" placeholder="github_pat_…"></label>' +
    '<div class="ctrl"><button class="btn pri" type="submit">Salva</button><button class="btn" type="button" id="syNow">Sincronizza ora</button><button class="btn" type="button" id="syOff">Scollega</button></div></form>' +
    '<p class="setst" id="sySt"></p>';
  document.getElementById('syRepo').value = Sync.repo();
  document.getElementById('fSync').addEventListener('submit', (e) => { e.preventDefault(); Sync.configure(document.getElementById('syRepo').value, document.getElementById('syTok').value || null); document.getElementById('syTok').value = ''; });
  document.getElementById('syNow').addEventListener('click', () => Sync.now());
  document.getElementById('syOff').addEventListener('click', () => Sync.configure(null, ''));
  Sync.onState((s) => {
    const el = document.getElementById('sySt'); if (!el) return;
    const at = s.at ? new Date(s.at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : '';
    el.className = 'setst ' + (s.st === 'ok' ? 'ok' : s.st === 'err' ? 'bad' : '');
    el.textContent = s.st === 'off' ? 'Non collegata: i dati restano solo su questo dispositivo.'
      : s.st === 'busy' ? 'Sincronizzo…'
      : s.st === 'ok' ? 'Sincronizzata alle ' + at + ' con ' + Sync.repo() + '.'
      : s.msg + (at ? ' Ultima riuscita alle ' + at + '.' : '');
  });
}
