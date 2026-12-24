// 選び終わった内容を、制作側のチャットへ送る。
// 送り先は Google Apps Script の中継（tools/chatwork-relay/Code.gs）。Chatwork の鍵はこのサイトには置かない。
// 中継の URL が空のあいだは、送るボタンを出さずにコピーで送ってもらう。
export const SEND_URL = 'https://script.google.com/macros/s/AKfycbws31SaRW5Vlqh0ngrOQrB10VacR0m6uPmOfjze3MTELUxbGCQgKdmI3XEcI5KzwN7f/exec';

export const canSend = () => SEND_URL.startsWith('https://script.google.com/');

export async function sendResult({ text, name, website }) {
  if (!canSend()) return { ok: false, error: 'unset' };
  try {
    // text/plain で送ると、ブラウザが事前の問い合わせをせずにそのまま送れる
    const res = await fetch(SEND_URL, { method: 'POST', body: JSON.stringify({ text, name, website }) });
    const data = await res.json();
    return { ok: data.ok === true, error: data.error || null };
  } catch {
    return { ok: false, error: 'network' };
  }
}
