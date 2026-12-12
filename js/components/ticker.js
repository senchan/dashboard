import { escapeHtml } from '../api.js';

export function renderTicker(el, data) {
  const weather = data.weather;
  const transit = data.transit || [];
  const speed = data.config?.tickerSpeedSec || 35;

  const hasSuspend = transit.some(t => t.status === 'suspend');
  const hasDelay = transit.some(t => t.status === 'delay');
  el.classList.remove('state-warn', 'state-danger');
  if (hasSuspend) el.classList.add('state-danger');
  else if (hasDelay) el.classList.add('state-warn');

  // 異常・傘必要時は左端にピン留めバッジ
  const pinned = [];
  if (weather?.needsUmbrella) {
    pinned.push('<span class="badge-alert badge-umbrella">☂️ 傘必要</span>');
  }
  transit.filter(t => t.status === 'suspend' || t.status === 'delay').forEach(t => {
    const cls = t.status === 'suspend' ? 'badge-danger' : 'badge-warn';
    pinned.push(`<span class="badge-alert ${cls}">⚠️ ${escapeHtml(t.line)} ${escapeHtml(t.statusText)}</span>`);
  });

  // 流れるアイテム組み立て
  const items = [];
  if (weather) {
    const diff = weather.tempHighDiff ? `(${escapeHtml(weather.tempHighDiff)})` : '';
    items.push(
      `${escapeHtml(weather.icon || '🌤️')} <strong>${escapeHtml(weather.weather)}</strong> `
      + `${weather.tempHigh ?? '-'}℃${diff} / ${weather.tempLow ?? '-'}℃ `
      + `降水${weather.rainProbMax ?? '-'}%`
    );
    if (weather.advice) {
      items.push(`💡 ${escapeHtml(weather.advice)}`);
    }
  } else {
    items.push('🌤️ 天気データ未取得（GASトリガー待ち）');
  }

  transit.forEach(t => {
    const detail = (t.status !== 'normal' && t.detail) ? ` — ${escapeHtml(t.detail)}` : '';
    items.push(
      `<span class="line-dot" style="background:${escapeHtml(t.color)}"></span>`
      + `🚃 ${escapeHtml(t.line)}: <strong>${escapeHtml(t.statusText)}</strong>${detail}`
    );
  });

  const chunk = items
    .map(html => `<span class="ticker-item">${html}</span>`)
    .join('<span class="ticker-sep">▶</span>') + '<span class="ticker-sep">▶</span>';

  el.innerHTML = `
    ${pinned.length ? `<div class="ticker-pinned">${pinned.join('')}</div>` : ''}
    <div class="ticker-viewport">
      <div class="ticker-track" style="--ticker-duration:${speed}s">${chunk}${chunk}</div>
    </div>
  `;
}
