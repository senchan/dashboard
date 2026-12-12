import { escapeHtml } from '../api.js';

export function renderChoresChart(el, data) {
  const summary = data.choresSummary || { month: '', byMember: [] };
  const list = summary.byMember || [];

  // グラフ最大値（目標値と実績の大きい方に少し余裕を持たせる）
  const maxVal = Math.max(
    10,
    ...list.map(m => Math.max(m.goal || 20, m.monthTotal || 0))
  ) * 1.1;

  const rowsHtml = list.map(m => {
    const prevTotal = Math.max(0, m.monthTotal - m.todayTotal);
    const basePct = (prevTotal / maxVal) * 100;
    const todayPct = (m.todayTotal / maxVal) * 100;
    const goalPct = ((m.goal || 20) / maxVal) * 100;
    const achieved = m.monthTotal >= (m.goal || 20);
    const todayBadge = m.todayTotal > 0 ? `<span class="chore-today-pill">+${m.todayTotal}</span>` : '';

    return `
      <div class="chore-row">
        <div class="chore-name" style="color:${escapeHtml(m.color)}">${achieved ? '👑' : ''}${escapeHtml(m.name)}</div>
        <div class="chore-bar-area">
          <div class="chore-bar-base" style="width:${basePct.toFixed(1)}%;background:${escapeHtml(m.color)}"></div>
          ${todayPct > 0 ? `<div class="chore-bar-today" style="left:${basePct.toFixed(1)}%;width:${todayPct.toFixed(1)}%"></div>` : ''}
          <div class="chore-goal-line" style="left:${goalPct.toFixed(1)}%" title="目標 ${m.goal}"></div>
        </div>
        <div class="chore-count">${m.monthTotal} <span style="color:var(--text-muted);font-size:0.78em">/ ${m.goal}</span>${todayBadge}</div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="panel-header">
      <span>⭐ 今月のお手伝い累計 (${escapeHtml(summary.month)})</span>
      <span style="font-size:0.8em">点線＝目標 / 黄＝今日</span>
    </div>
    <div class="panel-body">
      <div class="chores-list">${rowsHtml}</div>
    </div>
  `;
}
