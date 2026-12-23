// Время суток у посетителя. Обычный (не модульный) скрипт: ставит нужную заставку до первой отрисовки.
// phase: 0 ночь, 1 рассвет, 2 утро, 3 полдень, 4 день, 5 закат, 6 ночь. Восход и закат — по дню года для широты Нью-Йорка.
// Для показа: ?time=19:30 — любое время, ?time=demo — сутки за 24 секунды.
(function () {
 var q = new URLSearchParams(location.search).get('time'), demo = q === 'demo', m = /^(\d{1,2})(?::(\d{2}))?$/.exec(q || ''), started = Date.now();
 var fixed = m && +m[1] < 24 && +(m[2] || 0) < 60 ? +m[1] + (m[2] || 0) / 60 : null;
 function sunTimes(d) {
  var y = d.getFullYear(), day = Math.floor((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(y, 0, 1)) / 864e5) + 1;
  var tilt = -23.44 * Math.cos(2 * Math.PI * (day + 10) / 365) * Math.PI / 180, half = Math.acos(-Math.tan(40.7 * Math.PI / 180) * Math.tan(tilt)) * 12 / Math.PI;
  var summer = Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) > d.getTimezoneOffset() ? 1 : 0;
  return { noon: 12 + summer, half: half };
 }
 function now() {
  var d = new Date(), h = demo ? (6 + (Date.now() - started) / 1000) % 24 : fixed !== null ? fixed : d.getHours() + d.getMinutes() / 60;
  var s = sunTimes(d), rise = s.noon - s.half, set = s.noon + s.half, T = [rise - 1.3, rise - .2, rise + 1.4, s.noon, set - 1.4, set, set + 1], p = 0;
  if (h >= T[6]) p = 6; else for (var i = 0; i < 6; i++) if (h >= T[i] && h < T[i + 1]) p = i + (h - T[i]) / (T[i + 1] - T[i]);
  var minutes = Math.floor(h * 60 + .001);
  return { phase: p, look: p < .5 || p >= 5.5 ? 'night' : p < 1.475 ? 'dawn' : p < 4.525 ? 'day' : 'dusk', hello: h < 5 ? 'evening' : h < 12 ? 'morning' : h < 17 ? 'day' : 'evening', clock: String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0') };
 }
 window.NLCGTime = { now: now, demo: demo }; document.documentElement.dataset.time = now().look;
})();
