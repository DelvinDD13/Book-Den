
  // ---------- his books, by year ----------
  const APP = typeof getOverride === 'function';
  const L64 = window.L64 = {};
  const G = { epic: 'Epic Fantasy', roma: 'Romantasy', lit: 'LitRPG', grim: 'Grimdark', sf: 'Science Fiction', myth: 'Mythology', cosm: 'Cosmere', other: 'Other' };
  const GC = { epic: '#4fa36b', roma: '#e58aa9', lit: '#f2a13b', grim: '#6c6a8f', sf: '#4c8fd6', myth: '#e9d14c', cosm: '#3fb0a8', other: '#a5a097' };
  const NONC = /Skyward|Starsight|Cytonic|Defiant|Steelheart|Firefight|Calamity|Mitosis|Reckoner|Evershore|Sunreach|ReDawn|Skyward Flight|Alcatraz|Rithmatist|Frugal Wizard|Lux|Dark One|Infinity Blade/i;
  const bucket = b => { const g = String(b.genre || ''), a = String(b.author || '');
    if (/Brandon Sanderson/.test(a) && !NONC.test(b.t + ' ' + (b.series || ''))) return 'cosm';
    if (/LitRPG|Progression/i.test(g)) return 'lit'; if (/Romantasy|Romance/i.test(g)) return 'roma'; if (/Grimdark/i.test(g)) return 'grim';
    if (/Science|Sci-Fi|Dystop/i.test(g)) return 'sf'; if (/Myth|Retelling/i.test(g)) return 'myth'; if (/Fantasy/i.test(g)) return 'epic'; return 'other'; };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const short = t => { try { return shortTitle(t); } catch (e) { return String(t).split(':')[0]; } };
  const cov = t => { try { return coverInner(t); } catch (e) { return ''; } };
  const O = k => { try { return getOverride(k) || {}; } catch (e) { return {}; } };
  const hm = n => n >= 10 ? Math.round(n) : Math.round(n * 10) / 10;
  function lib(year) { let B = []; try { if (L4.clear) L4.clear(); B = L4.ctx().B; } catch (e) {}
    const fin = B.filter(b => b.read && String(b.fin || '').slice(0, 4) === String(year)).map(b => ({ t: b.t, a: b.author || '', g: bucket(b), d: String(b.fin).slice(0, 10), hr: b.hours || 0, p: b.pages || 0, r: b.myR || 0, st: b.started || '' })).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.t < y.t ? -1 : 1);
    const now = B.filter(b => { try { const s = getStatus(b.t); return s === 'reading' || s === 'listening'; } catch (e) { return false; } }).map(b => ({ t: b.t, g: bucket(b) }));
    return { fin, now, all: B }; }
  function readDays(year) { const R = {}; try { L35.all().forEach(x => { if (x.min > 0 && x.d.slice(0, 4) === String(year)) R[x.d] = 1; }); } catch (e) {} return R; }
  function noteOf(t) { try { const n = L35.notes(L35.keyFor(t)).find(x => (x.t || x.b || t) === t || !x.t) || L35.notes(L35.keyFor(t))[0]; return n ? String(n.tx || n.text || '') : ''; } catch (e) { return ''; } }
  const kept = () => { const o = O('notebook'); return { goal: +o.goal > 0 ? +o.goal : 60 }; };
  function save(patch) { try { setOverride('notebook', Object.assign({}, O('notebook'), patch)); } catch (e) { console.warn('l64 save', e); } }

  // ---------- the pages ----------
  const TABS = ['Stack', 'Shelf', 'Tetris', 'Months', 'Ratings', 'Genres', 'Days', 'Cards', 'Month'];
  let root = null, tab = 'Shelf', year = new Date().getFullYear(), cm = new Date().getMonth(), L = null, away = false;
  const q = s => root.querySelector(s);
  const title = (txt, hl) => '<h1 class="n-h1" style="--hl:' + hl + '">' + txt + '</h1>';
  function stack() { let P = []; try { P = L56.plan().P || L56.P || []; } catch (e) {}
    const read = new Set(L.all.filter(b => b.read).map(b => b.t)), byT = {}; L.all.forEach(b => { byT[b.t] = b; });
    const items = P.slice(0, 14).map(x => { const name = (x && (x.name || x.n || x[1])) || String(x), t = x && (x.t || x.title); const b = t && byT[t]; return { name: short(name), g: b ? bucket(b) : 'other', done: !!(t && read.has(t)) }; });
    const ny = (() => { try { return L56.YEAR || 2027; } catch (e) { return 2027; } })();
    return title('in ' + ny, '#9fb8ea') + '<div class="n-stack">' + items.map((b, i) => '<div class="n-sb' + (b.done ? '' : ' n-no') + '" style="width:' + (78 + (i * 37) % 16) + '%;translate:' + ((i * 23) % 30 - 15) + 'px 0;rotate:' + ((i * 13) % 5 - 2) * .4 + 'deg;--c:' + GC[b.g] + '">' + h(b.name) + '</div>').join('') + '</div><p class="n-foot">' + items.filter(b => b.done).length + ' of ' + items.length + '</p>'; }
  function shelf() { const goal = kept().goal, list = L.fin, rows = []; let i = 0;
    const per = Math.max(4, Math.ceil(Math.max(goal, list.length) / 4));
    while (i < Math.max(goal, list.length)) { let row = '', w = 0; const W = root.clientWidth - 30;
      while (w < W - 22 && i < Math.max(goal, list.length)) { const b = list[i];
        if (b && b.hr && b.hr < 6 && list[i + 1] && list[i + 1].hr < 6 && w < W - 130) { const st = []; while (list[i] && list[i].hr < 6 && st.length < 4) { st.push(list[i]); i++; } row += '<div class="n-hs">' + st.map((x, k) => '<button class="n-hb" data-l64="book" data-t="' + h(x.t) + '" style="--c:' + GC[x.g] + ';width:' + (100 + (k * 29) % 28) + 'px;margin-left:' + (k * 7) % 10 + 'px">' + h(short(x.t)) + '</button>').join('') + '</div>'; w += 128; continue; }
        const sw = b ? Math.max(18, Math.min(34, 10 + (b.hr || 8) * .55)) : 20, sh = 104 + (i * 31) % 34;
        row += b ? '<button class="n-sp" data-l64="book" data-t="' + h(b.t) + '" style="width:' + sw + 'px;height:' + sh + 'px;--c:' + GC[b.g] + '"><i></i><span>' + h(short(b.t)) + '</span><i></i></button>' : '<span class="n-sp n-empty" style="width:' + sw + 'px;height:' + sh + 'px"></span>';
        w += sw + 1; i++; }
      rows.push('<div class="n-shelf">' + row + '</div>'); }
    return title('Reading goal: <button class="n-goal" data-l64="goal">' + goal + '</button>', '#c7a6e8') + rows.join('') + '<p class="n-foot">' + list.length + ' of ' + goal + '</p>'; }
  function tetris() { const W = 12, c = Math.floor((root.clientWidth - 140) / W), P = { I: [[0, 0], [1, 0], [2, 0], [3, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], J: [[1, 0], [1, 1], [1, 2], [0, 2]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]] };
    const shape = { epic: 'I', roma: 'T', lit: 'L', grim: 'Z', sf: 'O', myth: 'S', cosm: 'J', other: 'S' }, H = Math.max(26, Math.ceil(L.fin.length * 4 / W) + 8);
    const rot = p => p.map(([x, y]) => [-y, x]), norm = p => { const mx = Math.min(...p.map(v => v[0])), my = Math.min(...p.map(v => v[1])); return p.map(([x, y]) => [x - mx, y - my]); };
    const grid = Array.from({ length: H }, () => Array(W).fill(0)), cells = [], fits = (p, x, y) => p.every(([a, b]) => x + a >= 0 && x + a < W && y + b < H && !grid[y + b][x + a]);
    L.fin.forEach(b => { let best = null, p = P[shape[b.g]]; for (let r = 0; r < 4; r++) { p = norm(r ? rot(p) : p); for (let x = 0; x < W; x++) { if (!fits(p, x, 0)) continue; let y = 0; while (fits(p, x, y + 1)) y++; const top = Math.min(...p.map(v => y + v[1])); let holes = 0; p.forEach(([a, bb]) => { for (let yy = y + bb + 1; yy < H && !grid[yy][x + a] && !p.some(v => v[0] === a && v[1] + y === yy); yy++) holes++; }); const sc = -top * 10 + holes * 25 + x * .01; if (!best || sc < best.sc) best = { sc, p, x, y }; } }
      if (best) best.p.forEach(([a, bb]) => { grid[best.y + bb][best.x + a] = 1; cells.push([best.x + a, best.y + bb, b.g]); }); });
    const used = cells.length ? Math.min(...cells.map(v => v[1])) : H, top = Math.max(0, Math.min(used - 4, H - 24)), vis = H - top;
    const cnt = {}; L.fin.forEach(b => { cnt[b.g] = (cnt[b.g] || 0) + 1; });
    const leg = Object.keys(shape).filter(g => cnt[g]).map(g => { const pp = norm(P[shape[g]]); return '<div class="n-lg"><b>' + cnt[g] + '</b><span style="width:' + (Math.max(...pp.map(v => v[0])) + 1) * 12 + 'px;height:' + (Math.max(...pp.map(v => v[1])) + 1) * 12 + 'px">' + pp.map(([x, y]) => '<i class="n-cell" style="left:' + x * 12 + 'px;top:' + y * 12 + 'px;width:12px;height:12px;background:' + GC[g] + '"></i>').join('') + '</span>' + G[g] + '</div>'; }).join('');
    return title('Book Tetris', '#e58ad0') + '<div class="n-tet"><div class="n-well" style="width:' + (W * c + 4) + 'px;height:' + (vis * c + 4) + 'px">' + cells.filter(v => v[1] >= top).map(([x, y, g]) => '<i class="n-cell" style="left:' + x * c + 'px;top:' + (y - top) * c + 'px;width:' + c + 'px;height:' + c + 'px;background:' + GC[g] + '"></i>').join('') + '</div><div class="n-legend">' + leg + '</div></div>'; }
  function months() { const m = Array(12).fill(0); L.fin.forEach(b => m[+b.d.slice(5, 7) - 1]++); const mx = Math.max(10, Math.ceil(Math.max(...m) / 5) * 5 + 2), cw = root.clientWidth - 36, ch = 440, bw = cw / 12 - 2, C = ['#a9bfe0', '#efa7b6', '#6fbf5e', '#6c6ccf', '#f09aa6', '#f3a640', '#a43b3b', '#f2d64b', '#3a8f8f', '#c47a4c', '#a78bd6', '#5aa0d8'];
    let s = '<div class="n-chart" style="height:' + ch + 'px;width:' + cw + 'px;margin:0 18px">'; m.forEach((n, i) => { const hh = ch * n / mx; s += '<div class="n-vbar" style="left:' + (i * (bw + 2) + 1) + 'px;width:' + bw + 'px;height:' + hh + 'px;background:' + C[i] + ';--u:' + ch / mx + 'px"></div><span class="n-lab n-rot" style="left:' + (i * (bw + 2) + bw / 2 - 6) + 'px;top:' + (ch + 6) + 'px">' + MON[i] + '</span>' + (n ? '<span class="n-lab" style="left:' + (i * (bw + 2) + bw / 2 - 5) + 'px;bottom:' + (hh + 2) + 'px">' + n + '</span>' : ''); });
    const hrs = L.fin.reduce((a, b) => a + b.hr, 0); return title('Monthly tracker', '#f2e36a') + s + '</div><p class="n-foot" style="margin-top:44px">' + L.fin.length + ' books · ' + Math.round(hrs) + ' hours</p>'; }
  function ratings() { const steps = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], C = ['#9a948a', '#9a948a', '#f3a640', '#e0574a', '#3a9a6a', '#eadb45', '#2c48c8', '#9a7fd0', '#d4439a'];
    const n = steps.map(v => L.fin.filter(b => Math.round(b.r * 2) / 2 === v).length), none = L.fin.filter(b => !b.r).length, cw = root.clientWidth - 62, rh = 52, unit = Math.max(4, Math.min(18, Math.floor((cw - 30) / Math.max(1, ...n))));
    let s = '<div class="n-chart" style="height:' + rh * 9 + 'px;width:' + cw + 'px;margin-left:44px">'; steps.forEach((v, i) => { s += '<span class="n-lab n-big" style="left:-34px;top:' + (i * rh + 12) + 'px">' + v + '</span>' + (i ? '<i class="n-rule" style="top:' + i * rh + 'px"></i>' : '') + (n[i] ? '<div class="n-hbar" style="top:' + (i * rh + 13) + 'px;width:' + n[i] * unit + 'px;background:' + C[i] + ';--u:' + unit + 'px"></div><span class="n-lab" style="top:' + (i * rh + 13) + 'px;left:' + (n[i] * unit + 8) + 'px">' + n[i] + '</span>' : ''); });
    return title('Rating tracker', '#f2e36a') + s + '</div>' + (none ? '<p class="n-foot">' + none + ' not rated</p>' : ''); }
  function genres() { const gs = Object.keys(G), n = gs.map(g => L.fin.filter(b => b.g === g).length), cw = root.clientWidth - 62, ch = 450, bw = cw / gs.length, mx = Math.max(10, Math.ceil(Math.max(...n) / 5) * 5);
    let s = '<div class="n-chart" style="height:' + ch + 'px;width:' + cw + 'px;margin-left:44px">'; for (let v = 5; v <= mx; v += 5) s += '<span class="n-lab" style="left:-30px;bottom:' + (ch * v / mx - 10) + 'px">' + v + '</span>';
    gs.forEach((g, i) => { const hh = ch * n[i] / mx; s += (i ? '<i class="n-col" style="left:' + i * bw + 'px"></i>' : '') + '<div class="n-vbar" style="left:' + (i * bw + 2) + 'px;width:' + (bw - 4) + 'px;height:' + hh + 'px;background:' + GC[g] + ';--u:' + ch / mx + 'px"></div><span class="n-lab n-up" style="left:' + (i * bw + bw / 2 - 9) + 'px;bottom:6px">' + G[g] + (n[i] ? ' · ' + n[i] : '') + '</span>'; });
    return title('Genre tracker', '#f2e36a') + s + '</div>'; }
  function days() { const R = readDays(year), F = {}; L.fin.forEach(b => { F[b.d] = 1; }); const today = iso(new Date()), cw = Math.floor((root.clientWidth - 52) / 12), ch = 18.5;
    let s = '<div class="n-days" style="height:' + (32 * ch + 10) + 'px;margin-left:36px">'; MON.forEach((m, i) => { s += '<span class="n-lab n-sm" style="left:' + (i * cw + 2) + 'px;top:0">' + m + '</span>'; });
    for (let d = 1; d <= 31; d++) { s += '<span class="n-lab n-xs" style="left:-22px;top:' + (d * ch + 2) + 'px">' + d + '</span>';
      for (let mo = 0; mo < 12; mo++) { const dt = new Date(year, mo, d); if (dt.getMonth() !== mo) continue; const k = iso(dt); s += '<i class="n-dg' + (F[k] ? ' n-fin' : R[k] ? ' n-read' : '') + (k > today ? ' n-later' : '') + '" style="left:' + mo * cw + 'px;top:' + (d * ch + 2) + 'px;width:' + cw + 'px;height:' + ch + 'px"></i>'; } }
    return title('Which days I read', '#a8dc84') + s + '</div><p class="n-foot">' + Object.keys(R).length + ' days</p>'; }
  function cards() { const mo = String(cm + 1).padStart(2, '0'), list = L.fin.filter(b => b.d.slice(5, 7) === mo).reverse();
    return '<div class="n-mrow"><button class="n-btn" data-l64="mo" data-i="-1" aria-label="Earlier month">‹</button>' + title(MONF[cm], '#e3b06e') + '<button class="n-btn" data-l64="mo" data-i="1" aria-label="Later month">›</button></div>' +
      (list.length ? list.map(b => { const n = noteOf(b.t); return '<button class="n-rc" data-l64="book" data-t="' + h(b.t) + '"><span class="n-cov">' + cov(b.t) + '</span><span class="n-st"><b>' + h(short(b.t)) + (b.a ? ' by ' + h(b.a.split(/,| and /)[0].split(' ').slice(-1)[0]) : '') + '</b><b>' + (b.st ? (+b.st.slice(5, 7)) + '/' + (+b.st.slice(8, 10)) + '–' : '') + (+b.d.slice(5, 7)) + '/' + (+b.d.slice(8, 10)) + (b.p ? ' · ' + b.p + ' pgs' : '') + (b.hr ? ' · ' + hm(b.hr) + ' h' : '') + (b.r ? ' · ' + b.r + '★' : '') + '</b><b>Genre: ' + G[b.g] + '</b>' + (n ? '<em>' + h(n.length > 160 ? n.slice(0, 157) + '…' : n) + '</em>' : '') + '</span></button>'; }).join('') : '<p class="n-foot">No books finished in ' + MONF[cm] + '.</p>'); }
  function month() { const mo = String(cm + 1).padStart(2, '0'), done = L.fin.filter(b => b.d.slice(5, 7) === mo), seen = new Set(done.map(b => b.t)), list = done.map(b => ({ t: b.t, on: 1 })).concat(L.now.filter(b => !seen.has(b.t)).map(b => ({ t: b.t, on: 0 })));
    const R = readDays(year), mins = (() => { try { return L35.all().filter(x => x.d.slice(0, 7) === year + '-' + mo).reduce((a, x) => a + x.min, 0); } catch (e) { return 0; } })(), rated = done.filter(b => b.r), avg = rated.length ? Math.round(rated.reduce((a, b) => a + b.r, 0) / rated.length * 10) / 10 : 0;
    return '<div class="n-frame"><div class="n-mt"><button class="n-btn" data-l64="mo" data-i="-1" aria-label="Earlier month">‹</button><span>' + MONF[cm] + '</span><button class="n-btn" data-l64="mo" data-i="1" aria-label="Later month">›</button></div><div class="n-tape"></div><div class="n-ck">' +
      (list.length ? list.map(x => '<button class="n-ci' + (x.on ? ' on' : '') + '" data-l64="book" data-t="' + h(x.t) + '"><i class="n-box"></i><span>' + h(short(x.t)) + '</span></button>').join('') : '<p class="n-foot">Nothing yet</p>') + '</div></div>' +
      '<div class="n-frame"><div class="n-sth">Stats:</div><div class="n-stats"><div><b>' + done.length + '</b>' + (done.length === 1 ? 'book' : 'books') + '</div><div><b>' + done.reduce((a, b) => a + b.p, 0).toLocaleString('en-US') + '</b>pages</div><div><b>' + (mins ? hm(mins / 60) : Math.round(done.reduce((a, b) => a + b.hr, 0))) + ' h</b>' + (mins ? 'logged' : 'listened') + '</div><div><b>' + (avg ? avg + '★' : '—') + '</b>average</div><div><b>' + Object.keys(R).filter(k => k.slice(5, 7) === mo).length + '</b>days read</div></div></div>'; }
  const PAGE = { Stack: stack, Shelf: shelf, Tetris: tetris, Months: months, Ratings: ratings, Genres: genres, Days: days, Cards: cards, Month: month };

  function draw() { if (!root) return; L = lib(year); const sc = q('.n-body').scrollTop;
    q('.n-tabs').innerHTML = TABS.map(x => '<button class="n-tab' + (x === tab ? ' on' : '') + '" data-l64="tab" data-t="' + x + '">' + (x === 'Month' ? MON[cm] : x) + '</button>').join('');
    let html = ''; try { html = PAGE[tab](); } catch (e) { console.warn('l64 ' + tab, e); html = '<p class="n-foot">This page could not be drawn.</p>'; }
    q('.n-body').innerHTML = html; q('.n-body').scrollTop = sc; q('.n-yr').textContent = year; }
  function mount() { if (root) return; root = document.createElement('div'); root.className = 'd-l64'; root.id = 'l64';
    root.innerHTML = '<div class="n-bar"><button class="n-btn n-back" data-l64="close">‹ Home</button><b class="n-ttl">Notebook</b><button class="n-btn" data-l64="yr" data-i="-1" aria-label="Year before">‹</button><span class="n-yr"></span><button class="n-btn" data-l64="yr" data-i="1" aria-label="Year after">›</button></div><div class="n-tabs"></div><div class="n-body"></div><div class="n-sheet"><div class="n-card"></div></div>';
    document.body.appendChild(root); }
  L64.open = function (t) { mount(); if (t && PAGE[t]) tab = t; try { tab = localStorage.getItem('den:nb') || tab; } catch (e) {} if (t && PAGE[t]) tab = t; root.classList.add('on'); draw(); };
  L64.close = () => { if (root) { root.classList.remove('on'); q('.n-sheet').classList.remove('on'); } };
  L64.state = () => ({ on: !!(root && root.classList.contains('on')), tab, year, month: cm, fin: L ? L.fin.length : 0 });
  L64.lib = () => lib(year); L64.bucket = bucket;
  function goalSheet() { const s = q('.n-sheet'); q('.n-card').innerHTML = '<b class="n-h2">Reading goal for ' + year + '</b><input id="l64goal" class="n-in" type="number" inputmode="numeric" min="1" max="999" value="' + kept().goal + '"><div class="n-acts"><button class="n-btn" data-l64="unsheet">Cancel</button><button class="n-btn n-gold" data-l64="savegoal">Save</button></div>'; s.classList.add('on'); }
  function openBook(t) { if (typeof openSheet !== 'function') return; away = true; root.classList.remove('on'); try { openSheet(t); } catch (e) { root.classList.add('on'); away = false; return; }
    const sh = document.getElementById('sheet'); if (!sh) return; const mo = new MutationObserver(() => { if (!sh.classList.contains('open')) { mo.disconnect(); if (away) { away = false; root.classList.add('on'); draw(); } } }); mo.observe(sh, { attributes: true, attributeFilter: ['class'] }); }
  document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-l64]'); if (!el) return; const a = el.dataset.l64; e.preventDefault();
    if (a === 'open') return L64.open(); if (!root) return;
    if (a === 'close') L64.close(); else if (a === 'tab') { tab = el.dataset.t; try { localStorage.setItem('den:nb', tab); } catch (x) {} q('.n-body').scrollTop = 0; draw(); }
    else if (a === 'yr') { year += +el.dataset.i; draw(); } else if (a === 'mo') { cm += +el.dataset.i; if (cm < 0) { cm = 11; year--; } if (cm > 11) { cm = 0; year++; } draw(); }
    else if (a === 'book') openBook(el.dataset.t); else if (a === 'goal') goalSheet(); else if (a === 'unsheet') q('.n-sheet').classList.remove('on');
    else if (a === 'savegoal') { const v = Math.round(+q('#l64goal').value); if (v > 0 && v < 1000) { save({ goal: v }); q('.n-sheet').classList.remove('on'); draw(); } } });
  addEventListener('resize', () => { if (root && root.classList.contains('on')) draw(); });
  // the way in: a chip in the Home header, beside Look and Backlog
  try { if (window.L11 && L11.head) { const _h = L11.head; L11.head = function () { const r = _h.apply(this, arguments); try { const hero = document.querySelector('header.hero'), d = hero && hero.querySelector('.d-head'); if (d && hero.classList.contains('b-home') && !d.querySelector('.d-l64chip')) d.insertAdjacentHTML('beforeend', '<button class="d-l64chip" data-l64="open">Notebook</button>'); } catch (e) { console.warn('l64 head', e); } return r; }; try { L11.head(); } catch (e) {} } } catch (e) {}
  try { if (window.L44 && L44.quiet) { const _q = L44.quiet; L44.quiet = function () { if (root && root.classList.contains('on')) return false; return _q.apply(this, arguments); }; } } catch (e) {}
