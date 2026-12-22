// 選ぶ画面。左で答えると、右の見本（iframe）がその場で変わる
import { STEPS, DESIGNS, SRC, PALETTES, blanks, visibleSteps } from './schema.js';
import { load, save, reset, esc, shareHash } from './state.js';
import { canSend, sendResult } from './send.js';
import { TEXTS } from './texts.js';
import { wordsStep, editBox, bindWords, nextT, wordsSummary } from './words.js';

const $ = (id) => document.getElementById(id);
const panel = $('panel');
const frame = $('frame');
const stage = $('stage');

let S = load();
let sender = ''; // 送る人の名前（送るときだけ使い、保存はしない）
let sentAt = ''; // 送った時刻（この画面を開いているあいだだけ覚える）
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
// 「この中にない」を選んだときだけ、好みの質問のステップが入る
const ui = () => [{ id: 'intro', title: 'はじめに', sec: 'top' }, ...visibleSteps(S)];
const stepIndex = (id) => ui().findIndex((u) => u.id === id);
if (S.step >= ui().length) S.step = 0;
let ready = false;
let dev = 'pc';

// ---------- 見本へ知らせる ----------
function post(msg) {
  if (ready) frame.contentWindow.postMessage(msg, location.origin);
}
let queued = false;
function changed() {
  save(S);
  counts();
  if (queued) return;
  queued = true;
  setTimeout(() => { queued = false; post({ type: 'state', state: S }); }, 40);
}
function point(k) {
  const cur = ui()[S.step];
  setTimeout(() => post({ type: 'focus', sec: cur?.sec || 'top', k }), 90);
}
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
  if (e.data?.type === 'editText' && TEXTS[e.data.key]) openEdit(e.data.key);
  if (e.data?.type === 'sitePage') siteMode(true);
  if (e.data?.type === 'ready') {
    siteMode(false);
    ready = true;
    post({ type: 'state', state: S });
    point('');
  }
});

// 見本の読み込みとこちらの読み込みは順番が決まらないので、こちらから呼びかける
function hello() {
  try { frame.contentWindow.postMessage({ type: 'ping' }, location.origin); } catch { /* まだ読み込み中 */ }
}
frame.addEventListener('load', hello);
hello();

// ---------- 左の質問 ----------
const badge = (src) => (src ? `<span class="cf-src cf-src--${src}">${SRC[src]}</span>` : '');

function field(q, f) {
  if (f.sep) return `<span class="cf-f__sep">${f.sep}</span>`;
  if (f.br) return '<span class="cf-f__br"></span>';
  const v = S.v[f.k] || '';
  const off = q.t === 'toggle' && !S.on[q.id];
  return `<label class="cf-f${f.wide ? ' is-wide' : ''}${!v.trim() && !off ? ' is-blank' : ''}">
    ${f.pre ? `<span class="cf-f__pre">${f.pre}</span>` : ''}
    <input data-k="${f.k}" value="${esc(v)}" placeholder="${esc(f.ph || '')}"${f.num ? ' inputmode="decimal" data-num' : ''}${off ? ' disabled' : ''} aria-label="${esc(q.label)} ${esc(f.pre || '')}" autocomplete="off">
    ${f.unit ? `<span class="cf-f__unit">${f.unit}</span>` : ''}
  </label>`;
}

function question(q) {
  if (q.t === 'toggle') {
    const on = S.on[q.id];
    return `<div class="cf-q${on ? '' : ' is-off'}" data-q="${q.id}">
      <div class="cf-q__head">
        <div class="cf-q__t"><p class="cf-q__label">${q.label}</p>${badge(q.src)}</div>
        <div class="cf-yn" role="group" aria-label="${esc(q.label)}">
          <button type="button" data-on="${q.id}" data-val="1" aria-pressed="${on}">載せる</button>
          <button type="button" data-on="${q.id}" data-val="0" aria-pressed="${!on}">載せない</button>
        </div>
      </div>
      ${q.desc ? `<p class="cf-q__desc">${q.desc}</p>` : ''}
      ${q.fields ? `<div class="cf-fields">${q.fields.map((f) => field(q, f)).join('')}</div>` : ''}
    </div>`;
  }
  if (q.t === 'choice') {
    return `<div class="cf-q${q.src === 'blank' && !S.pick[q.id] ? ' is-need' : ''}" data-q="${q.id}">
      <div class="cf-q__head"><div class="cf-q__t"><p class="cf-q__label">${q.label}</p>${badge(q.src)}</div></div>
      ${q.desc ? `<p class="cf-q__desc">${q.desc}</p>` : ''}
      <div class="cf-opts" role="radiogroup" aria-label="${esc(q.label)}">${q.opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${S.pick[q.id] === v}" data-pick="${q.id}" data-val="${v}">${l}</button>`).join('')}</div>
    </div>`;
  }
  if (q.t === 'text') {
    return `<div class="cf-q">
      <div class="cf-q__head"><div class="cf-q__t"><p class="cf-q__label">${q.label}</p></div></div>
      ${q.desc ? `<p class="cf-q__desc">${q.desc}</p>` : ''}
      <div class="cf-fields cf-fields--extra">${q.fields.map((f) => `<label class="cf-f is-wide"><input data-k="${f.k}" value="${esc(S.v[f.k] || '')}" placeholder="${esc(f.ph)}" aria-label="${esc(q.label)}" autocomplete="off"></label>`).join('')}</div>
    </div>`;
  }
  if (q.t === 'cards') {
    return `<div class="cf-q" data-q="cards">
      <div class="cf-q__head"><div class="cf-q__t"><p class="cf-q__label">${q.label}</p>${badge(q.src)}</div></div>
      <p class="cf-q__desc">${q.def === false ? '当てはまるものを押してください' : '押すと、載せる・載せないが切り替わります'}</p>
      <div class="cf-cards">${q.items.map(([id, t, d]) => `<button type="button" class="cf-card" data-flip="${id}" aria-pressed="${S.on[id]}"><span class="cf-card__box" aria-hidden="true"></span><b>${t}</b>${d ? `<span>${d}</span>` : ''}</button>`).join('')}</div>
      ${q.extra ? `<div class="cf-fields cf-fields--extra">${q.extra.map((f) => `<label class="cf-f is-wide"><input data-k="${f.k}" value="${esc(S.v[f.k] || '')}" placeholder="${esc(f.ph)}" aria-label="${esc(f.ph)}" autocomplete="off"></label>`).join('')}</div>` : ''}
    </div>`;
  }
  if (q.t === 'note') {
    return `<label class="cf-note"><span>${q.label || 'ひとこと'}<small>${q.sub || '直してほしいところ、気になることがあれば（なくても大丈夫です）'}</small></span><textarea data-note="${q.k}" rows="3" maxlength="1200">${esc(S.note[q.k] || '')}</textarea></label>`;
  }
  return '';
}

function intro() {
  return `<p class="cf-lead">右に出ているのが、採用ページの見本です。左の質問に答えると、右の見本がその場で変わります。</p>
  <ol class="cf-how">
    <li><b>デザインを3つから選ぶ</b><span>作りの違う3案です。あとから何度でも変えられます</span></li>
    <li><b>見出しや文章は、サンプルから選ぶか書き換える</b><span>右の見本の文字を押しても書き換えられます</span></li>
    <li><b>載せる・載せないを選び、空いている数字を埋める</b><span><mark>黄色</mark>のところが、まだ埋まっていない欄です</span></li>
    ${canSend() ? '<li><b>最後に、ボタンで送る</b><span>選んだ内容が、制作の担当者にそのまま届きます</span></li>' : '<li><b>最後に、選んだ内容をコピーして送る</b><span>メールかLINEに貼り付けるだけです</span></li>'}
  </ol>
  <p class="cf-memo">途中で閉じても、このパソコン（スマホ）に残ります。分からないところは空けたままで大丈夫です。全部で10分ほどです。</p>
  <button type="button" class="cf-start" data-go="1">はじめる</button>`;
}

function swatches(cls = 'cf-sw') {
  return PALETTES[S.design].map((p) => `<button type="button" class="${cls}" data-pal="${p.id}" aria-pressed="${S.pal[S.design] === p.id}" title="${p.name}">
    <span class="${cls}__dot" style="--c1:${p.sw[0]};--c2:${p.sw[1]};--c3:${p.sw[2]}" aria-hidden="true"></span><span class="${cls}__name">${p.name}</span></button>`).join('');
}

function designs() {
  const none = S.pick.dnone === 'yes';
  const cur = DESIGNS.find((d) => d.id === S.design);
  return `<div class="cf-designs">${DESIGNS.map((d) => `<button type="button" class="cf-design" data-design="${d.id}" aria-pressed="${!none && S.design === d.id}">
    <span class="cf-design__img"><img src="img/thumb-${d.id}.webp" alt="" width="600" height="338" loading="lazy"></span>
    <span class="cf-design__no">${d.id}</span>
    <b>${d.name}</b><span class="cf-design__en">${d.en}</span>
    <span class="cf-design__lead">${d.lead}</span>
  </button>`).join('')}
  <button type="button" class="cf-design cf-design--none" data-dnone aria-pressed="${none}">
    <span class="cf-design__no">?</span>
    <b>この中にない</b><span class="cf-design__en">OTHER</span>
    <span class="cf-design__lead">3つとも大まかなイメージです。近いものが無ければ、次の画面で色や雰囲気の好みを聞かせてください。</span>
  </button></div>
  ${none ? `<p class="cf-memo">右の見本は、仮に「${cur.id} ${cur.name}」を出しています。次の「デザインの好み」で、色や雰囲気を教えてください。</p>` : ''}
  <div class="cf-q cf-pal">
    <div class="cf-q__head"><div class="cf-q__t"><p class="cf-q__label">配色を変える</p><span class="cf-src">${cur.id} ${cur.name}</span></div></div>
    <p class="cf-q__desc">押すと、見本全体の色が変わります。見本の右上からも、いつでも変えられます。</p>
    <div class="cf-sws">${swatches()}</div>
  </div>`;
}

// ---------- まとめ ----------
function valText(q) {
  return (q.fields || []).map((f) => {
    if (f.sep) return f.sep;
    if (f.br) return ' / ';
    const v = (S.v[f.k] || '').trim();
    return `${f.pre ? `${f.pre} ` : ''}${v || '（未記入）'}${f.unit || ''}`;
  }).join(' ').replace(/ 〜 /g, '〜');
}

function summary() {
  const d = DESIGNS.find((x) => x.id === S.design);
  const pal = PALETTES[S.design].find((p) => p.id === S.pal[S.design]);
  const head = S.pick.dnone === 'yes'
    ? [{ s: 'pick', t: '3つの中にない（好みは「デザインの好み」に）' }, { s: 'pick', t: `見本で見ていたのは ${d.id} ${d.name}　配色 ${pal.name}` }]
    : [{ s: 'pick', t: `${d.id} ${d.name}` }, { s: 'pick', t: `配色 ${pal.name}` }];
  const out = [{ title: 'デザイン', lines: head }];
  const words = wordsSummary(S);
  out.push({ title: '見出しと文章', lines: words.length ? words : [{ s: 'pick', t: 'サンプルのまま' }] });
  for (const st of visibleSteps(S)) {
    if (!st.qs) continue;
    const lines = [];
    for (const q of st.qs) {
      if (q.t === 'toggle') lines.push(S.on[q.id] ? { s: 'on', t: `${q.label}${q.fields ? `　${valText(q)}` : ''}`, blank: q.fields && valText(q).includes('未記入') } : { s: 'off', t: q.label });
      if (q.t === 'choice') { const o = q.opts.find(([v]) => v === S.pick[q.id]); lines.push({ s: 'pick', t: `${q.label}　${o ? o[1] : '（未選択）'}`, blank: !o }); }
      if (q.t === 'text') {
        const vals = q.fields.map((f) => (S.v[f.k] || '').trim()).filter(Boolean);
        if (vals.length) lines.push({ s: 'pick', t: `${q.label.replace(/（.*）$/, '')}　${vals.join(' / ')}` });
      }
      if (q.t === 'cards' && q.def === false) {
        const yes = q.items.filter(([id]) => S.on[id]).map(([, t]) => t);
        lines.push({ s: 'pick', t: `${q.label.replace(/（.*）$/, '')}　${yes.length ? yes.join('、') : '（未選択）'}` });
      } else if (q.t === 'cards') {
        const yes = q.items.filter(([id]) => S.on[id]).map(([, t]) => t);
        const no = q.items.filter(([id]) => !S.on[id]).map(([, t]) => t);
        const extra = (q.extra || []).map((f) => (S.v[f.k] || '').trim()).filter(Boolean);
        if (yes.length || extra.length) lines.push({ s: 'on', t: `${q.label.replace(/^載せる/, '')}　${[...yes, ...extra].join('、')}` });
        if (no.length) lines.push({ s: 'off', t: no.join('、') });
      }
      if (q.t === 'note' && (S.note[q.k] || '').trim()) lines.push({ s: 'note', t: `${q.label ? `${q.label}　` : ''}${S.note[q.k].trim()}` });
    }
    out.push({ title: st.title, lines });
  }
  return out;
}

function summaryText() {
  const mark = { on: '○ 載せる', off: '× 載せない', pick: '・', note: '［ひとこと］', edit: '［書き換え］' };
  const now = new Date();
  const head = `ライン企画工業 採用ページの見本 選んだ内容（${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日）`;
  return [head, ...summary().map((sec) => `\n【${sec.title}】\n${sec.lines.map((l) => `${mark[l.s]} ${l.t}`).join('\n')}`), `\n見本のリンク\n${shareUrl()}`].join('\n');
}

function shareUrl() {
  return `${location.origin}${location.pathname.replace(/index\.html$/, '')}view.html${shareHash(S)}`;
}

function done() {
  const left = blanks(S);
  const icon = { on: '<i class="is-on">載せる</i>', off: '<i class="is-off">載せない</i>', pick: '<i class="is-pick">選んだ</i>', note: '<i class="is-note">ひとこと</i>', edit: '<i class="is-edit">書いた</i>' };
  return `${left.length ? `<div class="cf-left"><p><b>まだ空いているところが ${left.length} か所あります</b>分からないところは空けたまま送っても大丈夫です</p><ul>${dedupe(left).map((b) => `<li><button type="button" data-go="${stepIndex(b.step)}">${ui()[stepIndex(b.step)].title}　${b.label}</button></li>`).join('')}</ul></div>` : '<div class="cf-left is-ok"><p><b>空いているところはありません</b></p></div>'}
  ${sendBox()}
  <div class="cf-sum">${summary().map((sec) => `<section><h2>${sec.title}</h2><ul>${sec.lines.map((l) => `<li class="${l.blank ? 'is-blank' : ''}">${icon[l.s]}<span>${esc(l.t)}</span></li>`).join('')}</ul></section>`).join('')}</div>
  <button type="button" class="cf-reset" data-act="reset">最初からやり直す</button>`;
}

function sendBox() {
  if (!canSend()) {
    return `<div class="cf-send">
    <button type="button" class="cf-send__main" data-act="copy">選んだ内容をコピー</button>
    <p>コピーしたら、メールかLINEに貼り付けて送ってください。見本のリンクも一緒に入ります。</p>
    <div class="cf-send__sub">
      <button type="button" data-act="link">見本のリンクだけコピー</button>
      <button type="button" data-act="file">テキストで保存</button>
    </div>
  </div>`;
  }
  return `<div class="cf-send">
    <label class="cf-send__name"><span>お名前</span><input type="text" id="sendName" maxlength="60" autocomplete="name" placeholder="例 山田 太郎" value="${esc(sender)}"></label>
    <input type="text" class="cf-hp" id="sendHp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button type="button" class="cf-send__main" data-act="send">${sentAt ? '直した内容をもう一度送る' : 'この内容を送る'}</button>
    <p id="sendMsg" role="status">${sentAt ? `${sentAt}に送りました。直したいところがあれば、直してもう一度送ってください。` : '押すと、選んだ内容と見本のリンクが制作の担当者に届きます。送ったあとに直して、もう一度送っても大丈夫です。'}</p>
    <div class="cf-send__sub">
      <button type="button" data-act="copy">内容をコピー</button>
      <button type="button" data-act="link">リンクだけコピー</button>
      <button type="button" data-act="file">テキストで保存</button>
    </div>
  </div>`;
}

async function send() {
  const btn = panel.querySelector('[data-act="send"]');
  const msg = $('sendMsg');
  if (!btn || btn.disabled) return;
  btn.disabled = true;
  btn.textContent = '送っています…';
  msg.classList.remove('is-err');
  const r = await sendResult({ text: summaryText(), name: sender.trim(), website: $('sendHp')?.value || '' });
  btn.disabled = false;
  if (r.ok) {
    const d = new Date();
    sentAt = `${d.getHours()}時${String(d.getMinutes()).padStart(2, '0')}分`;
    btn.textContent = '直した内容をもう一度送る';
    msg.textContent = `${sentAt}に送りました。ありがとうございます。直したいところがあれば、直してもう一度送ってください。`;
    toast('送りました。ありがとうございます');
    return;
  }
  btn.textContent = sentAt ? '直した内容をもう一度送る' : 'この内容を送る';
  msg.textContent = r.error === 'busy'
    ? '続けて何度も送られたため、いまは受け付けていません。10分ほどおいて、もう一度お試しください。'
    : '送れませんでした。お手数ですが「内容をコピー」を押して、メールかLINEで送ってください。';
  msg.classList.add('is-err');
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((b) => { const k = `${b.step}-${b.label}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

// ---------- 画面を組む ----------
function draw(keep = false) {
  const y = panel.scrollTop;
  const list = ui();
  const cur = list[S.step];
  const last = list.length - 1;
  let html = `<p class="cf-panel__no">${S.step === 0 ? 'はじめに' : `STEP ${S.step} / ${last}`}</p><h1>${cur.title}</h1>`;
  if (cur.id === 'intro') html += intro();
  else if (cur.id === 'design') html += `<p class="cf-lead">${cur.lead}</p>${designs()}`;
  else if (cur.id === 'done') html += `<p class="cf-lead">${cur.lead}</p>${done()}`;
  else if (cur.id === 'words') html += `<p class="cf-lead">${cur.lead}</p>${wordsStep(S)}`;
  else html += `<p class="cf-lead">${cur.lead}</p>${cur.qs.map(question).join('')}`;
  panel.innerHTML = html;
  panel.scrollTop = keep ? y : 0;
  $('back').hidden = S.step === 0;
  $('next').hidden = S.step === 0 || S.step === last;
  $('next').textContent = S.step === last - 1 ? '確認へ' : list[S.step + 1]?.id === 'taste' ? '好みの質問へ' : '次へ';
  steps();
  counts();
  pals();
}

function steps() {
  $('steps').innerHTML = ui().slice(1).map((u, i) => `<button type="button" data-go="${i + 1}"${S.step === i + 1 ? ' aria-current="step"' : ''}><span class="cf-steps__no">${i + 1}</span><span class="cf-steps__t">${u.title}</span><span class="cf-steps__n" data-n="${u.id}"></span></button>`).join('');
}

function counts() {
  const left = blanks(S);
  const per = {};
  left.forEach((b) => { per[b.step] = (per[b.step] || 0) + 1; });
  document.querySelectorAll('[data-n]').forEach((el) => {
    const n = per[el.dataset.n] || 0;
    el.textContent = n || '';
    el.hidden = !n;
  });
  $('left').innerHTML = left.length ? `空いている欄 <b>${left.length}</b>` : '空いている欄 <b>0</b>';
  $('open').href = `view.html?live${shareHash(S)}`;
}

function pals() {
  $('pals').innerHTML = swatches('cf-psw');
}

function setPal(id) {
  S.pal = { ...S.pal, [S.design]: id };
  document.querySelectorAll('[data-pal]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pal === id)));
  changed();
}
$('pals').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pal]');
  if (b) setPal(b.dataset.pal);
});

// ---------- 今のHPから入る ----------
// 見本の枠に、今のホームページの写し（site/）を出す。「採用情報」を押すと新しい案に移るので、ページを移ったときの感じを確かめられる
const siteBtn = $('site');
function siteMode(on) {
  siteBtn.setAttribute('aria-pressed', String(on));
  siteBtn.textContent = on ? '採用ページに戻る' : '今のHPから入る';
  document.body.classList.toggle('is-site', on);
}
siteBtn.addEventListener('click', () => {
  if (siteBtn.getAttribute('aria-pressed') === 'true') {
    frame.src = 'view.html';
    siteMode(false);
    return;
  }
  frame.src = 'site/index.html';
  siteMode(true);
  toast('今のホームページの写しです。上の「採用情報」を押すと、新しい案のページに移ります');
});

// ---------- 見出しと文章の書き換え ----------
const tedit = $('tedit');
const wordsApi = {
  get: () => S,
  setText: (key, val) => { S.t = nextT(S, key, val); changed(); },
  point: (key) => point(key),
};
bindWords(panel, wordsApi);
bindWords(tedit, wordsApi);

// 見本の文字を押したとき。今のステップのまま、下から書き換え欄を出す
function openEdit(key) {
  tedit.innerHTML = editBox(S, key);
  tedit.hidden = false;
  tedit.dataset.key = key;
  document.body.classList.remove('is-peek');
  const ta = tedit.querySelector('textarea');
  ta?.focus({ preventScroll: true });
  ta?.setSelectionRange(ta.value.length, ta.value.length);
  point(key);
}
function closeEdit() {
  tedit.hidden = true;
  tedit.innerHTML = '';
  delete tedit.dataset.key;
}
tedit.addEventListener('click', (e) => {
  if (e.target.closest('[data-tclose]')) closeEdit();
  if (e.target.closest('[data-tall]')) { closeEdit(); go(stepIndex('words')); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !tedit.hidden) closeEdit(); });

function go(n) {
  closeEdit();
  S.step = Math.max(0, Math.min(ui().length - 1, n));
  save(S);
  draw();
  point('');
}

// ---------- 操作 ----------
const toHalf = (v) => v.replace(/[０-９．，〜]/g, (c) => (c === '〜' ? c : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));

panel.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.go) return go(Number(b.dataset.go));
  if (b.dataset.on) {
    const id = b.dataset.on;
    const on = b.dataset.val === '1';
    S.on[id] = on;
    const card = b.closest('.cf-q');
    card.classList.toggle('is-off', !on);
    card.querySelectorAll('[data-on]').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.val === '1') === on)));
    card.querySelectorAll('input').forEach((i) => { i.disabled = !on; i.closest('.cf-f')?.classList.toggle('is-blank', on && !i.value.trim()); });
    changed();
    return point(on ? id : '');
  }
  if (b.dataset.pick) {
    S.pick[b.dataset.pick] = b.dataset.val;
    // 「いちばん近いのは」で選んだ案を、仮の見本として出す
    if (b.dataset.pick === 'tNear' && ['1', '2', '3'].includes(b.dataset.val)) { S.design = Number(b.dataset.val); pals(); }
    b.parentElement.querySelectorAll('[data-pick]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    b.closest('.cf-q')?.classList.remove('is-need');
    changed();
    return point(b.dataset.pick === 'faces' ? '' : b.dataset.pick);
  }
  if (b.dataset.flip) {
    const id = b.dataset.flip;
    S.on[id] = !S.on[id];
    b.setAttribute('aria-pressed', String(S.on[id]));
    changed();
    return point(S.on[id] ? id : '');
  }
  if (b.dataset.pal) return setPal(b.dataset.pal);
  if (b.dataset.design || b.hasAttribute('data-dnone')) {
    if (b.dataset.design) S.design = Number(b.dataset.design);
    S.pick.dnone = b.dataset.design ? '' : 'yes';
    changed();
    draw(true);
    if (b.dataset.design && document.body.classList.contains('is-narrow')) toast('見本が切り替わりました。下の「見本を見る」で確かめられます');
    return undefined;
  }
  if (b.dataset.act) return act(b.dataset.act);
  return undefined;
});

panel.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'sendName') { sender = el.value.slice(0, 60); return; }
  if (el.dataset.k) {
    let v = el.value;
    if (el.hasAttribute('data-num')) {
      const clean = toHalf(v).replace(/[^\d.,〜~-]/g, '');
      if (clean !== v) { el.value = clean; v = clean; }
    }
    S.v[el.dataset.k] = v.slice(0, 240);
    el.closest('.cf-f')?.classList.toggle('is-blank', !v.trim() && !el.disabled && !el.closest('.cf-fields--extra'));
    changed();
  }
  if (el.dataset.note) {
    S.note[el.dataset.note] = el.value.slice(0, 1200);
    save(S);
  }
});

panel.addEventListener('focusin', (e) => {
  if (e.target.dataset?.k) point(e.target.dataset.k);
});

$('steps').addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) go(Number(b.dataset.go));
});
$('back').addEventListener('click', () => go(S.step - 1));
$('next').addEventListener('click', () => go(S.step + 1));

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  }
}

async function act(a) {
  if (a === 'send') return send();
  if (a === 'copy') toast(await copy(summaryText()) ? 'コピーしました。メールかLINEに貼り付けて送ってください' : 'コピーできませんでした。「テキストで保存」をお使いください');
  if (a === 'link') toast(await copy(shareUrl()) ? 'リンクをコピーしました。開くと、選んだ内容の見本がそのまま見られます' : 'コピーできませんでした');
  if (a === 'file') {
    const blob = new Blob([summaryText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: '採用ページの見本_選んだ内容.txt' });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  if (a === 'reset' && window.confirm('選んだ内容と書き込んだ数字を、すべて最初の状態に戻します。よろしいですか？')) {
    S = reset();
    changed();
    go(0);
  }
}

let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 3600);
}

// ---------- 見本の大きさ ----------
document.querySelectorAll('[data-dev]').forEach((b) => b.addEventListener('click', () => {
  dev = b.dataset.dev;
  document.querySelectorAll('[data-dev]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  fit();
}));

function fit() {
  const narrow = matchMedia('(max-width: 900px)').matches;
  document.body.classList.toggle('is-narrow', narrow);
  if (narrow) {
    Object.assign(frame.style, { width: '100%', height: '100%', transform: 'none' });
    return;
  }
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  if (dev === 'pc') {
    const W = 1280;
    const sc = Math.min(1, (w - 32) / W);
    Object.assign(frame.style, { width: `${W}px`, height: `${(h - 32) / sc}px`, transform: `scale(${sc})` });
    stage.classList.remove('is-sp');
  } else {
    const H = Math.min(h - 40, 820);
    Object.assign(frame.style, { width: '390px', height: `${H}px`, transform: 'none' });
    stage.classList.add('is-sp');
  }
}
new ResizeObserver(fit).observe(stage);
window.addEventListener('resize', fit);

$('peek').addEventListener('click', () => { document.body.classList.add('is-peek'); point(''); });
$('close').addEventListener('click', () => document.body.classList.remove('is-peek'));

draw();
fit();
