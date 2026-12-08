// A made-up store for tests: 2026 finishes, ratings, reading sessions on real titles. Not his data.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = '/home/claude/book-den';
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200); r.end(d); }); }).listen(8932);
const WANT = ['Medalon','Treason Keep','Harshini','Wolfblade','Warrior','Warlord','The Hunger Games','Catching Fire','Mockingjay','Dungeon Crawler Carl',"Carl's Doomsday",'Anarchist','Feral Gods',"Butcher's Masquerade",'Bedlam Bride','Inevitable Ruin','Parade of Horribles','Throne of Glass','Crown of Midnight','Heir of Fire','Queen of Shadows','Empire of Storms','Tower of Dawn','Kingdom of Ash','The Cruel Prince','The Wicked King','The Queen of Nothing','Just for the Summer','Vicious','The Blade Itself','Before They Are Hanged','Last Argument of Kings','Galatea','Skyward',"The Emperor's Soul",'Tress of the Emerald','Yumi and the Nightmare','The Fires of December','The Final Empire','The Well of Ascension','The Hero of Ages','The Way of Kings','The Serviceberry','Words of Radiance','Edgedancer'];
(async () => { const br = await chromium.launch(), ctx = await br.newContext(); await ctx.route(u => !/^http:\/\/localhost/.test(u.href), r => r.abort());
  const pg = await ctx.newPage(); await pg.goto('http://localhost:8932/'); await pg.waitForTimeout(6000);
  const titles = await pg.evaluate(W => W.map(w => ALL_TITLES.find(t => t.startsWith(w)) || ALL_TITLES.find(t => t.includes(w))).filter(Boolean), WANT);
  const v = {}, now = 1764000000000; let day = new Date('2026-01-03');
  titles.forEach((t, i) => { const d = new Date(2026, Math.min(11, Math.floor(i / 4)), 2 + (i * 7) % 26); if (i === titles.length - 1) d.setMonth(11, 1);
    const fin = d.toISOString().slice(0, 10), st = new Date(d - 6 * 864e5).toISOString().slice(0, 10), rs = []; for (let k = 0; k < 4; k++) rs.push([new Date(d - k * 1.5 * 864e5).toISOString(), 40 + k * 10, 1.8]);
    v[t] = { u: now, j: JSON.stringify({ status: 'read', finished: fin, started: st, myRating: [4, 4.5, 5, 3.5, 4][i % 5], rs }) }; });
  v['jr:b:' + titles[titles.length - 3]] = { u: now, j: JSON.stringify({ n: [{ id: 'a', at: now, tx: 'Slaps.' }] }) };
  fs.writeFileSync('store.json', JSON.stringify({ ok: true, v })); console.log('titles', titles.length, titles.slice(-4)); await br.close(); srv.close(); })();
