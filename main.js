import { applyLang, lang, setLang, t } from './i18n.js';
import { fileUrl, safePath } from './media.js';

const $ = id => document.getElementById(id); const cfg = window.NLCG || {};
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
let site = { works: [], contacts: {} }; let scene = null;

// ---------- работы и контакты: только то, что владелец сам показал в приложении (раздел «Сайт»)
const ICONS = { model: 'M4 34 32 18l28 16v30L32 80 4 64zM4 34l28 16 28-16M32 50v30M18 42V26l14-8M46 42V26', pano: 'M4 26c18 10 38 10 56 0v46c-18-10-38-10-56 0zM22 31v36M42 31v36', pdf: 'M10 8h32l14 14v66H10zM42 8v14h14M20 40h26M20 52h26M20 64h16' };
function icon(kind) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 64 96'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', ICONS[kind]); s.append(p); return s; }
function zoom(src, alt) {
 const d = make('dialog', { className: 'photo' }); const x = make('button', { type: 'button', ariaLabel: t('close') }); x.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>';
 d.append(make('img', { src, alt }), x); d.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
function media(m, title) {
 const url = fileUrl(m.path);
 if (m.type === 'photo') { const b = make('button', { type: 'button', ariaLabel: `${t('photo')}: ${title}` }, make('img', { src: url, alt: title, loading: 'lazy', decoding: 'async' })); b.onclick = () => zoom(url, title); return b; }
 if (m.type === 'video') return make('video', { src: url + '#t=0.1', controls: true, playsInline: true, preload: 'metadata', ariaLabel: `${t('video')}: ${title}` });
 const href = m.type === 'pdf' ? url : `view.html?p=${encodeURIComponent(m.path)}`;
 return make('a', { className: 'open', href, ...(m.type === 'pdf' ? { target: '_blank', rel: 'noopener' } : {}) }, icon(m.type), make('b', { textContent: t(m.type) }), make('span', { textContent: t(m.type + 'P') }));
}
const ORDER = ['photo', 'video', 'model', 'pano', 'pdf'];
function drawSite() {
 const works = site.works.map(w => ({ title: String(w.title || ''), text: String(w.text || ''), media: (Array.isArray(w.media) ? w.media : []).filter(m => m && ORDER.includes(m.type) && safePath(m.path)).sort((x, y) => ORDER.indexOf(x.type) - ORDER.indexOf(y.type)) })).filter(w => w.title && w.media.length);
 $('works').hidden = !works.length; for (const a of document.querySelectorAll('[href="#works"]')) a.hidden = !works.length;
 $('worksList').replaceChildren(...works.map(w => { const strip = make('div', { className: 'strip', tabIndex: 0, role: 'group', ariaLabel: w.title }); strip.append(...w.media.map(m => media(m, w.title))); return make('article', { className: 'work' }, make('header', {}, make('h3', { textContent: w.title }), ...(w.text ? [make('p', { textContent: w.text })] : [])), strip); }));
 const c = site.contacts || {}; const link = (href, text) => make('a', { href, textContent: text, ...(href.startsWith('https') ? { target: '_blank', rel: 'noopener' } : {}) }); const ok = v => typeof v === 'string' && /^[\w.]{2,30}$/.test(v);
 const list = [c.phone && link('tel:' + String(c.phone).replace(/[^\d+]/g, ''), String(c.phone)), c.email && /^[^\s@?&]+@[^\s@?&]+$/.test(c.email) && link('mailto:' + c.email, c.email), ok(c.instagram) && link(`https://www.instagram.com/${c.instagram}/`, 'Instagram @' + c.instagram), ok(c.tiktok) && link(`https://www.tiktok.com/@${c.tiktok}`, 'TikTok @' + c.tiktok)].filter(Boolean);
 $('contacts').hidden = !list.length; $('contactList').replaceChildren(...list);
}
async function loadSite() {
 if (!cfg.url) return;
 try {
  const r = await fetch(`${cfg.url}/rest/v1/site_items?select=id,kind,data,sort&order=sort.desc`, { headers: { apikey: cfg.key } }); if (!r.ok) return;
  const rows = await r.json(); site = { works: rows.filter(x => x.kind === 'work').map(x => x.data), contacts: rows.find(x => x.kind === 'contacts')?.data || {} }; drawSite();
 } catch { /* сервер недоступен: сайт остаётся с моделью кухни */ }
}

// ---------- сборка по прокрутке. u — доля прокрутки: до .1 готовый дом разбирается, дальше собирается по шагам.
const N = 10; const build = $('build'), hero = $('hero'), caption = $('caption'); const ticks = Array.from({ length: N }, () => make('i')); $('ticks').append(...ticks); let shown = -1;
const progress = () => Math.min(1, Math.max(0, -build.getBoundingClientRect().top / (build.offsetHeight - innerHeight)));
const stageOf = u => u < .1 ? N * (1 - u / .1) : Math.min(N, (u - .1) / .82 * N);
function onScroll() {
 const u = progress(), b = stageOf(u);
 const fade = Math.max(0, 1 - u / .05); hero.style.opacity = fade; hero.style.visibility = fade ? 'visible' : 'hidden';
 const on = u >= .1 && !!scene; caption.hidden = !scene; caption.classList.toggle('on', on);
 if (on) { const i = Math.min(N - 1, Math.floor(b)); ticks.forEach((x, k) => x.style.setProperty('--p', Math.min(1, Math.max(0, b - k)))); if (i !== shown) { shown = i; label(); } }
 scene?.set(u, b);
}
function label() { const s = scene?.stages[shown]; if (!s) return; $('capTitle').textContent = s[lang]; $('capNote').textContent = s['n' + lang] || ''; }

// Небо, свет в окнах, цвет текста и приветствие идут по часам посетителя.
function clock() { const n = NLCGTime.now(); document.documentElement.dataset.time = n.look; $('now').textContent = `${t('hello_' + n.hello)}, ${n.clock}`; scene?.time(n.phase); }
setInterval(clock, NLCGTime.demo ? 50 : 20000);

for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { setLang(b.dataset.lang); applyLang(); drawSite(); label(); clock(); };
applyLang(); drawSite(); clock(); void loadSite(); onScroll(); addEventListener('scroll', onScroll, { passive: true });
// 3D грузится после текста; если телефон не умеет WebGL, остаётся картинка.
import('./scene.js').then(m => m.start($('scene'), () => $('poster').classList.add('gone'))).then(s => { scene = s; clock(); addEventListener('resize', () => { s.resize(); onScroll(); }); onScroll(); }).catch(e => { console.warn('3D', e); build.style.height = '100svh'; });
