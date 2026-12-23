import { applyLang, lang, t } from './i18n.js';
import { safePath } from './media.js';
applyLang();
const q = new URLSearchParams(location.search); const p = q.get('p'); const own = ['house', 'kitchen'].includes(q.get('m')) ? q.get('m') : ''; const box = document.getElementById('view');
document.getElementById('back').onclick = e => { if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); } };
if (own || (safePath(p) && /\.(glb|jpg)$/.test(p))) { const f = document.createElement('iframe'); f.title = '3D'; f.allow = 'fullscreen; xr-spatial-tracking'; f.src = `viewer-${own || p.endsWith('.glb') ? 'model' : 'pano'}-${lang}.html${own === 'kitchen' ? '?p=kitchen' : own ? '' : '?p=' + encodeURIComponent(p)}`; box.append(f); }
else { const m = document.createElement('p'); m.textContent = t('bad'); box.append(m); }
