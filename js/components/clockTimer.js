import { escapeHtml } from '../api.js';

const DOW = ['日', '月', '火', '水', '木', '金', '土'];
const RING_C = 2 * Math.PI * 30; // r=30 の円周

export function renderClockTimer(el, data) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const dowIdx = now.getDay();
  const dowClass = dowIdx === 6 ? 'sat' : (dowIdx === 0 ? 'sun' : '');
  const dateHtml = `${now.getMonth() + 1}/${now.getDate()} <span class="${dowClass}">(${DOW[dowIdx]})</span>`;

  const timer = resolveActiveTimer(now, data);

  let timerHtml = '';
  if (timer) {
    const pct = Math.max(0, Math.min(1, timer.remainSec / timer.totalSec));
    const dashOffset = RING_C * (1 - pct);
    const mins = Math.floor(timer.remainSec / 60);
    const secs = timer.remainSec % 60;
    const remainText = mins >= 60
      ? `あと ${Math.floor(mins / 60)}時間 ${String(mins % 60).padStart(2, '0')}分`
      : `あと ${mins}分 ${String(secs).padStart(2, '0')}秒`;

    let stateCls = timer.isPomodoro ? 'mode-pomodoro' : '';
    if (timer.remainSec <= 300) stateCls += ' urgent-danger';
    else if (timer.remainSec <= 900) stateCls += ' urgent-warn';

    timerHtml = `
      <div class="timer-box ${stateCls}">
        <svg class="timer-ring" viewBox="0 0 72 72">
          <circle class="timer-ring-bg" cx="36" cy="36" r="30" />
          <circle class="timer-ring-fg" cx="36" cy="36" r="30"
            stroke-dasharray="${RING_C.toFixed(1)}"
            stroke-dashoffset="${dashOffset.toFixed(1)}" />
        </svg>
        <div class="timer-info">
          <div class="timer-label-row">
            <span class="timer-title">${timer.isPomodoro ? '🍅 ' : '⏳ '}${escapeHtml(timer.label)}</span>
            <span class="timer-target">${escapeHtml(timer.targetText)}</span>
          </div>
          <div class="timer-remain">${remainText}</div>
          <div class="timer-bar-bg"><div class="timer-bar-fg" style="width:${(pct * 100).toFixed(1)}%"></div></div>
        </div>
      </div>
    `;
  } else {
    timerHtml = `
      <div class="timer-box">
        <div class="timer-info">
          <div class="timer-title">✅ 本日の出発予定は完了</div>
          <div class="timer-remain" style="font-size:1.4rem;color:var(--text-muted)">スマホから集中タイマーを開始できます</div>
        </div>
      </div>
    `;
  }

  el.innerHTML = `
    <div class="clock-timer-grid">
      <div>
        <div class="clock-time">${hh}:${mm}<span class="clock-sec">${ss}</span></div>
        <div class="clock-date">${dateHtml}</div>
      </div>
      ${timerHtml}
    </div>
  `;
}

function resolveActiveTimer(now, data) {
  const nowMs = now.getTime();
  // 1. スマホから手動起動中のポモドーロタイマーを優先
  if (data.activeTimer && data.activeTimer.endMs > nowMs) {
    const remainSec = Math.ceil((data.activeTimer.endMs - nowMs) / 1000);
    const totalSec = data.activeTimer.durationSec || remainSec;
    const endD = new Date(data.activeTimer.endMs);
    const endStr = `${String(endD.getHours()).padStart(2, '0')}:${String(endD.getMinutes()).padStart(2, '0')} 終了`;
    return { isPomodoro: true, label: data.activeTimer.label, remainSec, totalSec, targetText: endStr };
  }

  // 2. 次の出発時刻（schedules_master の type=departure）を自動選択
  const deps = data.departures || [];
  for (const dep of deps) {
    const [h, m] = String(dep.time || '').split(':').map(Number);
    if (Number.isNaN(h)) continue;
    const target = new Date(now);
    target.setHours(h, m, 0, 0);
    const diffSec = Math.ceil((target.getTime() - nowMs) / 1000);
    if (diffSec > 0 && diffSec <= 3 * 3600) { // 出発3時間前から表示
      return {
        isPomodoro: false,
        label: `${dep.title}まで`,
        remainSec: diffSec,
        totalSec: Math.max(diffSec, 3600), // 60分基準ゲージ
        targetText: `${dep.time} 出発`
      };
    }
  }
  return null;
}
