// Сайт показывает только свои файлы: путь вида <работа>/<имя>.<расширение> в открытом хранилище site.
export const safePath = p => typeof p === 'string' && /^[\w-]{1,60}\/[\w-]{1,60}\.(jpg|mp4|mov|webm|glb|pdf)$/.test(p);
export const fileUrl = p => safePath(p) ? `${window.NLCG.url}/storage/v1/object/public/site/${p}` : '';
