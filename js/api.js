const STORAGE_KEY = 'family_dashboard_settings_v1';

export function loadSettings() {
  const params = new URLSearchParams(location.search);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) {}

  // URLパラメータが渡されたら上書き保存（初回セットアップ用）
  if (params.get('gas')) saved.gasUrl = params.get('gas');
  if (params.get('token')) saved.token = params.get('token');
  if (params.get('mode')) saved.mode = params.get('mode');
  if (params.get('gas') || params.get('token')) {
    saveSettings(saved);
  }

  return {
    gasUrl: saved.gasUrl || '',
    token: saved.token || '',
    mode: saved.mode || 'auto',
    demo: saved.demo || false
  };
}

export function saveSettings(cfg) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export async function fetchDashboard(settings) {
  const url = `${settings.gasUrl}?token=${encodeURIComponent(settings.token)}&_t=${Date.now()}`;
  const res = await fetch(url, { method: 'GET', redirect: 'follow' });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || '取得エラー');
  return json.data;
}

export async function postAction(settings, payload) {
  // CORSプリフライト回避のため text/plain で送信
  const res = await fetch(settings.gasUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, token: settings.token }),
    redirect: 'follow'
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || '更新エラー');
  return json.data;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
