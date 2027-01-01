/* Silence du port, companion site. Later envelopes, hints and the ending are encrypted;
   the codes players find are the keys. Nothing here says what those codes are. */
(() => {
'use strict';
const ROOT = document.documentElement.dataset.root || './', PAGE = document.body.dataset.page;
const L1 = JSON.parse(document.getElementById('l1').textContent), KEY = 'sdp.v2', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const PRE = window.SDP_PREVIEW || null;
/* ---------- saved progress, one browser ---------- */
let mem = {}; const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return mem } };
const save = p => { mem = { ...load(), ...p }; try { localStorage.setItem(KEY, JSON.stringify(mem)) } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ltr = s => `<bdi class="num" dir="ltr">${s}</bdi>`;
const refs = s => esc(s).replace(/\b([EA]-?\d+(?:\.\d+)?|P-\d+|\d{1,2}:\d{2})\b/g, '<bdi dir="ltr">$1</bdi>');
/* ---------- locked content ---------- */
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const raw = async n => PRE ? un64(PRE[n]) : new Uint8Array(await (await fetch(ROOT + 'data/' + n + '.bin')).arrayBuffer().catch(() => { throw Error('net') }));
const derive = async code => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(L1.salt), iterations: L1.iter }, k, 256)) };
const open = async (n, key) => { const d = await raw(n), k = await crypto.subtle.importKey('raw', un64(key), 'AES-GCM', false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12)) };
const box = {}; const level = () => box[3] ? 3 : box[2] ? 2 : 1;
const unlock = async (n, key) => { box[n] = JSON.parse(new TextDecoder().decode(await open('e' + n, key))) };
const restore = async () => { const s = load(); if (s.k2) try { await unlock(2, s.k2); if (s.k3) await unlock(3, s.k3) } catch {} };
/* what a typed code does: 'open' | 'again' | 'final' | 'no' */
const tryCode = async code => { const s = load(), L = level();
  if (L > 1 && code === s.c2 || L > 2 && code === s.c3) return 'again';
  if (L === 3) return code === box[3].end ? 'final' : 'no';
  const key = await derive(L === 1 ? code : s.c2 + '|' + code);
  try { await unlock(L + 1, key) } catch (e) { if (e.message === 'net' || e.name === 'TypeError') throw e; return 'no' }
  save(L === 1 ? { c2: code, k2: key } : { c3: code, k3: key }); return 'open' };
/* ---------- shared pieces ---------- */
const NAMES = ['', 'الأوّل', 'الثاني', 'الثالث'], all = () => ({ ...L1.exhibits, ...(box[2]?.exhibits), ...(box[3]?.exhibits) });
const PATH = { a1: 'a1/', a2: 'a2/', a3: 'a3/', a5: 'a5/', get a4() { return (box[3]?.slug || 'a4') + '/' } };
const href = p => PRE ? '#' + (p.replace(/\/$/, '') || 'home') : ROOT + p;
const tent = n => `<svg class="tent" viewBox="0 0 58 54" aria-hidden="true"><path d="M4 50L14 6h24l8 44z" fill="#f0c419"/><path d="M46 50l9-5-8-36-9-3z" fill="#a98708"/><text x="26" y="40" font-family="PlexL" font-weight="700" font-size="24" text-anchor="middle" fill="#16150f">${n}</text></svg>`;
const clip = `<svg class="clip" viewBox="0 0 22 58" aria-hidden="true"><path d="M5 16v28a6 6 0 0 0 12 0V12a4.500 4.500 0 0 0-9 0v28" fill="none" stroke="#9aa3a0" stroke-width="2.600"/></svg>`;
const back = `<p class="back"><a href="${href('')}">العودة إلى الملفّ</a></p>`;
const foot = () => `<footer class="foot"><a href="${href('bureau/')}">مكتب الفرقة: إرشادات وتصويبات</a><a href="${href('board/')}">لوحة التحقيق</a><p>لعبة تحقيق. كلّ الأشخاص والشركات والوثائق من الخيال. الأصوات مولّدة بالحاسوب.</p></footer>`;
const telegram = c => `<div class="sheet gram"><h2>رسالة من ${esc(c.from)}</h2>${c.t.map(x => `<p>${refs(x)}</p>`).join('')}</div>`;
/* ---------- home ---------- */
const home = () => { const L = level(), s = load(), ex = all(), next = L + 1;
  const sheet = L < 3 ? `<span class="stamp r top">سرّي</span><h2>الظرف ${NAMES[next]} مقفل</h2><p>لا تفتحوه قبل أن يؤكّد الموقع رمزكم.</p><a class="go" href="#lock">أدخلوا الرمز</a>`
    : `<span class="stamp top">مفتوح</span><h2>التقرير النهائي</h2><p>املؤوا الاستمارة <bdi dir="ltr">E-29</bdi> على الورق، ثمّ أدخلوا الرمز المكتوب أسفلها.</p><a class="go" href="#lock">${s.done ? 'عودوا إلى تقريركم' : 'سلّموا التقرير'}</a>`;
  let n = 0; const rows = ['a1', 'a2', 'a3', 'a5', 'a4'].filter(k => ex[k]).map(k => { const e = ex[k]; n++;
    return `<a class="tagrow" href="${href(PATH[k])}"><b class="hole"></b><span><strong>${esc(e.title)}</strong><small>${esc(e.sub)}<br>الدليل ${ltr(e.id)} من الظرف ${e.env}</small></span>${tent(n)}</a>` }).join('');
  const shut = [2, 3].filter(k => L < k).map(k => `<div class="sealed"><p>مختوم حتّى يُفتح الظرف ${NAMES[k]}</p></div>`).join('');
  return `<section id="front"><div class="scene" id="scene">${document.getElementById('art').innerHTML}<div class="dark" id="dark"></div><div class="title"><h1>صمت الميناء</h1><p>تونس، ليلة 15 نوفمبر 2024. ميناء هادئ، وملفّ لم يُغلق بعد.</p>${PRE ? '' : `<button class="trail" id="trail"><span><img src="${ROOT}assets/img/teaser.webp" alt="" width="54" height="96"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 4l18 11L8 26z"/></svg></span><b>شاهدوا الإعلان<small>30 ثانية</small></b></button>`}</div></div>
  ${PRE ? '' : `<dialog id="tz" class="tz" aria-label="إعلان اللعبة"><button id="tzx">أغلقوا الإعلان</button><video id="tv" controls playsinline preload="none" poster="${ROOT}assets/img/teaser.webp" src="${ROOT}assets/teaser.mp4" width="720" height="1280"></video><p>تحذير: في الإعلان ومضات ضوئية قويّة.<bdi dir="ltr" lang="fr">Attention : flashs lumineux.</bdi></p></dialog>`}
  <div class="file"><div class="tab">ملفّ التحقيق</div><div class="sheet pinned">${clip}${sheet}</div>${L > 1 ? telegram(box[L].call) : ''}<h2 class="h">الأدلّة الصوتية</h2>${rows}${shut}
  ${L > 1 && !PRE ? `<h2 class="h">الفريق</h2><div class="sheet"><p>افتحوا نفس الظروف على هاتف آخر دون إعادة الرموز.</p><button class="go" id="share">أظهروا رمز الفريق</button><div id="qr"></div></div>` : ''}</div>
  ${foot()}<div class="foot tight"><button id="reset">ابدؤوا من جديد مع فريق آخر</button><div id="sure" hidden><p>ستُمحى الرموز والملاحظات من هذا الهاتف.</p><button id="yes">امحوا كلّ شيء</button><button id="no">تراجعوا</button></div></div></section>
  <section id="lock" hidden></section>` };
const lockView = () => { const L = level(), fin = L === 3;
  return `<div class="desk"><p class="back"><a href="#front">العودة إلى الملفّ</a></p><form class="env" id="env" novalidate><svg viewBox="0 0 360 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H360L196 104q-16 10-32 0Z" fill="#8a6133"/><path d="M0 0H360L196 98q-16 10-32 0Z" fill="#c69c67"/></svg>
  <div class="whole" aria-hidden="true">مختوم</div><div class="seal" aria-hidden="true"><div>مختــ</div><div>ــوم</div></div><span class="stamp ok">فُتح</span><span class="stamp r no">رُفض</span>
  <h2>${fin ? 'التقرير النهائي' : 'الظرف ' + NAMES[L + 1]}</h2><p>${fin ? 'أدخلوا الرمز المكتوب أسفل الاستمارة <bdi dir="ltr">E-29</bdi>.' : `أربعة أرقام تفتحه. استخرجوها من وثائق الظرف ${NAMES[L]}.`}</p>
  <div class="cells" id="cells"><i></i><i></i><i></i><i></i><input id="code" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="الرمز، أربعة أرقام"></div>
  <button class="go" id="try">جرّبوا الرمز</button><div class="say" id="say" role="status"></div></form></div>` };
const digits = v => v.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/\D/g, '').slice(0, 4);
const bindLock = () => { const box_ = $('#lock'); box_.innerHTML = lockView(); const c = $('#code'), cs = $$('#cells i'), env = $('#env'), say = $('#say'), b = $('#try'); let busy = false;
  const draw = () => { cs.forEach((e, i) => { e.textContent = c.value[i] || ''; e.classList.toggle('at', document.activeElement === c && i === Math.min(c.value.length, 3)) }) };
  c.oninput = () => { c.value = digits(c.value); env.classList.remove('bad', 'open'); say.textContent = ''; draw() }; c.onfocus = c.onblur = draw;
  const clear = () => { env.classList.remove('bad', 'open'); void env.offsetWidth };
  env.onsubmit = async ev => { ev.preventDefault(); if (busy) return; clear(); const v = c.value, L = level();
    if (v.length < 4) { say.textContent = 'أدخلوا أربعة أرقام.'; c.focus(); return }
    busy = true; b.disabled = true; say.textContent = 'نتحقّق من الرمز…'; let r; await new Promise(f => setTimeout(f, 30));
    try { r = await tryCode(v) } catch { r = 'err' } busy = false; b.disabled = false; c.blur();
    if (r === 'open') { env.classList.add('open'); say.innerHTML = `رمز صحيح. افتحوا الظرف ${NAMES[L + 1]}.<a class="go" href="#front">العودة إلى الملفّ</a>`; $('#front').outerHTML = home().split('<section id="lock"')[0]; $('#front').hidden = true; bindFront() }
    else if (r === 'final') { env.classList.add('open'); say.innerHTML = `رمز صحيح.<a class="go" href="${href('final/')}">افتحوا التقرير النهائي</a>`; save({ gate: 1 }) }
    else if (r === 'again') { env.classList.add('open'); say.textContent = 'هذا الرمز صحيح، وقد فتحتم به ظرفه من قبل.' }
    else if (r === 'err') say.textContent = window.isSecureContext && crypto.subtle ? 'تعذّر الاتّصال بالموقع. تثبّتوا من الإنترنت ثمّ أعيدوا المحاولة.' : 'هذا المتصفّح لا يستطيع فتح الظروف. جرّبوا متصفّحا آخر أو هاتفا آخر.';
    else { env.classList.add('bad'); say.textContent = L < 3 ? `هذا الرمز لا يفتح الظرف ${NAMES[L + 1]}. إن كان رمز ظرف لاحق، فافتحوا هذا أوّلا.` : 'هذا ليس الرمز المكتوب أسفل الاستمارة.' }
    if (r !== 'open' && r !== 'final') { c.value = ''; draw() } } };
const bindFront = () => { const sc = $('#scene'), dk = $('#dark'); let touched = false;
  const at = (x, y) => { dk.style.setProperty('--x', x + 'px'); dk.style.setProperty('--y', y + 'px') }, mv = e => { const r = sc.getBoundingClientRect(); at(e.clientX - r.left, e.clientY - r.top); touched = true };
  sc.addEventListener('pointerdown', mv); sc.addEventListener('pointermove', mv);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 2600)), e = 1 - (1 - k) ** 3; if (touched) return; at(sc.clientWidth * (.12 + .5 * e), sc.clientHeight * (.55 + .17 * e)); if (k < 1) requestAnimationFrame(f) })(t0) }
  const tz = $('#tz'), tv = $('#tv'); // the trailer: nothing loads before play, and closing it always stops the sound
  if (tz) { $('#trail').onclick = () => tz.showModal(); $('#tzx').onclick = () => tz.close(); tz.onclose = () => tv.pause() }
  const sh = $('#share'); if (sh) sh.onclick = () => { const s = load(), u = location.href.split('#')[0] + '#join=' + btoa(s.c2 + (s.c3 ? '.' + s.c3 : '')).replace(/=+$/, ''); const q = qrcode(0, 'M'); q.addData(u); q.make();
    $('#qr').innerHTML = `<div class="qr">${q.createSvgTag({ cellSize: 6, margin: 12, scalable: true })}</div><p>امسحوه بكاميرا الهاتف الآخر.</p>`; sh.hidden = true };
  $('#reset').onclick = () => { $('#sure').hidden = false; $('#reset').hidden = true };
  $('#no').onclick = () => { $('#sure').hidden = true; $('#reset').hidden = false };
  $('#yes').onclick = () => { mem = {}; try { localStorage.removeItem(KEY); localStorage.removeItem('sdp.state') } catch {} delete box[2]; delete box[3]; location.hash = ''; draw() } };
/* ---------- evidence ---------- */
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const tape = `<svg class="rec" viewBox="0 0 340 190" aria-hidden="true"><path d="M18 14h304a10 10 0 0 1 10 10v150a10 10 0 0 1-10 10H18a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z" fill="#1b1d1c"/><path d="M18 14h304a10 10 0 0 1 10 10v4H8v-4a10 10 0 0 1 10-10z" fill="#3b403e"/><path d="M28 30h284v96H28z" fill="#d8cfb4"/><path d="M28 30h284v22H28z" fill="#3d3391"/><path d="M40 66h260M40 80h260" stroke="#a79e84"/><path d="M82 84h176a14 14 0 0 1 14 14v8a14 14 0 0 1-14 14H82a14 14 0 0 1-14-14v-8a14 14 0 0 1 14-14z" fill="#121413"/><g class="reel" style="transform-origin:106px 102px"><circle cx="106" cy="102" r="15" fill="#e9e3cf"/><path d="M106 87v8M106 109v8M91 102h8M113 102h8" stroke="#121413" stroke-width="5"/></g><g class="reel" style="transform-origin:234px 102px"><circle cx="234" cy="102" r="15" fill="#e9e3cf"/><path d="M234 87v8M234 109v8M219 102h8M241 102h8" stroke="#121413" stroke-width="5"/></g><path d="M136 92h68v20h-68z" fill="#5a3b24"/><path d="M84 184l12-40h148l12 40z" fill="#2b2f2d"/><circle cx="122" cy="166" r="6" fill="#0b0c0c"/><circle cx="218" cy="166" r="6" fill="#0b0c0c"/><circle cx="20" cy="26" r="4" fill="#6c726f"/><circle cx="320" cy="26" r="4" fill="#6c726f"/><circle cx="20" cy="172" r="4" fill="#6c726f"/><circle cx="320" cy="172" r="4" fill="#6c726f"/></svg>`;
const evidence = k => { const e = all()[k]; if (!e) { const n = k === 'a4' ? 3 : 2;
    return `<div class="desk">${back}<div class="bag shut"><div class="strip">دليل مختوم</div><div class="label"><h2>هذا الدليل مختوم</h2><p>يُفتح مع الظرف ${NAMES[n]}. أدخلوا رمز الظرف في صفحة الملفّ، ثمّ امسحوا هذا الرمز من جديد.</p><a class="go" href="${href('')}${PRE ? '' : '#lock'}">أدخلوا الرمز</a></div></div></div>` }
  return `<div class="desk">${back}<div class="bag"><div class="strip">دليل، لا يُفتح دون إذن</div><div class="label"><h2>${esc(e.title)}</h2><dl><dt>الرقم</dt><dd>${ltr(e.id)}</dd><dt>الوصف</dt><dd>${esc(e.sub)}</dd><dt>الظرف</dt><dd>${e.env}</dd><dt>التاريخ</dt><dd>${ltr(e.when)}</dd><dt>الساعة</dt><dd>${ltr(e.hour)}</dd></dl></div>
  ${tape}<div class="play"><button id="play" aria-label="تشغيل" disabled><svg viewBox="0 0 30 30"><path id="ic" d="M8 4l18 11L8 26z"/></svg></button><div class="wave" id="wave" role="slider" tabindex="0" aria-label="موضع التسجيل" aria-valuemin="0" aria-valuemax="${Math.round(e.dur)}" aria-valuenow="0">${e.peaks.map(p => `<i style="height:${p}%"></i>`).join('')}</div></div>
  <p class="time"><bdi dir="ltr" id="tm">0:00 / ${clock(e.dur)}</bdi><button id="re">أعيدوا 10 ثوان</button></p><button id="vox" class="vox" role="switch" aria-checked="false"><i></i><span>الصوت<small>صوت بالحاسوب يقرأ الكلام</small></span></button><audio id="au" preload="metadata" playsinline></audio><audio id="aq" preload="metadata" playsinline></audio><p class="say" id="aerr" role="status"></p></div>
  <p class="twice" id="twice"></p>
  <section class="sheet typed" aria-labelledby="th"><h2 id="th">محضر التفريغ</h2><div id="type" aria-hidden="true"></div><div class="sr" id="full">${e.lines.map(([w, t]) => `<p>${w ? esc(w) + ': ' : ''}${esc(t)}</p>`).join('')}</div><button class="go" id="allt">أظهروا النصّ كاملا</button></section>
  ${e.cams.length ? `<h2 class="h">كاميرات المراقبة</h2>${e.cams.map(c => `<figure><button class="cam" data-src="${c.src}" aria-label="تكبير الصورة"><img data-src="${c.src}" alt="${esc(c.cap)}" width="1280" height="720"></button><figcaption dir="ltr">${esc(c.cap)}</figcaption></figure>`).join('')}<p class="twice">المسوا الصورة لتكبيرها، ثمّ قرّبوا بإصبعين.</p>` : ''}
  <div class="sheet note"><h2>ماذا لاحظتم؟</h2><textarea id="notes" aria-label="ملاحظات الفريق">${esc(load().notes?.[k] || '')}</textarea></div>
  <details class="script"><summary>لا نستطيع سماع الخلفية</summary><div class="lines"><p>${esc(e.bg)}</p></div></details></div><dialog id="big"><button id="shut">أغلقوا الصورة</button><div><img alt=""></div></dialog>${foot()}` };
const urls = {}; const media = async (n, type, lvl) => { if (urls[n]) return urls[n]; if (lvl === 1) return urls[n] = PRE ? URL.createObjectURL(new Blob([un64(PRE[n])], { type })) : ROOT + (type[0] === 'a' ? 'audio/' + n + '.mp3' : 'assets/img/' + n + '.webp');
  const s = load(); return urls[n] = URL.createObjectURL(new Blob([await open(n, lvl === 3 ? s.k3 : s.k2)], { type })) };
const bindEvidence = async k => { const e = all()[k]; if (!e) return; const lvl = L1.exhibits[k] ? 1 : box[2].exhibits[k] ? 2 : 3, A = [$('#aq'), $('#au')], b = $('#play'), bars = $$('#wave i'), w = $('#wave');
  /* the transcript types itself in time with the voice; what was typed once stays */
  const pad = $('#type'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, rows = e.lines.map(([w, t], i) => { const p = document.createElement('p'); p.className = w ? '' : 'dim'; p.hidden = true; p.innerHTML = (w && e.lines[i - 1]?.[0] !== w ? `<b>${esc(w)}</b>` : '') + '<span></span>'; pad.append(p); return { p, o: p.lastElementChild, t: [...t], n: -1 } });
  /* two full recordings of the same scene: sounds only, and sounds with the voices. Only one plays; switching carries the moment over, so they cannot drift */
  let v = load().voice ? 1 : 0, au = A[v]; let far = load().typed?.[k] || 0;
  const typeTo = t => { far = Math.max(far, t); let last; rows.forEach((w, i) => { const [a, b] = e.at[i], n = Math.round(w.t.length * Math.max(0, Math.min(1, (far - a) / Math.max(.2, b - a)))), on = far > a; if (on) last = w; w.p.classList.toggle('now', !au.paused && t >= a && t < b + .2);
      if (n !== w.n || w.p.hidden === on) { w.n = n; w.p.hidden = !on; if (n >= w.t.length) w.o.innerHTML = refs(w.t.join('')); else w.o.textContent = w.t.slice(0, n).join('') } });
    rows.forEach(w => w.p.classList.toggle('pen', w === last && w.n < w.t.length)); if (rows.at(-1).n >= rows.at(-1).t.length) $('#allt').hidden = true };
  const keepTyped = () => save({ typed: { ...load().typed, [k]: far } }); $('#allt').onclick = () => { typeTo(1e6); keepTyped() };
  if (still) typeTo(1e6); else typeTo(far); let raf; const roll = () => { cancelAnimationFrame(raf); if (!au.isConnected) { au.pause(); return } show(); if (!still) typeTo(au.currentTime); if (!au.paused && !au.ended) raf = requestAnimationFrame(roll) };
  const camLvl = n => n === 'cam_marina' ? 1 : n === 'cam04_zoom' ? 3 : 2;
  const fail = () => { $('#aerr').textContent = 'تعذّر تحميل التسجيل. أعيدوا فتح الصفحة، أو اقرؤوا النصّ المكتوب.' };
  const oops = x => { if (x?.name !== 'AbortError') fail() }; // a quick second press stops the first play: not a failure
  const show = () => { const t = au.currentTime, d = au.duration || e.dur, n = Math.round(t / d * bars.length); bars.forEach((x, i) => x.classList.toggle('p', i < n)); $('#tm').textContent = clock(t) + ' / ' + clock(d); w.setAttribute('aria-valuenow', Math.round(t)); w.setAttribute('aria-valuetext', clock(t)) };
  const state = () => { const p = !au.paused && !au.ended; $('#ic').setAttribute('d', p ? 'M7 5h6v20H7zM17 5h6v20h-6z' : 'M8 4l18 11L8 26z'); b.setAttribute('aria-label', p ? 'إيقاف' : 'تشغيل'); $('.rec').classList.toggle('on', p) };
  const seek = t => { au.currentTime = Math.max(0, Math.min(t, (au.duration || e.dur) - .05)); show() };
  const paint = () => { $('#vox').setAttribute('aria-checked', String(!!v)); $('#twice').textContent = v ? 'استمعوا مرّتين: مرّة للكلام، ومرّة لما وراءه.' : 'اقرؤوا الكلام وهو يُكتب، واستمعوا إلى ما وراءه.'; const p = v ? e.peaks : e.quiet; bars.forEach((x, i) => x.style.height = p[i] + '%') }; paint();
  $('#vox').onclick = () => { const from = au, on = !from.paused && !from.ended, t = from.ended ? 0 : from.currentTime; v = 1 - v; au = A[v]; save({ voice: v }); paint(); au.currentTime = t; if (on) { from.pause(); au.play().catch(oops) } state(); show() };
  for (const a of A) { a.ontimeupdate = () => { if (a === au) roll() }; a.onplay = () => { if (a !== au) return; $('#aerr').textContent = ''; A[1 - v].preload = 'auto'; state(); roll(); if (!still && pad.getBoundingClientRect().top > innerHeight * .72) $('.play').scrollIntoView?.({ behavior: 'smooth', block: 'start' }) };
  a.onpause = a.onended = () => { if (a !== au) return; state(); keepTyped(); if (!still) typeTo(au.currentTime) }; a.onerror = () => { if (a === au) fail() } } b.onclick = () => au.paused ? au.play().catch(oops) : au.pause(); $('#re').onclick = () => seek(au.currentTime - 10);
  w.onpointerdown = ev => { const go = x => { const r = w.getBoundingClientRect(); seek((x - r.left) / r.width * (au.duration || e.dur)) }; go(ev.clientX); w.setPointerCapture?.(ev.pointerId); w.onpointermove = m => go(m.clientX) }; w.onpointerup = w.onpointercancel = () => { w.onpointermove = null };
  w.onkeydown = ev => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[ev.key]; if (d) { ev.preventDefault(); seek(au.currentTime + d) } };
  $('#notes').oninput = ev => save({ notes: { ...load().notes, [k]: ev.target.value } });
  const big = $('#big'); $('#shut').onclick = () => big.close();
  $$('.cam').forEach(c => c.onclick = () => { $('#big img').src = c.firstElementChild.src; big.showModal() });
  $$('.cam img').forEach(async i => { try { i.src = await media(i.dataset.src, 'image/webp', camLvl(i.dataset.src)) } catch {} });
  const o = 1 - v; try { A[v].src = await media(e.audio + (v ? '' : 's'), 'audio/mpeg', lvl); b.disabled = false } catch { fail() } try { A[o].src = await media(e.audio + (o ? '' : 's'), 'audio/mpeg', lvl) } catch {} };
/* ---------- bureau: hints and corrections ---------- */
const bureau = () => { const L = level(), seen = load().hints || {}, sets = [[1, L1], [2, box[2]], [3, box[3]]].filter(x => x[1]);
  return `<div class="desk">${back}<h1 class="big">مكتب الفرقة</h1><p class="lead">اسألوا عن لغز واحد، وخذوا إرشادا واحدا، ثمّ عودوا إلى الطاولة عشر دقائق.</p>
  ${sets.slice().reverse().map(([n, x]) => `<h2 class="h">الظرف ${NAMES[n]}</h2>${x.hints.map((g, i) => { const id = n + '.' + i, s = seen[id] || 0; return `<details class="ask" ${s ? 'open' : ''}><summary>${esc(g.q)}</summary><div class="sheet"><ol id="h${n}_${i}">${g.h.slice(0, s).map(t => `<li>${refs(t)}</li>`).join('')}</ol><button class="go" data-h="${id}" ${s >= g.h.length ? 'hidden' : ''}>${label(s, g.h.length)}</button></div></details>` }).join('')}`).join('')}
  <h2 class="h" id="notes">تصويبات الفرقة</h2><p class="lead">أخطاء كتابة في الوثائق المطبوعة. ليست أدلّة، ولا تغيّر شيئا في التحقيق.</p>
  ${sets.map(([n, x]) => `<details class="ask"><summary>تصويبات الظرف ${NAMES[n]}</summary><div class="sheet fix">${x.fixes.map(f => `<p><b>${refs(f.ref)}</b>${f.t.includes('<bdi') ? f.t : refs(f.t)}</p>`).join('')}</div></details>`).join('')}
  ${L < 3 ? `<div class="sealed"><p>البقيّة تُفتح مع الظرف ${NAMES[L + 1]}</p></div>` : ''}</div>${foot()}` };
const label = (s, n) => !s ? 'أعطونا إرشادا' : s === n - 1 ? 'أعطونا الإرشاد الأخير' : 'إرشاد آخر';
const bindBureau = () => $$('[data-h]').forEach(b => b.onclick = () => { const [n, i] = b.dataset.h.split('.'), g = (n === '1' ? L1 : box[n]).hints[i], s = (load().hints?.[b.dataset.h] || 0) + 1; save({ hints: { ...load().hints, [b.dataset.h]: s } });
  const li = document.createElement('li'); li.innerHTML = refs(g.h[s - 1]); li.className = 'new'; $(`#h${n}_${i}`).append(li); b.textContent = label(s, g.h.length); b.hidden = s >= g.h.length });
/* ---------- board ---------- */
const COLS = ['الضحيّة', 'المشتبه بهم', 'الخطّ الزمني', 'الأماكن', 'الدوافع', 'الأدلّة', 'التناقضات', 'أسئلة مفتوحة'];
const board = () => { const v = load().board || []; return `<div class="desk wide">${back}<h1 class="big">لوحة التحقيق</h1><p class="lead noprint">اكتبوا هنا، أو اطبعوا اللوحة فارغة على ورقة A4 أو A3.</p><div class="grid">${COLS.map((c, i) => `<label class="sheet"><b>${c}</b><textarea data-i="${i}">${esc(v[i] || '')}</textarea></label>`).join('')}</div><div class="noprint two"><button class="go" id="pr">اطبعوا ما كتبتم</button><button class="go" id="pe">اطبعوا لوحة فارغة</button></div></div>${foot()}` };
const bindBoard = () => { $$('[data-i]').forEach(t => t.oninput = () => { const v = load().board || []; v[t.dataset.i] = t.value; save({ board: [...v].map(x => x || '') }) });
  $('#pr').onclick = () => print(); $('#pe').onclick = () => { document.body.classList.add('blank'); print(); document.body.classList.remove('blank') } };
/* ---------- ending ---------- */
const score = (F, a) => { const K = F.key, P = F.points; let n = 0; const ok = {}; for (const k of ['who', 'where', 'why', 'how', 'stop']) { ok[k] = a[k] === K[k]; if (ok[k]) n += P[k] }
  const S5 = Object.keys(F.form.find(q => q.k === 'lied').o), good = S5.filter(s => K.lied.includes(s) === a.lied.includes(s)).length; n += Math.max(0, good - 1) * P.lied; ok.lied = good === S5.length;
  const ev = a.ev.filter(e => K.strong.includes(e)).length; n += ev * P.ev; ok.ev = ev === 3; ok.evn = ev; return { n: Math.min(100, n), ok } };
const verdict = (F, a, r) => a.who === F.key.who ? (r.ok.evn >= 2 && (r.ok.where || r.ok.why) ? 'win' : 'weak') : a.who;
const ending = () => { if (level() < 3) return `<div class="desk">${back}<div class="bag shut"><div class="strip">تقرير مختوم</div><div class="label"><h2>التقرير النهائي</h2><p>يُفتح بعد الظروف الثلاثة.</p><a class="go" href="${href('')}">العودة إلى الملفّ</a></div></div></div>`;
  const F = box[3].final, s = load(); if (!s.gate) return `<div class="desk">${back}<div class="sheet"><h2>قبل أن تسلّموا التقرير</h2><p>أدخلوا الرمز المكتوب أسفل الاستمارة <bdi dir="ltr">E-29</bdi> في صفحة الملفّ.</p><a class="go" href="${href('')}${PRE ? '' : '#lock'}">أدخلوا الرمز</a></div></div>`;
  if (s.truth) return truth(F, s.ans); if (s.ans) return scene(F, s.ans);
  const d = s.draft || {}; return `<div class="desk">${back}<form id="rep"><h1 class="big">التقرير النهائي</h1><p class="lead">اتّفقوا أوّلا، ثمّ أجيبوا كفريق واحد.</p>
  ${F.form.map(q => `<fieldset class="sheet"><legend>${esc(q.q)}</legend>${q.note ? `<p class="dimk">${q.note}</p>` : ''}${Object.entries(q.o).map(([v, t]) => `<label class="opt"><input type="${q.multi ? 'checkbox' : 'radio'}" name="${q.k}" value="${v}" ${(q.multi ? (d[q.k] || []).includes(v) : d[q.k] === v) ? 'checked' : ''}><span>${refs(t)}</span></label>`).join('')}</fieldset>`).join('')}
  <div class="say" id="say" role="status"></div><button class="go sign">وقّعوا التقرير وسلّموه</button></form></div>` };
const scene = (F, a) => { const r = score(F, a), v = verdict(F, a, r), c = F.scenes[v], win = v === 'win';
  return `<div class="desk night">${back}<div class="scn"><h1 class="big">${esc(c.h)}</h1>${c.t.map((t, i) => `<p style="--i:${i}">${refs(t)}</p>`).join('')}</div>
  ${win ? '' : `<button class="go alt" id="retry">أعيدوا فتح الملفّ</button>`}<button class="go" id="tell">${win ? 'اقرؤوا ما حدث تلك الليلة' : 'اقرؤوا الحقيقة وأنهوا اللعبة'}</button></div>` };
const truth = (F, a) => { const r = score(F, a), rk = F.ranks.find(x => r.n >= x[0])[1], name = (q, v) => [].concat(v).map(x => q.o[x]).join('، ');
  return `<div class="desk">${back}<div class="sheet rank"><span class="stamp ${r.n < 45 ? 'r' : ''} top">${r.ok.who ? 'أُغلق' : 'لم يُحلّ'}</span><h1>${rk}</h1><p class="pts">${ltr(r.n + ' / 100')}</p></div>
  <h2 class="h">ما حدث تلك الليلة</h2><ol class="line">${F.truth.map(([t, x]) => `<li><b>${refs(t)}</b><p>${refs(x)}</p></li>`).join('')}</ol>
  <h2 class="h">ما بقي معلّقا</h2>${F.loose.map(([q, x]) => `<details class="ask"><summary>${refs(q)}</summary><div class="sheet"><p>${refs(x)}</p></div></details>`).join('')}
  <h2 class="h">تقريركم</h2><div class="sheet fix">${F.form.map(q => { const k = F.key[q.k] || F.key.strong, ok = r.ok[q.k]; return `<p class="${ok ? 'yes' : 'nop'}"><b>${esc(q.q)}</b>${refs(name(q, a[q.k]))}${ok ? '' : `<br><span>${q.k === 'ev' ? 'أقوى الأدلّة' : 'الصحيح'}: ${refs(name(q, k))}</span>`}</p>` }).join('')}</div>
  <h2 class="h">بعد ستّة أشهر</h2><div class="sheet fix">${F.after.map(([n, x]) => `<p><b>${esc(n)}</b>${esc(x)}</p>`).join('')}</div></div>${foot()}` };
const bindEnding = () => { const f = $('#rep'); if (f) { const F = box[3].final, read = () => { const d = new FormData(f), a = {}; F.form.forEach(q => a[q.k] = q.multi ? d.getAll(q.k) : d.get(q.k)); return a };
    f.onchange = e => { const q = F.form.find(x => x.k === e.target.name); if (q.k === 'ev' && read().ev.length > 3) { e.target.checked = false; $('#say').textContent = 'ثلاثة أدلّة فقط. ألغوا واحدا لتختاروا غيره.' } else $('#say').textContent = ''; save({ draft: read() }) };
    f.onsubmit = e => { e.preventDefault(); const a = read(), miss = F.form.find(q => q.k === 'ev' ? a.ev.length < 3 : q.multi ? !a[q.k].length : !a[q.k]);
      if (miss) { $('#say').textContent = 'بقي سؤال بلا جواب كامل: ' + miss.q; f.querySelector(`[name=${miss.k}]`).focus(); return } save({ ans: a }); draw() } }
  const t = $('#tell'); if (t) t.onclick = () => { save({ truth: 1, done: 1 }); draw() }; const r = $('#retry'); if (r) r.onclick = () => { save({ ans: null, tries: (load().tries || 0) + 1 }); draw() } };
/* ---------- start ---------- */
const view = () => PRE ? ((location.hash.slice(1) || 'home').replace(/\/$/, '')) : PAGE;
function draw() { const v = view(), m = $('#app'), slug = { [box[3]?.slug]: 'a4', lock: 'home', front: 'home' }, p = slug[v] || v;
  if (/^a[1-5]$/.test(p)) { m.innerHTML = evidence(p); bindEvidence(p) }
  else if (p === 'bureau') { m.innerHTML = bureau(); bindBureau() } else if (p === 'board') { m.innerHTML = board(); bindBoard() } else if (p === 'final') { m.innerHTML = ending(); bindEnding() }
  else { m.innerHTML = home(); bindFront(); bindLock(); side() } window.scrollTo(0, 0) }
const side = () => { const l = $('#lock'), f = $('#front'); if (!l) return; const on = location.hash === '#lock'; if (on && !l.hidden) return; if (!on && !f.hidden && l.hidden) return; l.hidden = !on; f.hidden = on; if (on) bindLock(); window.scrollTo(0, 0) };
const join = async () => { const m = location.hash.match(/^#join=([\w+/-]+)$/); if (!m) return; history.replaceState(null, '', location.pathname); try { const [a, b] = atob(m[1]).split('.'); await restore(); if (level() < 2) await tryCode(a); if (b && level() === 2) await tryCode(b) } catch {} };
addEventListener('hashchange', () => { if (PRE && !(['', '#lock', '#front'].includes(location.hash) && $('#front'))) draw(); else side() });
(async () => { await join(); await restore(); draw() })();
if (window.SDP_TEST) Object.assign(window.SDP_TEST, { tryCode, level, score, verdict, box, load, draw });
})();
const taps = (title, open, need = 7) => { let n = 0, last = 0, d = null;
  document.addEventListener('pointerdown', e => { d = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null }, { passive: true });
  document.addEventListener('pointercancel', () => { d = null; n = 0 }, { passive: true });
  document.addEventListener('pointerup', e => { const ok = d && e.isPrimary && e.target.closest?.(title) && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12 && e.timeStamp - d.t < 500; d = null; if (!ok) { n = 0; return }
    n = e.timeStamp - last < 700 ? n + 1 : 1; last = e.timeStamp; if (n >= need) { n = 0; getSelection()?.removeAllRanges(); open() } }, { passive: true }) };
taps('#front h1', () => { const go = () => window.HiddenPanel.open().catch(() => {}); if (window.HiddenPanel) return go(); const s = document.createElement('script'); s.src = (document.documentElement.dataset.root || './') + 'assets/panel.js'; s.onload = go; document.head.append(s) });
