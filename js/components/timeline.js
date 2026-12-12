import { escapeHtml } from '../api.js';

export function renderTimeline(el, data) {
  const startH = data.config?.timelineStartHour ?? 7;
  const endH = data.config?.timelineEndHour ?? 21;
  const totalMin = (endH - startH) * 60;

  const children = (data.members || []).filter(m => m.show_timeline === true || String(m.show_timeline).toLowerCase() === 'true');
  const items = data.timelines || [];

  const toPct = (hhmm) => {
    const [h, m] = String(hhmm || '').split(':').map(Number);
    if (Number.isNaN(h)) return 0;
    return Math.max(0, Math.min(100, (((h - startH) * 60 + m) / totalMin) * 100));
  };

  // 目盛り（2時間おき）
  const ticks = [];
  const gridLines = [];
  for (let h = startH; h <= endH; h += 2) {
    const pct = ((h - startH) * 60 / totalMin) * 100;
    ticks.push(`<span class="axis-tick" style="left:${pct}%">${h}:00</span>`);
    gridLines.push(`<div class="timeline-gridline" style="left:${pct}%"></div>`);
  }

  // 現在時刻ライン
  const now = new Date();
  const nowMin = (now.getHours() - startH) * 60 + now.getMinutes();
  const showNow = nowMin >= 0 && nowMin <= totalMin;
  const nowPct = (nowMin / totalMin) * 100;
  const nowStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const lanesHtml = children.map(child => {
    const blocks = items.filter(t => String(t.memberId) === String(child.id)).map(t => {
      const left = toPct(t.start);
      const right = toPct(t.end);
      const width = Math.max(3, right - left);
      const bg = t.category === 'lesson' ? '#0ea5e9' : (t.isOverride ? '#ca8a04' : (child.color || '#38bdf8'));
      return `
        <div class="timeline-block ${t.isOverride ? 'is-override' : ''}"
             style="left:${left}%;width:${width}%;background:${escapeHtml(bg)}"
             title="${escapeHtml(t.title)} (${escapeHtml(t.start)}-${escapeHtml(t.end)})">
          <span>${escapeHtml(t.title)}</span>
          <span style="font-size:0.78em;opacity:0.85;margin-left:6px">${escapeHtml(t.end)}</span>
        </div>
      `;
    }).join('');

    const nowLineHtml = showNow
      ? `<div class="timeline-now-line" style="left:${nowPct}%"></div>`
      : '';

    return `
      <div class="timeline-row">
        <div class="timeline-name" style="color:${escapeHtml(child.color)}">${escapeHtml(child.name)}</div>
        <div class="timeline-track">
          ${gridLines.join('')}
          ${blocks}
          ${nowLineHtml}
        </div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="panel-header">
      <span>🕒 今日のタイムスケール</span>
      <span>現在 ${nowStr}</span>
    </div>
    <div class="panel-body">
      <div class="timeline-wrap">
        <div class="timeline-axis">${ticks.join('')}</div>
        <div class="timeline-lanes">${lanesHtml}</div>
      </div>
    </div>
  `;
}
