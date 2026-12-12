import { escapeHtml } from '../api.js';

let activeTab = 'chore';
let selectedMemberId = null;

export function renderMobileControls(el, data, onAction) {
  const members = (data.members || []).filter(m => m.show_chore === true || String(m.show_chore).toLowerCase() === 'true');
  if (!selectedMemberId && members.length) selectedMemberId = members[0].id;

  const memberChips = members.map(m => `
    <button class="member-chip ${m.id === selectedMemberId ? 'selected' : ''}"
            data-member="${escapeHtml(m.id)}"
            style="--chip-color:${escapeHtml(m.color)}">${escapeHtml(m.name)}</button>
  `).join('');

  let contentHtml = '';
  if (activeTab === 'chore') {
    const items = (data.choreItems || []).map(item => `
      <button class="chore-action-btn" data-chore="${escapeHtml(item.chore_id)}">
        <span>${escapeHtml(item.icon || '✨')}</span>
        <span>${escapeHtml(item.label)} (+${item.points})</span>
      </button>
    `).join('');

    const recent = (data.choresSummary?.recent || []).slice(0, 3).map(r => {
      const mem = members.find(m => m.id === r.memberId);
      return `
        <div class="recent-log-row">
          <span>${escapeHtml(r.date.slice(5))} ${escapeHtml(mem?.name || r.memberId)}：${escapeHtml(r.label)} (+${r.points})</span>
          <button class="btn-undo" data-undo="${escapeHtml(r.logId)}">取消</button>
        </div>
      `;
    }).join('');

    contentHtml = `
      <div class="ctrl-section">
        <div class="member-chips">${memberChips}</div>
        <div class="chore-btn-grid">${items}</div>
        <div>${recent}</div>
      </div>
    `;
  } else if (activeTab === 'timer') {
    contentHtml = `
      <div class="ctrl-section">
        <input id="ctrl-timer-label" class="ctrl-input" placeholder="ラベル（例：宿題・お片付け）" value="集中タイム" />
        <div class="timer-preset-grid">
          <button class="btn-secondary" data-timer-min="5">5分</button>
          <button class="btn-secondary" data-timer-min="15">15分</button>
          <button class="btn-secondary" data-timer-min="25">25分</button>
        </div>
        <button class="btn-primary" style="background:#ef4444;color:#fff" data-timer-stop="1">稼働中タイマーを停止</button>
      </div>
    `;
  } else {
    contentHtml = `
      <div class="ctrl-section">
        <div class="member-chips">${memberChips}</div>
        <input id="ctrl-ov-title" class="ctrl-input" placeholder="予定名（例：短縮下校・病院）" />
        <div class="ctrl-form-row">
          <input id="ctrl-ov-start" class="ctrl-input" type="time" value="13:30" />
          <input id="ctrl-ov-end" class="ctrl-input" type="time" value="15:00" />
        </div>
        <button id="ctrl-ov-submit" class="btn-primary">今日のタイムスケールに追加</button>
      </div>
    `;
  }

  el.innerHTML = `
    <div class="ctrl-tabs">
      <button class="ctrl-tab ${activeTab === 'chore' ? 'active' : ''}" data-tab="chore">⭐ お手伝い</button>
      <button class="ctrl-tab ${activeTab === 'timer' ? 'active' : ''}" data-tab="timer">🍅 タイマー</button>
      <button class="ctrl-tab ${activeTab === 'override' ? 'active' : ''}" data-tab="override">📝 臨時予定</button>
    </div>
    <div class="panel-body">${contentHtml}</div>
  `;

  // イベント紐付け
  el.querySelectorAll('[data-tab]').forEach(btn => {
    btn.onclick = () => { activeTab = btn.dataset.tab; renderMobileControls(el, data, onAction); };
  });
  el.querySelectorAll('[data-member]').forEach(btn => {
    btn.onclick = () => { selectedMemberId = btn.dataset.member; renderMobileControls(el, data, onAction); };
  });
  el.querySelectorAll('[data-chore]').forEach(btn => {
    btn.onclick = () => onAction({ action: 'addChore', memberId: selectedMemberId, choreId: btn.dataset.chore });
  });
  el.querySelectorAll('[data-undo]').forEach(btn => {
    btn.onclick = () => onAction({ action: 'undoChore', logId: btn.dataset.undo });
  });
  el.querySelectorAll('[data-timer-min]').forEach(btn => {
    btn.onclick = () => {
      const label = el.querySelector('#ctrl-timer-label')?.value || '集中タイム';
      onAction({ action: 'startTimer', label, minutes: Number(btn.dataset.timerMin) });
    };
  });
  const stopBtn = el.querySelector('[data-timer-stop]');
  if (stopBtn) stopBtn.onclick = () => onAction({ action: 'stopTimer' });

  const ovBtn = el.querySelector('#ctrl-ov-submit');
  if (ovBtn) {
    ovBtn.onclick = () => {
      const title = el.querySelector('#ctrl-ov-title').value.trim();
      const start = el.querySelector('#ctrl-ov-start').value;
      const end = el.querySelector('#ctrl-ov-end').value;
      if (!title || !start || !end) return;
      onAction({ action: 'addOverride', memberId: selectedMemberId, title, start, end });
    };
  }
}
