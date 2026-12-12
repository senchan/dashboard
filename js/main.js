import { loadSettings, saveSettings, fetchDashboard, postAction } from './api.js';
import { createMockData } from './mockData.js';
import { renderTicker } from './components/ticker.js';
import { renderClockTimer } from './components/clockTimer.js';
import { renderWeekEvents } from './components/weekEvents.js';
import { renderTimeline } from './components/timeline.js';
import { renderChoresChart } from './components/choresChart.js';
import { renderMobileControls } from './components/mobileControls.js';

const dom = {
  app: document.getElementById('app'),
  ticker: document.getElementById('ticker-bar'),
  clockTimer: document.getElementById('clock-timer-panel'),
  weekEvents: document.getElementById('week-events-panel'),
  timeline: document.getElementById('timeline-panel'),
  chores: document.getElementById('chores-panel'),
  mobileControls: document.getElementById('mobile-controls-panel'),
  statusBtn: document.getElementById('status-btn'),
  modal: document.getElementById('setup-modal'),
  toast: document.getElementById('toast')
};

let settings = loadSettings();
let currentData = null;
let pollTimerId = null;

function applyMode() {
  const mode = settings.mode === 'auto'
    ? (window.innerWidth < 900 ? 'mobile' : 'tv')
    : settings.mode;
  dom.app.classList.toggle('mode-tv', mode === 'tv');
  dom.app.classList.toggle('mode-mobile', mode === 'mobile');
}

function updateNightDim() {
  const cfg = currentData?.config;
  if (!cfg?.nightModeStart || !cfg?.nightModeEnd) return;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = cfg.nightModeStart.split(':').map(Number);
  const [eh, em] = cfg.nightModeEnd.split(':').map(Number);
  const s = sh * 60 + sm;
  const e = eh * 60 + em;
  const isNight = s > e ? (cur >= s || cur < e) : (cur >= s && cur < e);
  document.body.classList.toggle('night-dim', isNight && dom.app.classList.contains('mode-tv'));
}

function renderAll() {
  if (!currentData) return;
  renderTicker(dom.ticker, currentData);
  renderClockTimer(dom.clockTimer, currentData);
  renderWeekEvents(dom.weekEvents, currentData);
  renderTimeline(dom.timeline, currentData);
  renderChoresChart(dom.chores, currentData);
  if (dom.app.classList.contains('mode-mobile')) {
    renderMobileControls(dom.mobileControls, currentData, handleAction);
  }
  updateNightDim();
}

async function syncData() {
  if (settings.demo || !settings.gasUrl) {
    currentData = currentData || createMockData();
    dom.statusBtn.textContent = '● DEMO';
    dom.statusBtn.className = 'status-btn is-demo';
    renderAll();
    return;
  }

  try {
    currentData = await fetchDashboard(settings);
    const t = new Date();
    dom.statusBtn.textContent = `● ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    dom.statusBtn.className = 'status-btn';
    renderAll();
    scheduleNextPoll();
  } catch (err) {
    console.error(err);
    dom.statusBtn.textContent = '● 通信エラー';
    dom.statusBtn.className = 'status-btn is-error';
    // 前回表示を維持したままリトライ
    scheduleNextPoll(15);
  }
}

function scheduleNextPoll(overrideSec) {
  if (pollTimerId) clearTimeout(pollTimerId);
  const sec = overrideSec || currentData?.config?.refreshSec || 30;
  pollTimerId = setTimeout(syncData, sec * 1000);
}

async function handleAction(payload) {
  if (settings.demo) {
    applyDemoAction(payload);
    renderAll();
    showToast('デモ画面に反映しました');
    return;
  }
  try {
    showToast('送信中...');
    currentData = await postAction(settings, payload);
    renderAll();
    showToast('更新しました');
  } catch (err) {
    showToast('エラー: ' + err.message);
  }
}

function applyDemoAction(p) {
  if (p.action === 'addChore') {
    const item = currentData.choreItems.find(i => i.chore_id === p.choreId);
    const mem = currentData.choresSummary.byMember.find(m => m.memberId === p.memberId);
    if (mem && item) { mem.monthTotal += item.points; mem.todayTotal += item.points; }
  } else if (p.action === 'startTimer') {
    const now = Date.now();
    currentData.activeTimer = { label: p.label, startMs: now, endMs: now + p.minutes * 60000, durationSec: p.minutes * 60 };
  } else if (p.action === 'stopTimer') {
    currentData.activeTimer = null;
  } else if (p.action === 'addOverride') {
    currentData.timelines.push({ memberId: p.memberId, start: p.start, end: p.end, title: p.title, category: 'override', isOverride: true });
  }
}

function showToast(msg) {
  dom.toast.textContent = msg;
  dom.toast.classList.remove('hidden');
  setTimeout(() => dom.toast.classList.add('hidden'), 2200);
}

// 設定モーダル制御
function openSetupModal() {
  document.getElementById('cfg-gas-url').value = settings.gasUrl;
  document.getElementById('cfg-token').value = settings.token;
  document.getElementById('cfg-mode').value = settings.mode;
  dom.modal.classList.remove('hidden');
}

dom.statusBtn.onclick = openSetupModal;
document.getElementById('btn-close-modal').onclick = () => dom.modal.classList.add('hidden');
document.getElementById('btn-save-cfg').onclick = () => {
  settings = {
    gasUrl: document.getElementById('cfg-gas-url').value.trim(),
    token: document.getElementById('cfg-token').value.trim(),
    mode: document.getElementById('cfg-mode').value,
    demo: false
  };
  saveSettings(settings);
  dom.modal.classList.add('hidden');
  applyMode();
  syncData();
};
document.getElementById('btn-demo-mode').onclick = () => {
  settings = { ...settings, mode: document.getElementById('cfg-mode').value, demo: true };
  saveSettings(settings);
  currentData = createMockData();
  dom.modal.classList.add('hidden');
  applyMode();
  renderAll();
};

// 起動処理
applyMode();
window.addEventListener('resize', () => { applyMode(); renderAll(); });

// 時計・タイマーは毎秒ローカル更新、タイムスケール現在時刻線は毎分更新
setInterval(() => {
  if (!currentData) return;
  renderClockTimer(dom.clockTimer, currentData);
  if (new Date().getSeconds() === 0) {
    renderTimeline(dom.timeline, currentData);
    updateNightDim();
  }
}, 1000);

if (!settings.gasUrl && !settings.demo) {
  currentData = createMockData();
  renderAll();
  openSetupModal();
} else {
  syncData();
}
