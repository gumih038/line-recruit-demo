// 選ぶ画面の「見出しと文章」。どの文も、サンプルを押して選ぶか、そのまま書き換えられる。
// 同じ部品を「見出しと文章」のステップと、見本の文字を押したときの書き換え欄の両方で使う。
import { TEXTS, TEXT_GROUPS, textOf, textsFor } from './texts.js';
import { DESIGNS } from './schema.js';
import { esc } from './state.js';

// 募集する仕事の数で、最初に出す文が変わるもの
const BY_JOBS = new Set(['d1.jobP2', 'd3.hero', 'd3.lead']);
export function defIdx(S, key) {
  if (!BY_JOBS.has(key)) return 0;
  return S.on.jobSales && S.on.jobCrew ? 0 : 1;
}

const norm = (x) => String(x || '').replace(/\r/g, '').trim();
const isOwn = (S, key) => !!norm(S.t?.[key]);
const lines = (x) => esc(x).replace(/\n/g, '<br>');

// 書き換えたあとの S.t。サンプルと同じか空なら、書いていない扱いにする
export function nextT(S, key, val) {
  const e = TEXTS[key];
  const t = { ...S.t };
  const v = String(val || '').slice(0, e.max);
  if (!norm(v) || norm(v) === norm(e.samples[defIdx(S, key)])) delete t[key];
  else t[key] = v;
  return t;
}

export function field(S, e) {
  const def = e.samples[defIdx(S, e.key)];
  const cur = textOf(S, e.key, defIdx(S, e.key));
  const rows = Math.min(8, Math.max(2, Math.ceil(cur.length / 24) + (cur.match(/\n/g) || []).length));
  const chips = e.samples.length > 1
    ? `<div class="cf-tchips" role="group" aria-label="サンプル">${e.samples.map((x, i) => `<button type="button" data-tpick="${e.key}" data-ti="${i}" aria-pressed="${norm(x) === norm(cur)}">${lines(x)}</button>`).join('')}</div>`
    : '';
  const token = /\{.+?\}/.test(def) ? '<p class="cf-tfield__tip">{ } のところには、書き込んだ数字が入ります</p>' : '';
  return `<div class="cf-tfield${isOwn(S, e.key) ? ' is-own' : ''}" data-tf="${e.key}">
  <p class="cf-tfield__label">${esc(e.label)}${e.d ? `<span>${e.d}案だけ</span>` : ''}</p>
  ${chips}
  <textarea data-tk="${e.key}" rows="${rows}" maxlength="${e.max}" placeholder="${esc(def)}" aria-label="${esc(e.label)}">${esc(cur)}</textarea>
  ${token}
  <div class="cf-tfield__foot"><span>${e.samples.length > 1 ? 'サンプルを押すか、そのまま書き換えてください' : 'そのまま書き換えられます'}</span><button type="button" data-treset="${e.key}">サンプルに戻す</button></div>
</div>`;
}

export function wordsStep(S) {
  const d = DESIGNS.find((x) => x.id === S.design);
  const list = textsFor(S.design);
  const groups = TEXT_GROUPS.map(([g, title]) => ({ g, title, items: list.filter((e) => e.group === g) })).filter((x) => x.items.length);
  return `<p class="cf-memo">右に出ている「${d.id} ${d.name}」の文です。サンプルのままでも大丈夫です。右の見本で文字を押しても、ここと同じように書き換えられます。</p>
  ${groups.map((x, i) => {
    const own = x.items.filter((e) => isOwn(S, e.key)).length;
    return `<details class="cf-words"${i === 0 ? ' open' : ''}><summary><b>${x.title}</b><span>${x.items.length}こ${own ? `<em>書き換え ${own}</em>` : ''}</span></summary><div class="cf-words__in">${x.items.map((e) => field(S, e)).join('')}</div></details>`;
  }).join('')}`;
}

// 見本の文字を押したときに開く書き換え欄
export function editBox(S, key) {
  const e = TEXTS[key];
  if (!e) return '';
  return `<div class="cf-tedit__head"><p>文を書き換える</p><button type="button" data-tclose aria-label="閉じる">閉じる</button></div>
  ${field(S, e)}
  <button type="button" class="cf-tedit__all" data-tall>ほかの見出しと文章もまとめて見る</button>`;
}

// 書き換えたものを、確認の一覧に出す
export function wordsSummary(S) {
  return Object.keys(S.t || {}).filter((k) => TEXTS[k]).map((k) => {
    const e = TEXTS[k];
    return { s: 'edit', t: `${e.label}${e.d ? `（${e.d}案）` : ''}　${norm(S.t[k]).replace(/\n/g, '／')}` };
  });
}

// 入力とサンプルの押下を受ける。api は { get, setText(key, val), point(key) }
export function bindWords(el, api) {
  const sync = (key, setValue) => {
    const S = api.get();
    const cur = textOf(S, key, defIdx(S, key));
    document.querySelectorAll(`[data-tf="${CSS.escape(key)}"]`).forEach((box) => {
      const ta = box.querySelector('textarea');
      if (setValue && ta) ta.value = cur;
      box.classList.toggle('is-own', isOwn(S, key));
      box.querySelectorAll('[data-tpick]').forEach((c) => c.setAttribute('aria-pressed', String(norm(TEXTS[key].samples[Number(c.dataset.ti)]) === norm(cur))));
    });
  };
  el.addEventListener('input', (ev) => {
    const ta = ev.target.closest('[data-tk]');
    if (!ta || !TEXTS[ta.dataset.tk]) return;
    api.setText(ta.dataset.tk, ta.value);
    // ほかの欄（同じ文の書き換え欄）にも反映する
    document.querySelectorAll(`[data-tk="${CSS.escape(ta.dataset.tk)}"]`).forEach((x) => { if (x !== ta) x.value = ta.value; });
    sync(ta.dataset.tk, false);
  });
  el.addEventListener('focusin', (ev) => {
    const ta = ev.target.closest('[data-tk]');
    if (ta) api.point(ta.dataset.tk);
  });
  el.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tpick], [data-treset]');
    if (!b) return;
    const key = b.dataset.tpick || b.dataset.treset;
    if (!TEXTS[key]) return;
    api.setText(key, b.dataset.tpick ? TEXTS[key].samples[Number(b.dataset.ti)] : '');
    sync(key, true);
    api.point(key);
  });
}
