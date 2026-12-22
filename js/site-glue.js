// 今のホームページの写し（site/ の中）に入れる小さな仕組み。
// 1. 上に「見本」の帯を出す  2. 採用情報のリンクを新しい案（view.html）へつなぐ
// 3. フォームは送らない     4. 採用情報のリンクに「新しい案」の目印を付ける
(() => {
  const me = document.currentScript;
  const root = new URL('../', me.src); // recruit-demo の一番上
  const inFrame = window.self !== window.top;

  // 新しい採用ページへ。前に開いていた見本の状態（?live や #s=）があれば引き継ぐ
  let back = '';
  try { back = sessionStorage.getItem('lp-view') || ''; } catch { /* 保存できない設定のとき */ }
  if (!/^(\?live)?(#s=[A-Za-z0-9_-]+)?$/.test(back)) back = '';
  const recruitUrl = new URL(`view.html${back}`, root).href;

  const style = document.createElement('style');
  style.textContent = `
    .lp-band { position: relative; z-index: 1; background: #f5c400; color: #121314; font: 700 12px/1.5 "Hiragino Sans", "Noto Sans JP", sans-serif; text-align: center; padding: 6px 12px; }
    .lp-band a { color: inherit; margin-left: 10px; text-decoration: underline; }
    a[data-recruit] { position: relative; }
    a[data-recruit].lp-mark { outline: 2px solid #f5c400; outline-offset: 3px; border-radius: 3px; }
    .lp-newtag { position: absolute; left: 50%; top: calc(100% + 6px); transform: translateX(-50%); white-space: nowrap; background: #f5c400; color: #121314; font: 700 11px/1 "Hiragino Sans", sans-serif; padding: 5px 8px; border-radius: 4px; pointer-events: none; animation: lp-bob 1.6s ease-in-out infinite; z-index: 10; }
    .lp-newtag::before { content: ""; position: absolute; left: 50%; top: -5px; margin-left: -5px; border: 5px solid transparent; border-top: 0; border-bottom-color: #f5c400; }
    @keyframes lp-bob { 50% { transform: translate(-50%, 3px); } }
    .lp-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 2147483001; background: #121314; color: #fff; font: 700 13px/1.6 "Hiragino Sans", sans-serif; padding: 10px 16px; border-radius: 8px; }
  `;
  document.head.appendChild(style);

  const ready = () => {
    // 1. 見本の帯（選ぶ画面の中では出さない）
    if (!inFrame) {
      const band = document.createElement('div');
      band.className = 'lp-band';
      band.textContent = 'デザイン確認用の見本です。今のホームページの写しで、採用情報だけが新しい案です。';
      const a = document.createElement('a');
      a.href = new URL('index.html', root).href;
      a.textContent = '選ぶ画面へ';
      band.appendChild(a);
      document.body.prepend(band);
    }

    // 2・4. 採用情報のリンク
    const links = [...document.querySelectorAll('a[data-recruit]')];
    links.forEach((a) => { a.href = recruitUrl; a.removeAttribute('target'); });
    const visible = links.find((a) => {
      const r = a.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top < 200;
    });
    if (visible) {
      visible.classList.add('lp-mark');
      const tag = document.createElement('span');
      tag.className = 'lp-newtag';
      tag.textContent = 'ここから新しい案へ';
      visible.appendChild(tag);
    }

    // 3. フォームは送らない
    document.addEventListener('submit', (e) => {
      if (!e.target.closest('form')) return;
      e.preventDefault();
      const t = document.createElement('div');
      t.className = 'lp-toast';
      t.setAttribute('role', 'status');
      t.textContent = '見本なので、送信はされません';
      document.body.appendChild(t);
      setTimeout(() => t.remove(), 2600);
    }, true);

    // 選ぶ画面の中で開いているときは、いまのページを知らせる
    if (inFrame) window.parent.postMessage({ type: 'sitePage', title: document.title }, location.origin);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
