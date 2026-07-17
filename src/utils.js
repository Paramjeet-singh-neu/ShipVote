import { MEMBERS, WEEK_THEMES, SCHEDULE_OPTIONS, STORE_KEY } from './constants.js';

export function getMember(id) {
  return MEMBERS.find((m) => m.id === id);
}

export function getTheme(cohortWeekNum) {
  return WEEK_THEMES.find((t) => t.weekNum === cohortWeekNum) || WEEK_THEMES[0];
}

export function getISOWeekString(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function setEndOfDay(date, hours = 23, minutes = 59) {
  const d = new Date(date);
  d.setHours(hours, minutes, 59, 999);
  return d.getTime();
}

function nextWeekday(from, targetDay, hour = 23, minute = 59) {
  const d = new Date(from);
  const current = d.getDay();
  let diff = targetDay - current;
  if (diff <= 0) diff += 7;
  d.setDate(d.getDate() + diff);
  return setEndOfDay(d, hour, minute);
}

export function calcDeadlines(scheduleLabel, from = new Date()) {
  const opt =
    SCHEDULE_OPTIONS.find((s) => s.label === scheduleLabel) || SCHEDULE_OPTIONS[0];
  return {
    submitDeadline: nextWeekday(from, opt.submitDay),
    voteDeadline: nextWeekday(from, opt.voteDay),
  };
}

export function createDefaultStore() {
  const schedule = SCHEDULE_OPTIONS[0];
  const { submitDeadline, voteDeadline } = calcDeadlines(schedule.label);
  const currentWeek = getISOWeekString();
  const theme = getTheme(1);
  return {
    currentWeek,
    cohortWeekNum: 1,
    phase: 'submit',
    submitDeadline,
    voteDeadline,
    schedule: { label: schedule.label },
    weeks: {
      [currentWeek]: {
        submissions: {},
        label: theme.label,
        themeWeek: 1,
        theme: theme.theme,
      },
    },
    allTime: {},
    announcements: [
      { id: 'a1', type: 'info', text: 'Cohort entry: open a PR and deploy a live URL — both required when you dock your ship on the Board.' },
      { id: 'a2', type: 'reminder', text: 'Friday voting call at 3pm ET on Zoom. Link in Discord.' },
    ],
    emailLog: [],
    memberProfiles: {},
    aiTips: {},
    tasks: {},
    shipLogs: {},
    commitments: {},
    activityFeed: {},
    kudos: {},
    brainBreak: {},
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return ensureWeek(parsed);
    }
  } catch {
    /* ignore */
  }
  return createDefaultStore();
}

function ensureWeek(store) {
  if (!store.weeks[store.currentWeek]) {
    const theme = getTheme(store.cohortWeekNum);
    store.weeks[store.currentWeek] = {
      submissions: {},
      label: theme.label,
      themeWeek: store.cohortWeekNum,
      theme: theme.theme,
    };
  }
  if (!store.aiTips) store.aiTips = {};
  if (!store.tasks) store.tasks = {};
  if (!store.shipLogs) store.shipLogs = {};
  if (!store.commitments) store.commitments = {};
  if (!store.activityFeed) store.activityFeed = {};
  if (!store.kudos) store.kudos = {};
  if (!store.brainBreak) store.brainBreak = {};
  return store;
}

export function saveStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

export function getCurrentWeekData(store) {
  return store.weeks[store.currentWeek] || { submissions: {}, label: '', theme: '' };
}

export function getSubmissionsList(weekData) {
  return Object.values(weekData.submissions || {});
}

export function avgRating(sub) {
  if (!sub.ratings?.length) return 0;
  const sum = sub.ratings.reduce((a, r) => a + r.rating, 0);
  return Math.round((sum / sub.ratings.length) * 10) / 10;
}

/** One rating per userId; replaces prior vote and comment from same voter. */
export function applyUserRating(sub, userId, rating, { name, initials, hue, fg, text }) {
  const ratings = [...(sub.ratings || [])];
  const idx = ratings.findIndex((r) => r.userId === userId);
  if (idx >= 0) ratings[idx] = { userId, rating };
  else ratings.push({ userId, rating });

  const comments = (sub.comments || []).filter((c) => c.from !== name);
  comments.push({ from: name, initials, hue, fg, text: text || '', rating, ts: Date.now() });

  const next = { ...sub, ratings, comments };
  next.avgRating = avgRating(next);
  next.votes = ratings.length;
  return next;
}

export function getCohortAvgDisplay(phase, subs) {
  if (phase === 'submit') return 'N/A until voting';
  const rated = subs.filter((s) => (s.avgRating || 0) > 0);
  if (!rated.length) return '—';
  const avg = rated.reduce((a, s) => a + s.avgRating, 0) / rated.length;
  return avg.toFixed(1);
}

export function parseAiJson(raw) {
  const cleaned = raw.replace(/```json?|```/gi, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Invalid AI JSON');
  }
}

export function hasUserRated(sub, userId) {
  return sub.ratings?.some((r) => r.userId === userId);
}

export function getUserRating(sub, userId) {
  return sub.ratings?.find((r) => r.userId === userId);
}

export function mergeProfile(member, profiles) {
  return { ...member, ...(profiles[member.id] || {}) };
}

export function socialUrl(field, value) {
  if (!value) return null;
  if (value.startsWith('http')) return value;
  const map = {
    github: `https://github.com/${value.replace(/^@/, '')}`,
    linkedin: value.includes('/') ? `https://${value.replace(/^https?:\/\//, '')}` : `https://linkedin.com/in/${value}`,
    twitter: value.includes('/') ? `https://${value.replace(/^https?:\/\//, '')}` : `https://x.com/${value.replace(/^@/, '')}`,
    website: value.startsWith('http') ? value : `https://${value}`,
    email: `mailto:${value}`,
  };
  return map[field] || value;
}

export function scoreColor(avg) {
  if (avg > 8) return '#1D9E75';
  if (avg >= 5) return '#EF9F27';
  return '#D85A30';
}

export function formatDeadline(ts) {
  return new Date(ts).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getApiKey() {
  return localStorage.getItem('shipvote_api_key') || '';
}

export async function callClaude(prompt, maxTokens = 1000) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('No API key');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  const text = data.content?.find((c) => c.type === 'text')?.text || '';
  return text.trim();
}

export function aggregateAllTime(store, weekKey) {
  const week = store.weeks[weekKey];
  if (!week) return store;
  const next = { ...store, allTime: { ...store.allTime } };
  Object.values(week.submissions).forEach((sub) => {
    const existing = next.allTime[sub.userId] || {
      userId: sub.userId,
      name: sub.name,
      initials: sub.initials,
      hue: sub.hue,
      fg: sub.fg,
      ratings: [],
      weeks: 0,
      avg: 0,
    };
    existing.ratings = [...existing.ratings, ...(sub.ratings || []).map((r) => r.rating)];
    existing.weeks += 1;
    existing.avg =
      existing.ratings.length > 0
        ? Math.round((existing.ratings.reduce((a, b) => a + b, 0) / existing.ratings.length) * 10) / 10
        : 0;
    existing.name = sub.name;
    existing.initials = sub.initials;
    existing.hue = sub.hue;
    existing.fg = sub.fg;
    next.allTime[sub.userId] = existing;
  });
  return next;
}

export function openVoting(store) {
  return { ...store, phase: 'voting' };
}

export function closeVoting(store) {
  return aggregateAllTime({ ...store, phase: 'closed' }, store.currentWeek);
}

export function formatRelative(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export function getWeekCommitments(store, weekKey = store.currentWeek) {
  return store.commitments?.[weekKey] || {};
}

export function setCommitment(store, userId, text) {
  const weekKey = store.currentWeek;
  const root = { ...(store.commitments || {}) };
  const wk = { ...(root[weekKey] || {}) };
  wk[userId] = { text, updatedAt: Date.now() };
  root[weekKey] = wk;
  return { ...store, commitments: root };
}

export function getWeekActivity(store, weekKey = store.currentWeek) {
  return store.activityFeed?.[weekKey] || [];
}

export function appendActivity(store, entry) {
  const weekKey = store.currentWeek;
  const root = { ...(store.activityFeed || {}) };
  const id = `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  root[weekKey] = [{ id, createdAt: Date.now(), ...entry }, ...(root[weekKey] || [])];
  return { ...store, activityFeed: root };
}

export function getWeekKudos(store, weekKey = store.currentWeek) {
  return store.kudos?.[weekKey] || {};
}

/** Toggle one reaction (fire/clap/rocket) by a member on a target; stores actor IDs so counts derive from arrays. */
export function toggleKudo(store, targetId, kudoKey, userId) {
  const weekKey = store.currentWeek;
  const root = { ...(store.kudos || {}) };
  const wk = { ...(root[weekKey] || {}) };
  const target = { ...(wk[targetId] || {}) };
  const list = [...(target[kudoKey] || [])];
  const idx = list.findIndex((r) => r.userId === userId);
  if (idx >= 0) list.splice(idx, 1);
  else list.push({ userId, createdAt: Date.now() });
  target[kudoKey] = list;
  wk[targetId] = target;
  root[weekKey] = wk;
  return { ...store, kudos: root };
}

export function countNewSince(store, sinceTs) {
  if (!sinceTs) return { ships: 0, kudos: 0 };
  const feed = getWeekActivity(store);
  const ships = feed.filter((e) => e.type === 'submission' && e.createdAt > sinceTs).length;
  const kudosWk = getWeekKudos(store);
  let kudos = 0;
  Object.values(kudosWk).forEach((target) => {
    Object.values(target).forEach((list) => {
      (list || []).forEach((r) => {
        if (r.createdAt > sinceTs) kudos += 1;
      });
    });
  });
  return { ships, kudos };
}

export function startNextWeek(store) {
  const cohortWeekNum = Math.min(store.cohortWeekNum + 1, 6);
  const theme = getTheme(cohortWeekNum);
  const now = new Date();
  const d = new Date(now);
  d.setDate(d.getDate() + 7);
  const currentWeek = getISOWeekString(d);
  const { submitDeadline, voteDeadline } = calcDeadlines(store.schedule.label, now);
  const weekEntry = {
    submissions: {},
    label: theme.label,
    themeWeek: cohortWeekNum,
    theme: theme.theme,
  };
  return {
    ...store,
    cohortWeekNum,
    currentWeek,
    phase: 'submit',
    submitDeadline,
    voteDeadline,
    weeks: { ...store.weeks, [currentWeek]: weekEntry },
  };
}
