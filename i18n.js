export const T = {
 en: { hello_morning: 'Good morning', hello_day: 'Good afternoon', hello_evening: 'Good evening', skip: 'Skip to our work', login: 'Log in', h1a: 'See it in 3D.', h1b: 'Then we build it.', lead: 'We design and build. You see every board before the first nail goes in.', walk: 'Walk inside', toWorks: 'See our work',
  insideH: 'Take this house apart, beam by beam', insideP: 'A concept villa: two floors, stone, cedar and a terrace with a pool. Open it and walk through with your finger. Take the finishes off and look at the frame. Turn on the dimensions or the step-by-step assembly.', open3d: 'Open the 3D model',
  worksH: 'Our work', howH: 'Your build, on your phone', how1: 'Before we start', how1p: 'See the project in 3D and walk through it as if it were finished.', how2: 'While we build', how2p: 'Open the app and see photos and videos from your project.', how3: 'Only yours', how3p: 'A client login opens that client’s own project and nobody else’s.',
  contactsH: 'Tell us what you want to build', loginLong: 'Client and team login', model: 'Walk through it in 3D', modelP: 'Look at it outside and in', pano: 'Look around', panoP: '360° view', pdf: 'Open the drawing', pdfP: 'PDF', close: 'Close', photo: 'Enlarge photo', video: 'Video', back: 'Back', bad: 'This model is not available. Go back and choose another one.',
  title: 'New Level Comfort Group: see it in 3D, then we build it' },
 ru: { hello_morning: 'Доброе утро', hello_day: 'Добрый день', hello_evening: 'Добрый вечер', skip: 'К работам', login: 'Вход', h1a: 'Сначала 3D.', h1b: 'Потом стройка.', lead: 'Проектируем и строим. Вы видите каждую доску ещё до первого гвоздя.', walk: 'Зайти внутрь', toWorks: 'Смотреть работы',
  insideH: 'Разберите этот дом до последней балки', insideP: 'Концепт виллы: два этажа, камень, кедр, терраса с бассейном. Откройте дом и пройдите внутрь пальцем по экрану. Снимите отделку и посмотрите каркас. Включите размеры или пошаговую сборку.', open3d: 'Открыть 3D-модель',
  worksH: 'Наши работы', howH: 'Стройка в вашем телефоне', how1: 'До начала', how1p: 'Смотрите проект в 3D и ходите по нему, как по готовому дому.', how2: 'Во время стройки', how2p: 'Открываете приложение и видите фото и видео со своего объекта.', how3: 'Только ваше', how3p: 'Вход заказчика открывает его собственный объект и ничей другой.',
  contactsH: 'Расскажите, что хотите построить', loginLong: 'Вход для клиентов и команды', model: 'Пройти внутри в 3D', modelP: 'Осмотрите снаружи и изнутри', pano: 'Осмотреться вокруг', panoP: 'Обзор 360°', pdf: 'Открыть чертёж', pdfP: 'PDF', close: 'Закрыть', photo: 'Увеличить фото', video: 'Видео', back: 'Назад', bad: 'Эта модель недоступна. Вернитесь назад и выберите другую.',
  title: 'New Level Comfort Group: сначала 3D, потом стройка' },
};
const saved = (() => { try { return localStorage.getItem('nlcg.site.lang'); } catch { return null; } })();
export let lang = saved === 'ru' || saved === 'en' ? saved : /^(ru|uk|be|kk|uz|tg|ky)/i.test(navigator.language || '') ? 'ru' : 'en';
export function setLang(v) { lang = v; try { localStorage.setItem('nlcg.site.lang', v); } catch { /* приватный режим */ } }
export const t = key => T[lang][key];
export function applyLang() {
 document.documentElement.lang = lang; if (!document.body.dataset.view) document.title = t('title');
 for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
 for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
}
