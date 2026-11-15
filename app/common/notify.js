// 每日提醒：用 plus.push 本地通知实现（离线可用）。
// 策略：App 启动 / 设置变更时清掉旧计划，按下一个触发点重新排程。

const SET_KEY = 'rem_settings'; // { enabled: bool, times: ['21:00'] }

export function getSettings() {
  try {
    const s = uni.getStorageSync(SET_KEY);
    if (s && typeof s.enabled === 'boolean') return s;
  } catch (e) {}
  return { enabled: false, times: ['21:00'] };
}

export function saveSettings(s) {
  uni.setStorageSync(SET_KEY, s);
  refreshReminders();
}

function clearPending() {
  // eslint-disable-next-line
  try {
    const list = plus.push.getAllMessage();
    (list || []).forEach((m) => { try { plus.push.remove(m); } catch (e) {} });
  } catch (e) {}
}

function scheduleFor(hhmm) {
  // eslint-disable-next-line
  const [h, m] = hhmm.split(':').map(Number);
  const now = new Date();
  const next = new Date();
  next.setHours(h, m, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  const delaySec = Math.round((next - now) / 1000);
  plus.push.createMessage('记下今天的心情和故事吧～', 'diary_remind_' + hhmm, {
    title: '该写日记啦',
    delay: delaySec,
    sound: 'system'
  });
}

export function refreshReminders() {
  // eslint-disable-next-line
  if (typeof plus === 'undefined') return; // 非App环境跳过
  clearPending();
  const s = getSettings();
  if (!s.enabled) return;
  (s.times || []).forEach(scheduleFor);
}
