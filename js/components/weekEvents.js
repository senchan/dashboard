import { escapeHtml } from '../api.js';

const DOW = ['日', '月', '火', '水', '木', '金', '土'];

export function renderWeekEvents(el, data) {
  const events = data.weekEvents || [];
  const todayStr = data.today;

  // 日付ごとにグルーピング
  const byDate = new Map();
  events.forEach(ev => {
    if (!byDate.has(ev.date)) byDate.set(ev.date, []);
    byDate.get(ev.date).push(ev);
  });

  let rowsHtml = '';
  if (byDate.size === 0) {
    rowsHtml = '<div style="color:var(--text-muted);padding:12px;">直近1週間の予定はありません</div>';
  } else {
    for (const [dateStr, list] of byDate.entries()) {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const isToday = dateStr === todayStr;
      const dow = DOW[dt.getDay()];
      const headerLabel = `${m}/${d}(${dow})${isToday ? '・今日' : ''}`;

      const itemsHtml = list.map(ev => `
        <div class="week-event-row">
          <span class="week-event-dot" style="background:${escapeHtml(ev.color || '#26A69A')}"></span>
          <span class="week-event-time">${ev.allDay ? '終日' : escapeHtml(ev.startTime)}</span>
          <span class="week-event-title">${escapeHtml(ev.title)}</span>
        </div>
      `).join('');

      rowsHtml += `
        <div class="week-day-group ${isToday ? 'is-today' : ''}">
          <div class="week-day-header"><span>${headerLabel}</span></div>
          ${itemsHtml}
        </div>
      `;
    }
  }

  el.innerHTML = `
    <div class="panel-header"><span>📅 直近1週間の予定</span></div>
    <div class="panel-body"><div class="week-list">${rowsHtml}</div></div>
  `;
}
