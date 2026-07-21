import { useState, useMemo } from 'react';
import { MEMBERS } from './constants.js';
import { getTheme, getCurrentWeekData, getSubmissionsList, getMember, appendActivity } from './utils.js';
import {
  getBurndownDays,
  memberSubmittedBy,
  shipsLanded,
  cohortMomentumMessage,
  buildStatusEmail,
  getMemberTasks,
  getShipLogs,
  taskWinLine,
} from './reportsUtils.js';
import { Avatar, Tag, ScoreBar } from './components.jsx';

function ShipRoomHero({ store, subsByUser, theme }) {
  const shipped = Object.keys(subsByUser).length;
  const pct = Math.round((shipped / MEMBERS.length) * 100);
  const msg = cohortMomentumMessage(shipped, store.phase, theme.theme);

  return (
    <header
      style={{
        marginBottom: 28,
        padding: '22px 20px',
        borderRadius: 'var(--border-radius-lg)',
        background: `linear-gradient(135deg, ${theme.bg} 0%, var(--color-background-secondary) 100%)`,
        border: `1px solid ${theme.color}33`,
        color: theme.fg,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.85 }}>
        <i className={`ti ${theme.icon}`} />
        Ship Room
      </div>
      <h2 style={{ margin: '8px 0 6px', fontSize: 22, fontWeight: 800, color: 'var(--color-text-primary)' }}>
        You're building with {MEMBERS.length} serious shippers
      </h2>
      <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.5, color: 'var(--color-text-secondary)', maxWidth: 520 }}>
        {msg} This isn't a tracker — it's the crew's shared pulse. Log wins because they're worth showing off.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: 56, height: 56 }}>
          <svg width={56} height={56} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={28} cy={28} r={24} fill="none" stroke="var(--color-border-secondary)" strokeWidth={5} />
            <circle
              cx={28}
              cy={28}
              r={24}
              fill="none"
              stroke={theme.color}
              strokeWidth={5}
              strokeDasharray={`${(pct / 100) * 150.8} 150.8`}
              strokeLinecap="round"
            />
          </svg>
          <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: 'var(--color-text-primary)' }}>
            {pct}%
          </span>
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>{shipped} of {MEMBERS.length} docked</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Week {store.cohortWeekNum} · {theme.theme}</div>
        </div>
      </div>
    </header>
  );
}

function ShipLogFeed({ store, setStore, activeUserId, shareWin }) {
  const member = getMember(activeUserId);
  const theme = getTheme(store.cohortWeekNum);
  const [text, setText] = useState('');
  const logs = getShipLogs(store).sort((a, b) => b.ts - a.ts);

  const post = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const entry = {
      id: `log-${Date.now()}`,
      userId: activeUserId,
      name: member.name,
      initials: member.initials,
      hue: member.hue,
      fg: member.fg,
      text: text.trim(),
      ts: Date.now(),
    };
    setStore((prev) => {
      const weekKey = prev.currentWeek;
      const root = { ...(prev.shipLogs || {}) };
      root[weekKey] = [entry, ...(root[weekKey] || [])];
      const next = { ...prev, shipLogs: root };
            return next;
    });
    setText('');
  };

  return (
    <section style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 15, margin: '0 0 4px' }}>Ship log</h3>
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: '0 0 12px' }}>
        Voluntary updates — what did you move forward today? Your crew sees this, not your manager.
      </p>
      <form onSubmit={post} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Shipped the onboarding flow, fixed auth, got demo ready…"
          style={{ flex: 1, padding: '10px 12px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-primary)', fontSize: 13 }}
        />
        <button type="submit" style={{ padding: '10px 16px', border: 'none', borderRadius: 'var(--border-radius-md)', background: theme.color, color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 13, whiteSpace: 'nowrap' }}>
          Post to crew
        </button>
      </form>
      {shareWin && (
        <div style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 'var(--border-radius-md)', background: '#EAF3DE', border: '1px solid #97C459', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ flex: 1, color: '#27500A' }}>{shareWin}</span>
          <button type="button" onClick={() => { navigator.clipboard.writeText(shareWin); }} style={{ padding: '4px 10px', borderRadius: 99, border: '1px solid #97C459', background: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 600, color: '#27500A' }}>
            Copy share line
          </button>
        </div>
      )}
      {logs.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>Be the first voice in the harbor. Even small wins count.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {logs.slice(0, 12).map((l) => (
            <div key={l.id} style={{ display: 'flex', gap: 10, padding: 12, borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', border: '1px solid var(--color-border-secondary)' }}>
              <Avatar member={l} size={32} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{l.name} <span style={{ fontWeight: 400, color: 'var(--color-text-secondary)' }}>· {formatRelative(l.ts)}</span></div>
                <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.45 }}>{l.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function formatRelative(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

function MomentumChart({ store, subsByUser }) {
  const days = getBurndownDays(store.submitDeadline);
  const landed = shipsLanded(subsByUser, days);
  const max = MEMBERS.length;
  const chartH = 120;
  const chartW = 280;

  const points = landed
    .map((n, i) => {
      const x = (i / (days.length - 1 || 1)) * chartW;
      const y = chartH - (n / max) * chartH;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <section style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 15, margin: '0 0 4px' }}>Harbor momentum</h3>
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: '0 0 14px' }}>
        Ships landing Mon→Thu — watch the crew come in together, not who's "behind"
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 280px' }}>
          <svg width={chartW + 40} height={chartH + 36} style={{ overflow: 'visible' }}>
            {[0, 2, 4, 6, 8].map((n) => {
              const y = chartH - (n / max) * chartH + 4;
              return (
                <g key={n}>
                  <line x1={32} y1={y} x2={32 + chartW} y2={y} stroke="var(--color-border-secondary)" strokeDasharray="4" />
                  <text x={28} y={y + 4} textAnchor="end" fontSize={10} fill="var(--color-text-secondary)">{n}</text>
                </g>
              );
            })}
            <polyline points={points.split(' ').map((p) => { const [x, y] = p.split(','); return `${Number(x) + 32},${Number(y) + 4}`; }).join(' ')} fill="none" stroke="#1D9E75" strokeWidth={2.5} />
            {landed.map((n, i) => {
              const x = 32 + (i / (days.length - 1 || 1)) * chartW;
              const y = 4 + chartH - (n / max) * chartH;
              return <circle key={i} cx={x} cy={y} r={4} fill="#1D9E75" />;
            })}
            {days.map((d, i) => (
              <text key={d.label} x={32 + (i / (days.length - 1 || 1)) * chartW} y={chartH + 28} textAnchor="middle" fontSize={11} fill="var(--color-text-secondary)">{d.label}</text>
            ))}
          </svg>
          <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 4 }}>Cumulative ships in the harbor</div>
        </div>

        <div style={{ flex: '2 1 360px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Builder</th>
                {days.map((d) => (
                  <th key={d.label} style={{ padding: '6px 8px', color: 'var(--color-text-secondary)', fontWeight: 500, textAlign: 'center', minWidth: 44 }}>{d.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MEMBERS.map((m) => {
                const sub = subsByUser[m.id];
                const shipped = !!sub;
                return (
                  <tr key={m.id} style={{ opacity: shipped ? 1 : 0.85 }}>
                    <td style={{ padding: '6px 8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Avatar member={m} size={22} />
                        <span style={{ whiteSpace: 'nowrap', fontWeight: shipped ? 600 : 400 }}>{m.name.split(' ')[0]}</span>
                        {shipped && <span style={{ fontSize: 10 }}>🚀</span>}
                      </div>
                    </td>
                    {days.map((day) => {
                      const byEnd = memberSubmittedBy(sub, day.endTs);
                      const onDay = sub?.submittedAt && new Date(sub.submittedAt).toDateString() === day.date.toDateString();
                      return (
                        <td key={day.label} style={{ padding: 4, textAlign: 'center' }}>
                          <span
                            title={byEnd ? (onDay ? 'Docked this day' : 'Already in harbor') : 'Still building — your week'}
                            style={{
                              display: 'inline-block',
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              background: byEnd ? (onDay ? m.hue : '#EAF3DE') : 'transparent',
                              border: byEnd ? `1px solid ${onDay ? m.hue : '#97C459'}` : '1px dashed var(--color-border-tertiary)',
                              lineHeight: '26px',
                              fontSize: onDay ? 14 : 12,
                              color: onDay ? m.fg : byEnd ? '#27500A' : 'var(--color-border-tertiary)',
                            }}
                          >
                            {byEnd ? (onDay ? '✓' : '·') : '·'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function BuildList({ store, setStore, activeUserId, search, onWin }) {
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week);
  const sub = subs.find((s) => s.userId === activeUserId);
  const member = getMember(activeUserId);
  const tasks = getMemberTasks(store, activeUserId).filter((t) => !search || t.text.toLowerCase().includes(search.toLowerCase()));
  const [newTask, setNewTask] = useState('');

  const updateTasks = (nextTasks) => {
    setStore((prev) => {
      const weekKey = prev.currentWeek;
      const tasksRoot = { ...(prev.tasks || {}) };
      const weekTasks = { ...(tasksRoot[weekKey] || {}) };
      weekTasks[activeUserId] = nextTasks;
      tasksRoot[weekKey] = weekTasks;
      const next = { ...prev, tasks: tasksRoot };
            return next;
    });
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    updateTasks([...getMemberTasks(store, activeUserId), { id: `t-${Date.now()}`, text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const remove = (id) => {
    updateTasks(getMemberTasks(store, activeUserId).filter((t) => t.id !== id));
  };

  const toggle = (id, taskText, wasDone) => {
    if (!wasDone) onWin?.(taskWinLine(taskText));
    setStore((prev) => {
      const weekKey = prev.currentWeek;
      const tasksRoot = { ...(prev.tasks || {}) };
      const weekTasks = { ...(tasksRoot[weekKey] || {}) };
      const current = weekTasks[activeUserId] || [];
      weekTasks[activeUserId] = current.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      tasksRoot[weekKey] = weekTasks;
      let next = { ...prev, tasks: tasksRoot };
      if (!wasDone) {
        next = appendActivity(next, { type: 'task_completed', actorId: activeUserId, itemId: id, itemTitle: taskText });
      }
      return next;
    });
  };

  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const progress = total ? Math.round((done / total) * 100) : 0;

  return (
    <section style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 15, margin: '0 0 4px' }}>Personal scratchpad</h3>
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: '0 0 12px' }}>
        Local to this browser for {member.name} — shared cohort work lives under Projects.
        {sub ? ` · shipping "${sub.title}"` : ' · sketch your ship on the Board when ready'}
        {total > 0 && ` · ${progress}% of your list cleared`}
      </p>
      {total > 0 && (
        <div style={{ height: 4, background: 'var(--color-border-secondary)', borderRadius: 99, marginBottom: 14, overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: theme.color, borderRadius: 99, transition: 'width 0.35s ease' }} />
        </div>
      )}
      <form onSubmit={addTask} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="What are you knocking out next?"
          style={{ flex: 1, padding: '8px 10px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', fontSize: 13 }}
        />
        <button type="submit" style={{ padding: '8px 14px', border: 'none', borderRadius: 'var(--border-radius-md)', background: theme.color, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Add</button>
      </form>
      {tasks.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>No tasks yet — chunk your ship into wins you'll want to check off.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {tasks.map((t) => (
            <li key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--color-border-secondary)' }}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id, t.text, t.done)} style={{ width: 16, height: 16, cursor: 'pointer', accentColor: theme.color }} />
              <span style={{ flex: 1, fontSize: 13, textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--color-text-secondary)' : 'var(--color-text-primary)' }}>{t.text}</span>
              <button type="button" onClick={() => remove(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', padding: 4 }} aria-label="Delete">
                <i className="ti ti-trash" style={{ fontSize: 14 }} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 8 }}>Crew build lists (opt-in visibility)</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {MEMBERS.map((m) => {
            const mTasks = getMemberTasks(store, m.id);
            const mSub = subs.find((s) => s.userId === m.id);
            if (!mTasks.length) return null;
            const mDone = mTasks.filter((t) => t.done).length;
            return (
              <div key={m.id} style={{ padding: 10, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)', fontSize: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Avatar member={m} size={22} />
                  <span style={{ fontWeight: 600 }}>{m.name}</span>
                  {mSub && <Tag bg={theme.bg} color={theme.fg}>{mSub.title}</Tag>}
                  <span style={{ color: 'var(--color-text-secondary)', marginLeft: 'auto' }}>{mDone}/{mTasks.length} wins</span>
                </div>
                {mTasks.slice(0, 3).map((t) => (
                  <div key={t.id} style={{ paddingLeft: 30, color: t.done ? 'var(--color-text-secondary)' : 'inherit' }}>{t.done ? '✓' : '○'} {t.text}</div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CrewDispatch({ store }) {
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week).sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  const submittedIds = new Set(subs.map((s) => s.userId));
  const stillBuilding = MEMBERS.filter((m) => !submittedIds.has(m.id));
  const body = useMemo(() => buildStatusEmail(store), [store]);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(body).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <section>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h3 style={{ fontSize: 15, margin: 0 }}>Crew dispatch</h3>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: '4px 0 0' }}>A hype email you'd actually want in your inbox — copy and share in Discord</p>
        </div>
        <button type="button" onClick={copy} style={{ padding: '8px 14px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
          {copied ? 'Copied — go share it' : 'Copy dispatch'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10, marginBottom: 16 }}>
        <div style={{ padding: 12, borderRadius: 'var(--border-radius-md)', background: '#EAF3DE', border: '1px solid #97C459' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#27500A' }}>{subs.length}</div>
          <div style={{ fontSize: 11, color: '#27500A' }}>Docked</div>
        </div>
        <div style={{ padding: 12, borderRadius: 'var(--border-radius-md)', background: '#EEEDFE', border: '1px solid #AFA9EC' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#3C3489' }}>{stillBuilding.length}</div>
          <div style={{ fontSize: 11, color: '#3C3489' }}>Still building</div>
        </div>
        <div style={{ padding: 12, borderRadius: 'var(--border-radius-md)', background: '#FAEEDA', border: '1px solid #FAC775' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#633806' }}>{subs.filter((s) => s.avgRating > 0).length || '—'}</div>
          <div style={{ fontSize: 11, color: '#633806' }}>Celebrated</div>
        </div>
      </div>

      {subs.some((s) => s.avgRating > 0) && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Standouts</div>
          {subs.filter((s) => s.avgRating > 0).slice(0, 3).map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontWeight: 700, width: 20 }}>{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{s.title}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{s.name}</div>
                <ScoreBar value={s.avgRating} />
              </div>
              <span style={{ fontWeight: 700, color: s.avgRating > 8 ? '#1D9E75' : s.avgRating >= 5 ? '#EF9F27' : '#D85A30' }}>{s.avgRating}</span>
            </div>
          ))}
        </div>
      )}

      <pre style={{ margin: 0, padding: 16, borderRadius: 'var(--border-radius-lg)', background: 'var(--color-background-secondary)', border: '1px solid var(--color-border-secondary)', fontSize: 12, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: 'var(--color-text-primary)', fontFamily: 'var(--font-sans)', maxHeight: 360, overflow: 'auto' }}>
        {body}
      </pre>
    </section>
  );
}

export default function ReportsView({ store, setStore, activeUserId, search }) {
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week);
  const subsByUser = Object.fromEntries(subs.map((s) => [s.userId, s]));
  const [shareWin, setShareWin] = useState('');

  return (
    <div style={{ padding: 16, flex: 1, overflow: 'auto', paddingBottom: 80 }}>
      <ShipRoomHero store={store} subsByUser={subsByUser} theme={theme} />
      <ShipLogFeed store={store} setStore={setStore} activeUserId={activeUserId} shareWin={shareWin} />
      <MomentumChart store={store} subsByUser={subsByUser} />
      <BuildList store={store} setStore={setStore} activeUserId={activeUserId} search={search} onWin={setShareWin} />
      <CrewDispatch store={store} />
    </div>
  );
}
