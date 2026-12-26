// The page in other languages. The models keep their English text, which is also the key: only what is shown goes through T().
// Translations: lang/<language>/common.json for the page and the words many models share, lang/<language>/<model>.json for the rest.
export const LANGS = { en: ['English', 'en'], ja: ['日本語', 'ja'], zh: ['简体中文', 'zh-Hans'] };
const cache = {}, first = new Map(), root = document.documentElement;
let lang = 'en', model = '', common = {}, own = {};

export const T = s => own[s] ?? common[s] ?? s;
// the same with numbers or names filled in: F('{n} people here now.', { n: 5 })
export const F = (s, v) => String(T(s)).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
export const now = () => lang;

// lang/en.json: English words that read wrongly in one model (a role borrowed from another model), with a better one
const file = u => cache[u] ??= fetch(new URL(`../lang/${u}.json`, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { console.warn('no translation', u, e); delete cache[u]; return {}; });
const get = async (l, f) => l === 'en' ? (await file('en'))[f] || {} : file(l + '/' + f);
async function load() { const l = lang, m = model, [c, o] = await Promise.all([get(l, 'common'), m ? get(l, m) : {}]); if (l === lang && m === model) { common = c; own = o; } }
export const useModel = id => { model = id; return load(); };

export async function setLang(l) {
  lang = LANGS[l] ? l : 'en'; root.lang = LANGS[lang][1];
  if (lang !== 'en' && !document.getElementById('f-' + lang)) document.head.append(Object.assign(document.createElement('link'), { id: 'f-' + lang, rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=Noto+Sans+${lang === 'ja' ? 'JP' : 'SC'}:wght@400..800&display=swap` }));
  await load();
}
// a link can ask for a language (?lang=ja), then comes the visitor's last choice, then what the browser asks for
export function firstLang() {
  const q = new URLSearchParams(location.search).get('lang'); let kept = null; try { kept = localStorage.getItem('lang'); } catch { }
  return [q, kept, ...(navigator.languages || [])].filter(Boolean).map(l => l.toLowerCase().slice(0, 2)).find(l => LANGS[l]) || 'en';
}
export function keepLang() {
  try { localStorage.setItem('lang', lang); } catch { }
  const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.set('lang', lang); try { history.replaceState(null, '', u); } catch { } }
}

// fixed parts of the page: data-t names what to translate, "text" or an attribute
export function page() {
  for (const e of document.querySelectorAll('[data-t]')) for (const k of e.dataset.t.split(' ')) { const id = e.id + k, en = first.get(id) ?? (k === 'text' ? e.textContent : e.getAttribute(k)); first.set(id, en); k === 'text' ? e.textContent = T(en) : e.setAttribute(k, T(en)); }
}
