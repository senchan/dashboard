export function createMockData() {
  const now = new Date();
  const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (n) => { const d = new Date(now); d.setDate(d.getDate() + n); return fmtDate(d); };
  const hhmmAfter = (mins) => {
    const d = new Date(now.getTime() + mins * 60000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return {
    serverTimeMs: now.getTime(),
    today: addDays(0),
    config: {
      timelineStartHour: 7,
      timelineEndHour: 21,
      refreshSec: 30,
      tickerSpeedSec: 32,
      nightModeStart: '21:30',
      nightModeEnd: '06:00'
    },
    members: [
      { id: 'c1', name: '長女', role: 'child', color: '#FF7043', monthly_goal: 20, show_timeline: true, show_chore: true },
      { id: 'c2', name: '長男', role: 'child', color: '#42A5F5', monthly_goal: 20, show_timeline: true, show_chore: true },
      { id: 'c3', name: '次女', role: 'child', color: '#AB47BC', monthly_goal: 20, show_timeline: true, show_chore: true }
    ],
    choreItems: [
      { chore_id: 'moja_food', label: 'もじゃごはん', icon: '🐶', points: 1 },
      { chore_id: 'table', label: '食器さげ', icon: '🍽️', points: 1 },
      { chore_id: 'bath', label: 'お風呂そうじ', icon: '🛁', points: 2 },
      { chore_id: 'laundry', label: '洗濯たたみ', icon: '👕', points: 1 }
    ],
    departures: [
      { time: hhmmAfter(14), title: '登校出発' }
    ],
    activeTimer: null,
    weather: {
      area: '東部（横浜）',
      weather: '晴のち曇',
      icon: '⛅',
      tempHigh: 14,
      tempLow: 5,
      tempHighDiff: '-1',
      rainProbMax: 20,
      needsUmbrella: false,
      advice: '傘不要・朝晩冷えるので上着を'
    },
    transit: [
      { line: '東急田園都市線', status: 'normal', statusText: '平常運転', detail: '', color: '#00A968' },
      { line: '小田急江ノ島線', status: 'normal', statusText: '平常運転', detail: '', color: '#1E88E5' }
    ],
    timelines: [
      { memberId: 'c1', start: '08:15', end: '15:20', title: '学校', category: 'school' },
      { memberId: 'c1', start: '16:30', end: '18:00', title: '習い事', category: 'lesson' },
      { memberId: 'c2', start: '08:15', end: '14:40', title: '学校', category: 'school' },
      { memberId: 'c2', start: '16:00', end: '17:30', title: '習い事', category: 'lesson' },
      { memberId: 'c3', start: '08:15', end: '14:20', title: '学校', category: 'school' }
    ],
    weekEvents: [
      { date: addDays(0), startTime: '', allDay: true, title: '燃えるゴミの日', color: '#26A69A' },
      { date: addDays(1), startTime: '10:00', allDay: false, title: '家族でお出かけ', color: '#FFA726' },
      { date: addDays(2), startTime: '', allDay: true, title: '体操服・給食袋', color: '#FF7043' },
      { date: addDays(4), startTime: '14:00', allDay: false, title: 'もじゃ トリミング', color: '#AB47BC' }
    ],
    choresSummary: {
      month: addDays(0).slice(0, 7),
      byMember: [
        { memberId: 'c1', name: '長女', color: '#FF7043', goal: 20, monthTotal: 18, todayTotal: 2 },
        { memberId: 'c2', name: '長男', color: '#42A5F5', goal: 20, monthTotal: 14, todayTotal: 1 },
        { memberId: 'c3', name: '次女', color: '#AB47BC', goal: 20, monthTotal: 16, todayTotal: 0 }
      ],
      recent: [
        { logId: 'demo1', date: addDays(0), memberId: 'c1', label: 'もじゃごはん', points: 1 }
      ]
    }
  };
}
