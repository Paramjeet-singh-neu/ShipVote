import { MEMBERS } from './constants.js';
import { getCurrentWeekData, getSubmissionsList, getTheme } from './utils.js';

export function getBurndownDays(submitDeadline) {
  const thu = new Date(submitDeadline);
  const day = thu.getDay();
  const monday = new Date(thu);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(thu.getDate() - ((day + 6) % 7));
  const labels = ['Mon', 'Tue', 'Wed', 'Thu'];
  return labels.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    return { label, date: d, endTs: end.getTime() };
  });
}

export function memberSubmittedBy(sub, endTs) {
  return sub?.submittedAt && sub.submittedAt <= endTs;
}

export function burndownRemaining(subsByUser, days) {
  return days.map((day) => {
    const submitted = MEMBERS.filter((m) => memberSubmittedBy(subsByUser[m.id], day.endTs)).length;
    return MEMBERS.length - submitted;
  });
}

export function shipsLanded(subsByUser, days) {
  return days.map((day) => MEMBERS.filter((m) => memberSubmittedBy(subsByUser[m.id], day.endTs)).length);
}

export function cohortMomentumMessage(shippedCount, phase, themeName) {
  const pct = Math.round((shippedCount / MEMBERS.length) * 100);
  if (shippedCount === MEMBERS.length) return `Full crew shipped for ${themeName}. Legendary week.`;
  if (pct >= 75) return `${pct}% of the cohort is in the harbor. The energy is real.`;
  if (pct >= 50) return `Half the crew has docked — momentum is building for ${themeName}.`;
  if (shippedCount > 0) return `${shippedCount} builders already shipped. Your update belongs in the feed.`;
  if (phase === 'voting') return 'Build week is done — time to celebrate what landed.';
  return `Week ${themeName}: log a win, check a task, ship something worth showing Friday.`;
}

export function taskWinLine(text) {
  const clean = text.replace(/\.$/, '').trim();
  return `✓ Shipped: ${clean} — Cohort 1, Week in progress`;
}

export function getShipLogs(store, weekKey = store.currentWeek) {
  return store.shipLogs?.[weekKey] || [];
}

export function getMemberShipLogs(store, userId) {
  return getShipLogs(store).filter((l) => l.userId === userId);
}

export function buildStatusEmail(store) {
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week).sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  const submittedIds = new Set(subs.map((s) => s.userId));
  const shipped = subs.map((s) => ({ name: s.name, title: s.title, score: s.avgRating || 0 }));
  const building = MEMBERS.filter((m) => !submittedIds.has(m.id)).map((m) => m.name);
  const deadline = new Date(store.submitDeadline).toLocaleString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const lines = [
    `Subject: Cohort 1 dispatch · Week ${store.cohortWeekNum} · ${theme.theme}`,
    '',
    `Hey crew — here's what the harbor looks like before Friday.`,
    '',
    `${store.currentWeek} · ${phaseLine(store.phase)}`,
    `This week: ${theme.theme}`,
    theme.desc,
    '',
    '🚀 Landed this week',
  ];

  if (shipped.length) {
    subs.forEach((s, i) => {
      const score = (s.avgRating || 0) > 0 ? ` · ${s.avgRating}/10` : '';
      const live = s.demo_url ? `\n   Live: ${s.demo_url}` : '';
      const pr = s.links?.pr ? `\n   PR: ${s.links.pr}` : '';
      lines.push(`${i + 1}. ${s.name} — "${s.title}"${score}${live}${pr}`);
    });
  } else {
    lines.push('First ship hasn\'t docked yet — be the one who sets the tone.');
  }

  lines.push('', '🔨 Still building (no pressure — just hype)');
  if (building.length) building.forEach((n) => lines.push(`• ${n}`));
  else lines.push('Everyone\'s in. Full send.');

  if (subs.some((s) => (s.avgRating || 0) > 0)) {
    lines.push('', '⭐ Standouts so far');
    subs
      .filter((s) => s.avgRating > 0)
      .slice(0, 5)
      .forEach((s, i) => lines.push(`${i + 1}. ${s.title} — ${s.avgRating}/10 (${s.name})`));
  }

  const logs = getShipLogs(store).slice(-5);
  if (logs.length) {
    lines.push('', '💬 Recent ship logs');
    logs.forEach((l) => lines.push(`• ${l.name}: ${l.text}`));
  }

  lines.push(
    '',
    `Dock by: ${deadline}`,
    store.phase === 'submit' ? 'Your move: post a ship log or submit on the Board when you\'re proud of it.' : '',
    store.phase === 'voting' ? 'Your move: rate builds in Feedback — lift the work you loved.' : '',
    'See you on the Friday Demo call.',
    '',
    '— The crew · ShipVote',
  );

  return lines.filter(Boolean).join('\n');
}

function phaseLine(phase) {
  if (phase === 'submit') return 'Build week';
  if (phase === 'voting') return 'Voting open';
  return 'Week wrapped';
}

export function getMemberTasks(store, userId) {
  const weekTasks = store.tasks?.[store.currentWeek] || {};
  return weekTasks[userId] || [];
}
