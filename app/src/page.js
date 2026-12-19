'use strict';
// The app's web page, in Hebrew: a theater marquee with the concert, the no-show forecast of tomorrow's show, the
// box-office window to buy at, and "backstage": what the running copy of the app is. It asks /stats every second;
// nothing is loaded from outside the app.

function page(event, version) {
  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>קופת הכרטיסים · ${event.name}</title>
<style>
:root{--stage:#0c0806;--ink:#f6ead7;--mute:#b9a58a;--gold:#e6b35a;--gold-d:#8a6326;--bulb:#ffd987;--red:#ef5a4c;
--green:#62d98f;--amber:#f0b84a;--panel:#16100c;--line:#3a2a1d;--paper:#f4e6c8}
*{box-sizing:border-box}
html,body{margin:0}
body{min-height:100vh;color:var(--ink);background:var(--stage);
font:16px/1.55 "Segoe UI","Noto Sans Hebrew","Arial Hebrew",Arial,system-ui,sans-serif}
body::before{content:"";position:fixed;inset:0;pointer-events:none;
background:radial-gradient(ellipse 55% 42% at 50% -4%,rgba(255,198,112,.26),transparent 72%),
radial-gradient(ellipse 80% 30% at 50% 108%,rgba(120,20,20,.35),transparent 70%)}
.curtain{position:fixed;top:0;bottom:0;width:7vw;max-width:90px;pointer-events:none;
background:repeating-linear-gradient(90deg,#5c0f16 0 10px,#3a080d 10px 18px,#6a131b 18px 26px)}
.curtain.l{left:0;box-shadow:inset -18px 0 24px rgba(0,0,0,.55)}
.curtain.r{right:0;box-shadow:inset 18px 0 24px rgba(0,0,0,.55)}
main{position:relative;width:min(680px,calc(100% - 15vw));margin:0 auto;padding:26px 0 40px}
code,.ltr{direction:ltr;unicode-bidi:isolate;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em}
.kicker{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 14px;color:var(--mute);font-size:14px}
.kicker b{color:var(--gold);font-weight:700;letter-spacing:.02em}
.marquee{position:relative;padding:20px;border-radius:16px;background:#2b1d12;
box-shadow:0 0 0 2px var(--gold-d),0 18px 50px rgba(0,0,0,.6),0 0 60px rgba(255,190,90,.12)}
.marquee::before,.marquee::after{content:"";position:absolute;inset:5px;border-radius:12px;
background:radial-gradient(circle,var(--bulb) 0 3px,rgba(255,217,135,.35) 4px,transparent 6.5px) 0 0/22px 22px round}
.marquee::before{opacity:.4}
.marquee::after{-webkit-mask:repeating-linear-gradient(90deg,#000 0 44px,transparent 44px 88px);
mask:repeating-linear-gradient(90deg,#000 0 44px,transparent 44px 88px);animation:chase 1.4s linear infinite}
@keyframes chase{to{-webkit-mask-position:88px 0;mask-position:88px 0}}
.board{position:relative;z-index:1;text-align:center;padding:18px 16px 20px;border-radius:9px;
background:linear-gradient(#1a120c,#120c08);border:1px solid #4a3522}
.tonight{margin:0;color:var(--gold);font-size:14px;letter-spacing:.12em}
h1{margin:6px 0 10px;direction:ltr;font:900 clamp(30px,6.2vw,50px)/1.05 "Arial Black","Helvetica Neue",Arial,sans-serif;
text-transform:uppercase;letter-spacing:.03em;color:#fff3da;text-shadow:0 0 18px rgba(255,200,110,.5)}
.sign{display:inline-block;margin:0;padding:3px 16px;border-radius:6px;font-weight:700;font-size:15px;
border:1.5px solid currentColor;box-shadow:0 0 14px currentColor inset}
.note{margin:10px 0 0;color:var(--mute);font-size:14px}
.marquee.open .sign{color:var(--green)}
.marquee.closed .sign,.marquee.down .sign{color:var(--red)}
.marquee.opening .sign{color:var(--amber)}
.marquee.closed::after,.marquee.opening::after{animation:none;opacity:.5}
.marquee.down::before,.marquee.down::after{animation:none;filter:grayscale(1) brightness(.35)}
.marquee.down h1{color:#7d7266;text-shadow:none}
.window{margin-top:30px;padding:14px 16px 0;border-radius:150px 150px 14px 14px/70px 70px 14px 14px;
background:linear-gradient(#5b3b22,#3a2415);box-shadow:0 18px 40px rgba(0,0,0,.55)}
.plate{width:max-content;margin:0 auto -14px;position:relative;z-index:1;padding:2px 22px;border-radius:6px;
background:linear-gradient(#f1cf86,#b98a3b);color:#2b1a06;font-weight:800;letter-spacing:.2em}
.glass{padding:30px 20px 20px;border-radius:120px 120px 8px 8px/56px 56px 8px 8px;border:2px solid var(--gold-d);
background:linear-gradient(155deg,rgba(255,255,255,.07),rgba(255,255,255,0) 38%),#110c09}
.ledge{height:18px;margin:0 -16px;border-radius:0 0 12px 12px;background:linear-gradient(#a37a3c,#5c3f1c)}
.counters{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:18px}
.counters div{background:#0b0806;border:1px solid var(--line);border-radius:10px;padding:10px 12px;text-align:center}
.counters b{display:block;font:800 28px/1.15 ui-monospace,Menlo,Consolas,monospace;color:var(--gold);direction:ltr;
font-variant-numeric:tabular-nums}
.counters span{color:var(--mute);font-size:13px}
.buy{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:end;justify-content:center}
.buy label{display:grid;gap:3px;color:var(--mute);font-size:13px}
select,input{font:inherit;color:var(--ink);background:#0b0806;border:1px solid var(--line);border-radius:8px;padding:8px 10px}
input{width:9.5em}
.ticket-btn{font-family:inherit;font-weight:800;font-size:18px;line-height:1;color:#2a1904;background:linear-gradient(#f4c56e,var(--gold));border:0;cursor:pointer;
padding:15px 34px;border-radius:6px;
-webkit-mask:radial-gradient(circle 9px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,
radial-gradient(circle 9px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;
mask:radial-gradient(circle 9px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,
radial-gradient(circle 9px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;transition:transform .12s,filter .12s}
.ticket-btn:hover{transform:translateY(-2px);filter:brightness(1.07)}
.ticket-btn:disabled{filter:grayscale(.6) brightness(.8);cursor:wait;transform:none}
.result{min-height:12px;margin-top:16px}
.stub{display:grid;grid-template-columns:auto 1fr;max-width:430px;margin:0 auto;color:#2b1d10;background:var(--paper);
border-radius:8px;box-shadow:0 8px 22px rgba(0,0,0,.45);animation:print .35s ease-out}
@keyframes print{from{transform:translateY(-10px);opacity:0}}
.stub .no{display:grid;place-items:center;padding:10px 16px;border-left:2px dashed #b9a27a;
font:900 26px/1 ui-monospace,Menlo,Consolas,monospace;color:#a3261c;direction:ltr}
.stub .what{padding:9px 14px;font-size:14px}
.stub .what b{display:block;direction:ltr;text-align:right;font-size:16px}
.stub small{color:#6d5a40}
.err{text-align:center;color:#ffd2cc;background:rgba(239,90,76,.12);border:1px solid rgba(239,90,76,.5);
border-radius:8px;padding:8px 12px;max-width:430px;margin:0 auto}
.forecast{margin-top:26px;background:var(--panel);border:1px solid var(--gold-d);border-radius:14px;padding:18px 20px;
box-shadow:0 0 30px rgba(230,179,90,.08)}
.forecast h2{margin:0 0 2px;font-size:18px;color:var(--gold)}
.forecast .lead{margin:0 0 14px;color:var(--mute);font-size:14px}
.forecast .counters{margin-bottom:12px}
.forecast .model{margin:0;font-size:14px}
.forecast .model.none{color:var(--amber)}
.forecast .model.bad{color:var(--red)}
.backstage{margin-top:30px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px 20px}
.backstage h2{margin:0 0 2px;font-size:18px;color:var(--gold)}
.backstage .lead{margin:0 0 12px;color:var(--mute);font-size:14px}
dl{margin:0;display:grid;gap:0}
dl>div{display:grid;grid-template-columns:8.5em 1fr;gap:12px;padding:9px 0;border-top:1px solid var(--line)}
dt{color:var(--mute);font-size:14px}
dd{margin:0}
dd small{display:block;color:var(--mute);font-size:13px}
.warn{color:var(--amber)}
[hidden]{display:none!important}
footer{margin-top:16px;color:var(--mute);font-size:13px;text-align:center}
.pulse{display:inline-block;width:8px;height:8px;margin-inline-end:6px;border-radius:50%;background:var(--green);
box-shadow:0 0 8px var(--green);vertical-align:1px}
.pulse.off{background:#6b6158;box-shadow:none}
@media (max-width:560px){dl>div{grid-template-columns:1fr;gap:2px}main{width:calc(100% - 28px)}.curtain{display:none}}
@media (prefers-reduced-motion:reduce){.marquee::before,.marquee::after,.stub{animation:none}}
</style>
</head>
<body>
<div class="curtain l"></div><div class="curtain r"></div>
<main>
<p class="kicker"><span><b>קופת הכרטיסים</b> · האפליקציה של התרגיל</span><span>גרסה <span class="ltr" id="ver">${version}</span> <span id="vernote" class="warn"></span></span></p>
<section class="marquee open" id="marquee" aria-live="polite">
<div class="board">
<p class="tonight">הערב על הבמה</p>
<h1>${event.name}</h1>
<p class="sign" id="sign">פתוחה למכירה</p>
<p class="note" id="note" hidden></p>
</div>
</section>
<section class="forecast" aria-live="polite">
<h2>לוח צפי אי־הגעה: המופע של מחר</h2>
<p class="lead">כל <span id="seats">–</span> המושבים נמכרו. לפי הצפי, הקופה משחררת כרטיסי המתנה במקום מי שלא יגיע.</p>
<div class="counters">
<div><b id="frate">–</b><span>צפי אי־הגעה</span></div>
<div><b id="fstandby">–</b><span>כרטיסי המתנה ישוחררו</span></div>
</div>
<p class="model" id="fmodel">–</p>
</section>
<section class="window">
<div class="plate">קופה</div>
<div class="glass">
<div class="counters">
<div><b id="sold">–</b><span>כרטיסים נמכרו</span></div>
<div><b id="last">–</b><span>הכרטיס האחרון</span></div>
<div><b id="revenue">–</b><span>הכנסות, ₪</span></div>
</div>
<div class="buy">
<label>סוג כרטיס<select id="kind"><option value="regular">רגיל</option><option value="vip">VIP</option></select></label>
<label>קוד הנחה<input id="promo" dir="ltr" autocomplete="off" spellcheck="false"></label>
<button id="go" class="ticket-btn" type="button">קנו כרטיס</button>
</div>
<div class="result" id="result" aria-live="polite"></div>
</div>
<div class="ledge"></div>
</section>
<section class="backstage">
<h2>מאחורי הקלעים</h2>
<p class="lead">האפליקציה שעונה לכם עכשיו, כפי שהיא מדווחת על עצמה ב־<code>/stats</code>.</p>
<dl>
<div><dt>רצה על (host)</dt><dd><code id="host">–</code><small id="hostkind"></small></dd></div>
<div><dt>הכרטיסים שנמכרו</dt><dd><span class="warn">בזיכרון של האפליקציה: נמחקים כשהיא נעצרת.</span><small id="uptime"></small></dd></div>
<div><dt>המודל</dt><dd><code>model/noshow.json</code><small>הקובץ שה־pipeline כותב. האפליקציה קוראת אותו מחדש בכל ריענון.</small></dd></div>
<div><dt>מזהה הקופה</dt><dd><code id="office">–</code></dd></div>
</dl>
</section>
<footer><i class="pulse" id="pulse"></i><span id="upd">מתעדכן כל שנייה</span></footer>
</main>
<script>
const $ = (id) => document.getElementById(id);
const PAGE_VERSION = '${version}';
const num = (n) => Number(n).toLocaleString('he-IL');
const KINDS = { regular: 'רגיל', vip: 'VIP' };
const ERRORS = { opening: 'האפליקציה עוד עולה' };
function ago(s) {
  if (s < 60) return s <= 1 ? 'לפני שנייה' : 'לפני ' + s + ' שניות';
  const m = Math.floor(s / 60);
  if (m < 60) return m === 1 ? 'לפני דקה' : 'לפני ' + m + ' דקות';
  const h = Math.floor(m / 60);
  return h === 1 ? 'לפני שעה' : 'לפני ' + h + ' שעות';
}
function hostKind(h) {
  if (/^codespaces-/.test(h)) return 'ה־Codespace שלכם, בלי Docker';
  if (/^[0-9a-f]{12}$/.test(h)) return 'container של Docker (המזהה הקצר שלו)';
  if (/-[a-z0-9]{5,10}-[a-z0-9]{5}$/.test(h)) return 'pod של Kubernetes. ריענון יכול להראות pod אחר';
  return 'המכונה שהאפליקציה רצה עליה';
}
function error(e) {
  if (!e) return 'אין חיבור לאפליקציה';
  if (ERRORS[e]) return ERRORS[e];
  if (/^unknown kind/.test(e)) return 'סוג כרטיס לא מוכר';
  return e;
}
function state(s, note) {
  $('marquee').className = 'marquee ' + s;
  $('sign').textContent = { open: 'פתוחה למכירה', closed: 'המכירה סגורה', opening: 'האפליקציה עולה…', down: 'אין חיבור לאפליקציה' }[s];
  $('note').hidden = !note;
  $('note').textContent = note || '';
  $('pulse').className = 'pulse' + (s === 'down' ? ' off' : '');
}
function board(f) {
  $('seats').textContent = num(f.seats);
  const m = $('fmodel');
  if (!f.model) {
    $('frate').textContent = '–';
    $('fstandby').textContent = '0';
    m.className = 'model ' + (f.error ? 'bad' : 'none');
    m.textContent = f.error ? 'המודל לא נטען: ' + f.error
      : 'אין מודל עדיין: הקופה לא משחררת כרטיסי המתנה, וכל מי שלא יגיע ישאיר מושב ריק.';
    return;
  }
  $('frate').textContent = (f.rate * 100).toFixed(1) + '%';
  $('fstandby').textContent = num(f.standby);
  m.className = 'model';
  m.textContent = 'המודל שרץ עכשיו: ';
  const c = document.createElement('code');
  c.textContent = 'run ' + f.model;
  m.append(c);
}
function show(d) {
  state(d.open ? 'open' : 'closed', d.open ? '' : 'אפשר לראות את הלוח, אבל לא לקנות.');
  $('sold').textContent = num(d.sold);
  $('last').textContent = d.last ? '#' + d.last : '–';
  $('revenue').textContent = d.revenue === undefined ? '–' : num(d.revenue);
  $('ver').textContent = d.version;
  $('vernote').textContent = d.version === PAGE_VERSION ? '' : '· הדף נטען מגרסה ' + PAGE_VERSION + ', רעננו';
  $('host').textContent = d.host;
  $('hostkind').textContent = hostKind(d.host);
  $('uptime').textContent = d.uptime_s === undefined ? '' : 'האפליקציה עלתה ' + ago(d.uptime_s) + '.';
  board(d.forecast);
  $('office').textContent = d.id;
  $('upd').textContent = 'מתעדכן כל שנייה · עודכן ב־' + new Date().toLocaleTimeString('he-IL');
}
let busy = false;
async function tick() {
  if (busy) return;               // a frozen app: one request at a time, not a pile
  busy = true;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 2500);
  let r, d;
  try {
    r = await fetch('/stats', { cache: 'no-store', signal: ctl.signal });
    d = await r.json();
  } catch (e) {
    state('down', e.name === 'AbortError'
      ? 'האפליקציה לא עונה תוך שתי שניות וחצי: אולי היא קפואה. הדף מנסה שוב כל שנייה.'
      : 'האפליקציה לא עונה: אולי היא נעצרה או קרסה. הדף מנסה שוב כל שנייה.');
    return;
  } finally {
    clearTimeout(timer);
    busy = false;
  }
  if (!r.ok) return state(d && d.error === 'opening' ? 'opening' : 'down', d && d.error === 'opening' ? 'עוד רגע אפשר לקנות.' : error(d && d.error));
  show(d);
}
function ticket(d) {
  const stub = document.createElement('div');
  stub.className = 'stub';
  const no = document.createElement('div');
  no.className = 'no';
  no.textContent = '#' + d.ticket;
  const what = document.createElement('div');
  what.className = 'what';
  const title = document.createElement('b');
  title.textContent = document.querySelector('h1').textContent;
  const line = document.createElement('div');
  line.textContent = 'כרטיס ' + (KINDS[d.kind] || 'רגיל') + (d.price !== undefined ? ' · ' + num(d.price) + ' ₪' : '');
  const by = document.createElement('small');
  by.textContent = 'נמכר על ידי ' + d.host;
  what.append(title, line, by);
  stub.append(no, what);
  return stub;
}
$('go').onclick = async () => {
  $('go').disabled = true;
  const q = new URLSearchParams({ name: 'web-' + Math.random().toString(36).slice(2, 7), kind: $('kind').value });
  if ($('promo').value.trim()) q.set('promo', $('promo').value.trim());
  let out;
  try {
    const r = await fetch('/buy?' + q, { cache: 'no-store' });
    const d = await r.json();
    out = r.ok ? ticket(d) : Object.assign(document.createElement('div'), { className: 'err', textContent: 'לא נמכר: ' + error(d.error) });
  } catch {
    out = Object.assign(document.createElement('div'), { className: 'err', textContent: 'לא נמכר: אין חיבור לאפליקציה' });
  }
  $('result').replaceChildren(out);
  $('go').disabled = false;
  tick();
};
tick();
setInterval(tick, 1000);
</script>
</body>
</html>
`;
}

module.exports = { page };
