// 選んだ内容の保存と読み込み。ブラウザの中（localStorage）と、共有用リンクの # のうしろに入れる
import { defaults, STEPS, PALETTES } from './schema.js';
import { TEXTS } from './texts.js';

// 選択肢の質問ごとに、受け取ってよい値
const OPTS = Object.fromEntries(STEPS.flatMap((st) => (st.qs || []).filter((q) => q.t === 'choice').map((q) => [q.id, new Set(['', ...q.opts.map(([v]) => v)])])));

export const KEY = 'lp-recruit-demo-v1';
const MAX = 240;

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 外から来た値は、知っている項目と型だけを受け取る
export function clean(raw) {
  const base = defaults();
  if (!raw || typeof raw !== 'object') return base;
  const out = { ...base, on: { ...base.on }, v: { ...base.v }, pick: { ...base.pick }, note: {}, t: {} };
  if ([1, 2, 3].includes(raw.design)) out.design = raw.design;
  if (Number.isInteger(raw.step) && raw.step >= 0 && raw.step < 20) out.step = raw.step;
  for (const k of Object.keys(base.on)) if (typeof raw.on?.[k] === 'boolean') out.on[k] = raw.on[k];
  for (const k of Object.keys(base.v)) if (typeof raw.v?.[k] === 'string') out.v[k] = raw.v[k].slice(0, MAX);
  for (const k of Object.keys(base.pick)) if (OPTS[k]?.has(raw.pick?.[k])) out.pick[k] = raw.pick[k];
  if (raw.pick?.dnone === 'yes') out.pick.dnone = 'yes';
  out.pal = { ...base.pal };
  for (const d of [1, 2, 3]) if (PALETTES[d].some((p) => p.id === raw.pal?.[d])) out.pal[d] = raw.pal[d];
  for (const [k, val] of Object.entries(raw.t || {})) {
    if (TEXTS[k] && typeof val === 'string' && val.trim()) out.t[k] = val.slice(0, TEXTS[k].max);
  }
  for (const [k, val] of Object.entries(raw.note || {})) {
    if (/^note[A-Z][a-z]+$/.test(k) && typeof val === 'string') out.note[k] = val.slice(0, 1200);
  }
  return out;
}

export function load() {
  return readHash() || loadSaved() || defaults();
}

// このブラウザに保存してある内容（なければ null）
export function loadSaved() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? clean(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 容量や設定で保存できないときは、その場の画面だけで続ける */
  }
}

export function reset() {
  try { localStorage.removeItem(KEY); } catch { /* 同上 */ }
  return defaults();
}

// 初期値から変えたところだけをリンクに入れる
function diff(s) {
  const base = defaults();
  const d = { design: s.design };
  const pickDiff = (part) => {
    const o = {};
    for (const k of Object.keys(s[part])) if (s[part][k] !== base[part][k]) o[k] = s[part][k];
    return Object.keys(o).length ? o : undefined;
  };
  d.on = pickDiff('on');
  d.v = pickDiff('v');
  d.pick = pickDiff('pick');
  d.pal = pickDiff('pal');
  d.t = Object.keys(s.t || {}).length ? s.t : undefined;
  // ひとことはコピーする文面に入るので、リンクには入れない（長くなりすぎるため）
  return d;
}

function toB64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64(b64) {
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function shareHash(s) {
  return '#s=' + toB64(JSON.stringify(diff(s)));
}

export function readHash(hash = location.hash) {
  const m = /^#s=([A-Za-z0-9_-]{4,60000})$/.exec(hash);
  if (!m) return null;
  try {
    return clean(JSON.parse(fromB64(m[1])));
  } catch {
    return null;
  }
}
