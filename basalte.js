/* NOCTIS: five perfumes in five niches. Hover and that niche's own light grows brighter while the
   rest of the wall settles; select and the camera travels into it: the wall grows towards the niche
   while the close-up, which is that same piece of the wall re-rendered sharp, grows from its place
   on the wall to full frame over it. Below the wall, only a glass footer. */
(() => {
 const PERFUMES = [
  {name: 'Ambre <em>Nuit</em>', plain: 'Ambre Nuit', accent: '#d9a45e', price: 210, short: 'Amber, labdanum, oud',
   line: 'Smoked amber and labdanum resin, warmed by a thread of oud. Heavy, slow, golden.',
   notes: [['Top', 'Saffron, bergamot'], ['Heart', 'Labdanum, honeyed tobacco'], ['Base', 'Amber, oud, benzoin']]},
  {name: 'Rose <em>Lune</em>', plain: 'Rose Lune', accent: '#e9a9b6', price: 185, short: 'Rose, pink pepper, musk',
   line: 'A rose picked after dark: cool petals, pink pepper and a skin of white musk.',
   notes: [['Top', 'Pink pepper, lychee'], ['Heart', 'Damask rose, peony'], ['Base', 'White musk, cashmere wood']]},
  {name: 'Ga<em>let</em>', plain: 'Galet', accent: '#b8caa6', price: 175, short: 'Fig leaf, green tea, stone',
   line: 'River stone after rain. Fig leaf, green tea and the mineral cool of wet granite.',
   notes: [['Top', 'Fig leaf, green tea'], ['Heart', 'Mineral accord, iris'], ['Base', 'Vetiver, ambrette']]},
  {name: 'Abys<em>se</em>', plain: 'Abysse', accent: '#86a2e6', price: 190, short: 'Sea salt, blue iris, cedar',
   line: 'Deep water and salt air. Blue iris over cedar, clear as a night at sea.',
   notes: [['Top', 'Sea salt, cardamom'], ['Heart', 'Blue iris, lavender'], ['Base', 'Cedar, ambergris']]},
  {name: 'Gre<em>nat</em>', plain: 'Grenat', accent: '#d0596a', price: 240, short: 'Black cherry, saffron, suede',
   line: 'Black cherry and saffron set in soft leather. The darkest jewel of the house.',
   notes: [['Top', 'Black cherry, saffron'], ['Heart', 'Turkish rose, davana'], ['Base', 'Suede, patchouli, vanilla']]},
 ];

 /* Geometry measured on the renders, as fractions of each image.
    niche: [x, y, w, h] of the opening; reach: how far down its light is felt (the reflection);
    crop: [x, y, w, h] of the wall that each close-up IS: the close-up is that exact piece of the
    wall re-rendered sharp, so the move lands on it without any change of size or depth. */
 const GEO = {
  desk: {
   wall: {base: 'media/wall', widths: [1920, 2880, 3840], iw: 5504, ih: 3072,
    niche: [[.075, .099, .121, .55], [.258, .099, .12, .55], [.441, .099, .119, .55], [.623, .099, .119, .55], [.804, .099, .12, .55]],
    reach: [.95, .95, .95, .95, .95]},
   detail: {base: 'media/detail-', widths: [1920, 2880, 3840], iw: 5504, ih: 3072,
    crop: [[-0.09102, 0.23242, 0.45203, 0.45573], [0.09193, 0.23242, 0.45222, 0.45573], [0.27435, 0.23242, 0.45222, 0.45573], [0.45640, 0.23242, 0.45222, 0.45573], [0.63790, 0.23242, 0.45222, 0.45573]]},
  },
  mob: {
   wall: {base: 'media/m-wall', widths: [1080, 1620], iw: 3072, ih: 5504,
    niche: [[.240, .142, .206, .277], [.554, .142, .2, .277], [.097, .451, .2, .243], [.403, .451, .197, .243], [.706, .451, .2, .243]],
    reach: [.419, .419, .9, .9, .9]},
   detail: {base: 'media/m-detail-', widths: [1080, 1620], iw: 3072, ih: 5504,
    crop: [[0.15430, 0.10465, 0.37728, 0.37427], [0.46549, 0.10465, 0.37728, 0.37427], [0.03158, 0.41824, 0.33105, 0.32831], [0.33594, 0.41824, 0.33105, 0.32831], [0.64062, 0.41824, 0.33073, 0.32831]]},
  },
 };

 const $ = (id) => document.getElementById(id);
 const root = document.documentElement, body = document.body;
 const wallLayer = $('wall-layer'), wallPlate = $('wall-plate'), wallImg = $('wall'), glowImg = $('glow');
 const detailLayer = $('detail-layer'), detailPlate = $('detail-plate'), detailImg = $('detail');
 const zones = $('zones'), shade = $('shade'), sheet = $('sheet');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const euro = (n) => '₹' + n.toLocaleString('en-IN');

 let mode = null, G = null, lit = -1, current = -1, busy = false;
 const decoded = new Map();

 const isMobile = () => innerHeight > innerWidth * 1.05 || innerWidth <= 760;
 const pick = (img, w) => {
  const need = w * Math.min(devicePixelRatio || 1, 2);
  return img.widths.find((x) => x >= need) || img.widths[img.widths.length - 1];
 };
 const srcWall = (w) => `${G.wall.base}-${pick(G.wall, w)}.webp`;
 const srcDetail = (n, w) => `${G.detail.base}${n + 1}-${pick(G.detail, w)}.webp`;

 /* where a plate sits on screen: cover, with the few corrections each frame needs */
 function fitWall() {
  const vw = innerWidth, vh = innerHeight, {iw, ih} = G.wall;
  let s = Math.max(vw / iw, vh / ih), fade = 0;
  if (mode === 'mob' && iw * s > vw * 1.1) s = vw * 1.1 / iw;         // never lose the outer niches on a phone
  const w = iw * s, h = ih * s, x = (vw - w) / 2;
  let y;
  if (h < vh) { y = vh - h; fade = Math.min(14, (y / h) * 100 + 6); }  // short: sit on the bottom, melt the top
  else y = mode === 'desk' ? (vh - h) * .3 : (vh - h) / 2;             // wide screens trim the water, not the niches
  return {x, y, w, h, fade};
 }
 function fitDetail() {
  const vw = innerWidth, vh = innerHeight, {iw, ih} = G.detail;
  const s = Math.max(vw / iw, vh / ih) * (mode === 'mob' ? 1.04 : 1);
  const w = iw * s, h = ih * s;
  let y = (vh - h) / 2;
  if (mode === 'mob') y -= vh * .21;                                    // lift the bottle above the text
  return {x: (vw - w) / 2, y, w, h};
 }
 const place = (el, r) => Object.assign(el.style, {left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px'});

 function buildZones() {
  zones.textContent = '';
  G.wall.niche.forEach((r, i) => {
   const b = document.createElement('button');
   b.type = 'button';
   b.className = 'zone';
   b.dataset.n = i;
   b.setAttribute('aria-label', `${PERFUMES[i].plain}, N°0${i + 1}. Come closer`);
   Object.assign(b.style, {left: r[0] * 100 + '%', top: r[1] * 100 + '%', width: r[2] * 100 + '%', height: r[3] * 100 + '%'});
   b.innerHTML = `<span class="tag"><b>${PERFUMES[i].plain}</b><i>N°0${i + 1} · ${euro(PERFUMES[i].price)}</i></span>`;
   b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') light(i); });
   b.addEventListener('focus', () => light(i));
   b.addEventListener('click', () => enter(i));
   zones.appendChild(b);
  });
 }

 function setAccent(i) { root.style.setProperty('--accent', PERFUMES[i].accent); }

 /* the selected niche's own light grows: a brighter copy of the same photograph, revealed through a
    soft tall ellipse around the niche and its reflection; the rest of the wall settles a little.
    No shapes are drawn, so there is no edge of light anywhere. */
 function aim(i) {
  const r = G.wall.niche[i], reach = G.wall.reach[i];
  const cx = r[0] + r[2] / 2, top = r[1], cy = (top + reach) / 2;
  const s = wallPlate.style;
  s.setProperty('--cx', cx * 100 + '%');
  s.setProperty('--cy', cy * 100 + '%');
  s.setProperty('--rx', r[2] * 100 * .78 + '%');
  s.setProperty('--ry', (reach - top) * 100 * .62 + '%');
 }
 function light(i) {
  if (busy || current >= 0) return;
  lit = i;
  aim(i);
  setAccent(i);
  body.classList.add('lit');
  zones.querySelectorAll('.zone').forEach((z) => z.classList.toggle('on', +z.dataset.n === i));
  $('hint-text').textContent = `${PERFUMES[i].plain} · select to come closer`;
  preload(i);
 }
 function unlight() {
  if (busy || current >= 0) return;
  lit = -1;
  body.classList.remove('lit');
  zones.querySelectorAll('.zone').forEach((z) => z.classList.remove('on'));
  $('hint-text').textContent = 'Select a perfume';
 }

 function preload(i) {
  const src = srcDetail(i, fitDetail().w);
  if (!decoded.has(src)) {
   const im = new Image();
   im.src = src;
   decoded.set(src, im.decode().catch(() => {}));
  }
  return decoded.get(src);
 }

 function fillSheet(i) {
  const p = PERFUMES[i];
  $('s-num').textContent = `N°0${i + 1} · Extrait de parfum`;
  $('s-name').innerHTML = p.name;
  $('s-line').textContent = p.line;
  $('s-notes').innerHTML = p.notes.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('s-price').textContent = euro(p.price);
  $('s-pos').textContent = `0${i + 1} / 05`;
  $('s-add').dataset.add = i;
  detailImg.alt = `${p.plain}, alone in its lit niche of basalt`;
 }

 /* the camera move: the wall grows until its crop fills the close-up's box, and the close-up
    starts as exactly that crop on the wall, so both are the same picture all the way */
 function moves(i) {
  const W = fitWall(), D = fitDetail(), c = G.detail.crop[i];
  const k = D.w / (c[2] * W.w);
  const cx = W.x + c[0] * W.w, cy = W.y + c[1] * W.h;
  const wt = [D.x - W.x - k * (cx - W.x), D.y - W.y - k * (cy - W.y)];
  const dt = [cx - D.x, cy - D.y];
  return {
   wallEnd: `translate(${wt[0]}px,${wt[1]}px) scale(${k})`,
   detailStart: `translate(${dt[0]}px,${dt[1]}px) scale(${1 / k})`,
  };
 }

 const DUR = reduce ? 1 : 1500, EASE = 'cubic-bezier(.62,0,.22,1)';
 const wait = (ms) => new Promise((r) => setTimeout(r, ms));
 const cancelAll = () => [wallPlate, detailPlate, detailLayer, shade].forEach((el) => el.getAnimations().forEach((x) => x.cancel()));

 async function toTop() {
  if (scrollY < 2) return;
  scrollTo({top: 0, behavior: reduce ? 'auto' : 'smooth'});
  const t0 = performance.now();
  while (scrollY > 2 && performance.now() - t0 < 1400) await wait(30);
 }

 async function enter(i, instant = false) {
  if (busy || current === i) return;
  closeBag();
  await toTop();
  if (lit !== i) { light(i); if (!instant) await wait(380); }   // a tap shows the light before travelling
  busy = true;
  setAccent(i);
  fillSheet(i);
  const D = fitDetail();
  place(detailPlate, D);
  detailImg.src = srcDetail(i, D.w);
  await Promise.race([preload(i), wait(2500)]);
  try { await detailImg.decode(); } catch (e) {}
  current = i;
  body.classList.add('in-detail');
  detailLayer.setAttribute('aria-hidden', 'false');
  history.replaceState(null, '', `#0${i + 1}`);
  const m = moves(i);
  if (instant || reduce) {
   wallLayer.style.opacity = 0;
  } else {
   /* one continuous move: the close-up is the same picture, so it can arrive early and gently;
      the light of the niche stays on all the way, there is no dark interval */
   const opts = {duration: DUR, easing: EASE, fill: 'forwards'};
   const a = wallPlate.animate([{transform: 'none'}, {transform: m.wallEnd}], opts);
   detailPlate.animate([{transform: m.detailStart}, {transform: 'none'}], opts);
   detailLayer.animate([{opacity: 0}, {opacity: 0, offset: .1}, {opacity: 1, offset: .62}, {opacity: 1}], {duration: DUR, easing: 'ease-in-out', fill: 'forwards'});
   shade.animate([{opacity: 0}, {opacity: 0, offset: .45}, {opacity: 1}], {duration: DUR, easing: 'ease-out', fill: 'forwards'});
   await a.finished;
   wallLayer.style.opacity = 0;
  }
  detailLayer.style.opacity = 1;
  shade.style.opacity = 1;
  sheet.hidden = false;
  requestAnimationFrame(() => sheet.classList.add('show'));
  busy = false;
 }

 async function back() {
  if (busy || current < 0) return;
  busy = true;
  const i = current;
  sheet.classList.remove('show');
  await wait(reduce ? 0 : 200);
  const m = moves(i);
  wallLayer.style.opacity = 1;
  if (!reduce) {
   cancelAll();
   const opts = {duration: DUR * .9, easing: EASE, fill: 'forwards'};
   const a = wallPlate.animate([{transform: m.wallEnd}, {transform: 'none'}], opts);
   detailPlate.animate([{transform: 'none'}, {transform: m.detailStart}], opts);
   detailLayer.animate([{opacity: 1}, {opacity: 1, offset: .35}, {opacity: 0, offset: .88}, {opacity: 0}], {duration: DUR * .9, easing: 'ease-in-out', fill: 'forwards'});
   shade.animate([{opacity: 1}, {opacity: 0, offset: .45}, {opacity: 0}], {duration: DUR * .9, fill: 'forwards'});
   await a.finished;
  }
  cancelAll();
  detailLayer.style.opacity = 0;
  shade.style.opacity = 0;
  sheet.hidden = true;
  current = -1;
  body.classList.remove('in-detail');
  detailLayer.setAttribute('aria-hidden', 'true');
  history.replaceState(null, '', location.pathname);
  busy = false;
  if (mode === 'mob' || !zones.matches(':hover')) { await wait(500); unlight(); }
  else light(i);
 }

 async function step(d) {
  if (busy || current < 0) return;
  busy = true;
  const i = (current + d + 5) % 5;
  sheet.classList.remove('show');
  const next = srcDetail(i, fitDetail().w);
  const ready = preload(i);
  await detailLayer.animate([{opacity: 1}, {opacity: 0}], {duration: reduce ? 1 : 360, easing: 'ease-in', fill: 'forwards'}).finished;
  await Promise.race([ready, wait(2500)]);
  detailImg.src = next;
  try { await detailImg.decode(); } catch (e) {}
  setAccent(i);
  fillSheet(i);
  lit = current = i;
  aim(i);
  history.replaceState(null, '', `#0${i + 1}`);
  detailLayer.getAnimations().forEach((x) => x.cancel());
  detailLayer.style.opacity = 1;
  detailLayer.animate([{opacity: 0}, {opacity: 1}], {duration: reduce ? 1 : 560, easing: 'ease-out'});
  requestAnimationFrame(() => sheet.classList.add('show'));
  busy = false;
 }

 /* ---------- shop: bag, flight to the bag ---------- */
 const bag = []; // {key, qty}
 const item = (key) => ({...PERFUMES[key], thumb: `media/thumb-${+key + 1}.webp`, size: 'Extrait · 100 ml'});
 function renderBag() {
  const list = $('bag-list');
  list.innerHTML = bag.map((b) => {
   const it = item(b.key);
   return `<li><img src="${it.thumb}" alt=""><div><p class="bl-name">${it.plain}</p><p class="bl-size">${it.size}</p>
    <p class="bl-qty"><button type="button" data-q="${b.key}" data-d="-1" aria-label="One less">−</button><span>${b.qty}</span><button type="button" data-q="${b.key}" data-d="1" aria-label="One more">+</button></p></div>
    <span class="bl-price">${euro(it.price * b.qty)}</span></li>`;
  }).join('');
  const n = bag.reduce((a, b) => a + b.qty, 0);
  $('bag-count').textContent = n;
  $('bag-total').textContent = euro(bag.reduce((a, b) => a + item(b.key).price * b.qty, 0));
  $('bag-empty').hidden = n > 0;
  $('bag').classList.toggle('has', n > 0);
 }
 $('bag-list').addEventListener('click', (e) => {
  const t = e.target.closest('[data-q]');
  if (!t) return;
  const b = bag.find((x) => String(x.key) === t.dataset.q);
  b.qty += +t.dataset.d;
  if (b.qty <= 0) bag.splice(bag.indexOf(b), 1);
  renderBag();
 });

 function openBag() {
  $('bag').classList.add('open'); $('bag').setAttribute('aria-hidden', 'false');
  $('scrim').classList.add('on');
 }
 function closeBag() {
  $('bag').classList.remove('open'); $('bag').setAttribute('aria-hidden', 'true');
  $('scrim').classList.remove('on');
 }

 let toastT;
 function toast(html) {
  const t = $('toast');
  t.innerHTML = html;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2600);
 }

 /* the bottle itself flies to the bag along an arc, the count catches it */
 function fly(fromEl, src) {
  const target = $('bag-btn').getBoundingClientRect();
  const a = fromEl.getBoundingClientRect();
  const im = document.createElement('img');
  im.src = src;
  im.className = 'flyer';
  const w = 64, h = 88;
  const x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2;
  const x1 = target.left + target.width / 2 - w / 2, y1 = target.top + target.height / 2 - h / 2;
  Object.assign(im.style, {left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px'});
  body.appendChild(im);
  const dx = x1 - x0, dy = y1 - y0, lift = Math.min(160, Math.abs(dy) * .5 + 60);
  const frames = [];
  for (let k = 0; k <= 12; k++) {
   const t = k / 12, e = t * t * (3 - 2 * t);
   frames.push({transform: `translate(${dx * e}px,${dy * e - Math.sin(Math.PI * t) * lift}px) scale(${1 - .78 * e})`, opacity: t > .9 ? 1 - (t - .9) * 10 : 1});
  }
  return im.animate(frames, {duration: reduce ? 1 : 900, easing: 'cubic-bezier(.45,0,.25,1)'}).finished.then(() => im.remove());
 }

 async function add(key, btn) {
  const it = item(key);
  const found = bag.find((b) => String(b.key) === String(key));
  if (found) found.qty += 1; else bag.push({key, qty: 1});
  btn.classList.add('added');
  const label = btn.innerHTML;
  btn.innerHTML = 'Added <span aria-hidden="true">✓</span>';
  setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = label; }, 1800);
  await fly(btn, it.thumb);
  renderBag();
  const cnt = $('bag-btn');
  cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump');
  toast(`<img src="${it.thumb}" alt=""><span><b>${it.plain}</b> added to your bag</span><button type="button" id="toast-view">View bag</button>`);
  $('toast-view').addEventListener('click', openBag);
 }
 document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (b) add(+b.dataset.add, b);
 });

 /* ---------- layout ---------- */
 function layout() {
  const m = isMobile() ? 'mob' : 'desk';
  const changed = m !== mode;
  mode = m;
  G = GEO[mode];
  const W = fitWall();
  place(wallPlate, W);
  wallPlate.style.setProperty('--fade', W.fade + '%');
  const src = srcWall(W.w);
  const have = +((wallImg.src.match(/-(\d+)\.webp$/) || [0, 0])[1]);
  if (changed || pick(G.wall, W.w) > have) { wallImg.src = src; glowImg.src = src; }
  if (changed) buildZones();
  if (current >= 0) {
   const D = fitDetail();
   place(detailPlate, D);
   const ds = srcDetail(current, D.w);
   if (!detailImg.src.endsWith(ds)) detailImg.src = ds;
  }
  if (lit >= 0) aim(lit);
 }

 /* events */
 wallPlate.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') unlight(); });
 $('s-back').addEventListener('click', back);
 $('s-prev').addEventListener('click', () => step(-1));
 $('s-next').addEventListener('click', () => step(1));
 $('bag-btn').addEventListener('click', openBag);
 $('bag-close').addEventListener('click', closeBag);
 $('scrim').addEventListener('click', closeBag);
 $('bag-checkout').addEventListener('click', () => { $('bag-note').textContent = 'This is a concept store: checkout is switched off.'; });
 $('news').addEventListener('submit', (e) => { e.preventDefault(); $('news-ok').textContent = 'Thank you. The next letter is yours.'; e.target.reset(); });
 document.querySelectorAll('.capsule a, .foot a').forEach((a) => a.addEventListener('click', (e) => {
  if (current >= 0) { e.preventDefault(); const h = a.getAttribute('href'); back().then(() => document.querySelector(h)?.scrollIntoView({behavior: 'smooth'})); }
 }));
 addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if ($('bag').classList.contains('open')) closeBag(); else back(); }
  if (current >= 0 && e.key === 'ArrowRight') step(1);
  if (current >= 0 && e.key === 'ArrowLeft') step(-1);
 });
 /* the footer slides up over the wall: the title and the hint step aside so they never sit on a bottle */
 let footH = 1;
 const measureFoot = () => { footH = Math.max(1, ($('foot').offsetHeight || 300) * .55); };
 const fade = () => {
  const k = Math.max(0, 1 - scrollY / footH);
  hero.style.setProperty('--hero-k', k.toFixed(3));   // on the hero only: setting it on <html> restyled the whole page per scroll
  masthead.classList.toggle('solid', scrollY > innerHeight * .6);
  fadeQueued = false;
 };
 const hero = document.querySelector('.hero'), masthead = $('masthead');
 let fadeQueued = false;
 measureFoot();
 addEventListener('scroll', () => { if (!fadeQueued) { fadeQueued = true; requestAnimationFrame(fade); } }, {passive: true});
 fade();
 let rt;
 addEventListener('resize', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { layout(); measureFoot(); }); });

 layout();
 renderBag();
 const deep = /^#0([1-5])$/.exec(location.hash);
 if (deep) wallImg.decode().catch(() => {}).then(() => enter(+deep[1] - 1, true));
 /* once the wall is in, warm the five close-ups quietly */
 wallImg.decode().catch(() => {}).then(() => {
  body.classList.add('ready');
  const go = () => [0, 1, 2, 3, 4].forEach((i) => preload(i));
  'requestIdleCallback' in window ? requestIdleCallback(go, {timeout: 2500}) : setTimeout(go, 1200);
 });
})();
