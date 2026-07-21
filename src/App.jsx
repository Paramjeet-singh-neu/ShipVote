import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MEMBERS,
  WEEK_THEMES,
  PHASE_COLORS,
  SCHEDULE_OPTIONS,
  ACTIVE_USER_KEY,
  API_KEY_STORAGE,
  LAST_SEEN_KEY,
  TECH_FACTS,
  TECH_ENCOURAGEMENTS,
  DAILY_PUZZLES,
} from './constants.js';
import {
  loadStore,
  saveStore,
  applyUserRating,
  getCohortAvgDisplay,
  parseAiJson,
  getTheme,
  getCurrentWeekData,
  getSubmissionsList,
  avgRating,
  hasUserRated,
  getUserRating,
  mergeProfile,
  scoreColor,
  formatDeadline,
  callClaude,
  openVoting,
  closeVoting,
  startNextWeek,
  calcDeadlines,
  getMember,
  getWeekCommitments,
  setCommitment,
  getWeekActivity,
  appendActivity,
  getWeekKudos,
  toggleKudo,
  countNewSince,
  formatRelative,
} from './utils.js';
import {
  Avatar,
  Tag,
  ScoreBar,
  TenRater,
  Countdown,
  SocialLinks,
  AnnouncementsBar,
  PhaseBadge,
  TopHeader,
  EmailLog,
  SocialModal,
  SubmissionCard,
  ProjectLinks,
  KudosRow,
  Celebration,
} from './components.jsx';
import ReportsView from './ReportsView.jsx';
import AuthScreen from './AuthScreen.jsx';
import PmView from './PmView.jsx';
import { useAuth } from './lib/auth.jsx';

const VIEWS = { projects: 'Projects', board: 'Board', feedback: 'Feedback', leaderboard: 'Leaderboard', reports: 'Ship Room', admin: 'Admin' };
const MOBILE_VIEW_LABELS = { projects: 'PM', board: 'Board', feedback: 'Vote', leaderboard: 'Ranks', reports: 'Room', admin: 'Admin' };

const VIEW_ICONS = {
  projects: 'list-check',
  board: 'layout-board',
  feedback: 'message-circle',
  leaderboard: 'trophy',
  reports: 'chart-bar',
  admin: 'settings',
};

const COLOR_MODES = {
  light: {
    '--color-background-primary': '#ffffff',
    '--color-background-secondary': '#f5f5f4',
    '--color-text-primary': '#1a1a1a',
    '--color-text-secondary': '#6b6b6b',
    '--color-border-secondary': '#e5e5e5',
    '--color-border-tertiary': '#d4d4d4',
  },
  dark: {
    '--color-background-primary': '#1a1a1a',
    '--color-background-secondary': '#262626',
    '--color-text-primary': '#f5f5f4',
    '--color-text-secondary': '#a3a3a3',
    '--color-border-secondary': '#404040',
    '--color-border-tertiary': '#525252',
  },
};

function useMobile() {
  const [mobile, setMobile] = useState(window.innerWidth < 640);
  useEffect(() => {
    const fn = () => setMobile(window.innerWidth < 640);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);
  return mobile;
}

function Sidebar({
  store,
  activeUserId,
  onSwitchUser,
  view,
  onNavigate,
  onDemo,
  onEditSocials,
  onAvatarClick,
  mobile,
  authProfile,
  onSignOut,
}) {
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week);
  const submittedIds = new Set(subs.map((s) => s.userId));
  const phaseColor = PHASE_COLORS[store.phase];

  return (
    <aside
      style={{
        width: mobile ? '100%' : 200,
        flexShrink: 0,
        borderRight: mobile ? 'none' : '1px solid var(--color-border-secondary)',
        background: 'var(--color-background-secondary)',
        display: mobile ? 'none' : 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'auto',
      }}
    >
      <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--color-border-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: phaseColor }} />
          ShipVote
        </div>
        <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 6 }}>
          {store.currentWeek} · {theme.label}
        </div>
        <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 'var(--border-radius-md)', background: theme.bg, color: theme.fg, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
          <i className={`ti ${theme.icon}`} />
          {theme.theme}
        </div>
        <div style={{ marginTop: 8 }}>
          <PhaseBadge phase={store.phase} />
        </div>
      </div>

      <nav style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {Object.entries(VIEWS).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => onNavigate(k)}
            style={{
              textAlign: 'left',
              padding: '8px 10px',
              borderRadius: 'var(--border-radius-md)',
              border: 'none',
              background: view === k ? 'var(--color-background-primary)' : 'transparent',
              fontWeight: view === k ? 700 : 500,
              cursor: 'pointer',
              fontSize: 13,
              color: 'var(--color-text-primary)',
            }}
          >
            <i className={`ti ti-${VIEW_ICONS[k]}`} style={{ marginRight: 6 }} />
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={onDemo}
          style={{
            marginTop: 6,
            padding: '10px 12px',
            borderRadius: 'var(--border-radius-md)',
            border: 'none',
            background: theme.color,
            color: '#fff',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: 13,
          }}
        >
          <i className="ti ti-presentation" style={{ marginRight: 6 }} />
          Friday Demo
        </button>
      </nav>

      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--color-border-secondary)' }}>
        <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8 }}>Signed in</div>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{authProfile?.display_name || 'Account'}</div>
        <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8 }}>@{authProfile?.username || 'user'}</div>
        <button type="button" onClick={onSignOut} style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: 11, cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
          Sign out
        </button>
      </div>

      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--color-border-secondary)' }}>
        <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 4 }}>Demo crew (Board personas only)</div>
        <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', marginBottom: 8, lineHeight: 1.4 }}>
          Not real accounts — for Friday Demo ships/votes. Shared PM uses your signed-in identity.
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {MEMBERS.map((m) => (
            <Avatar
              key={m.id}
              member={m}
              size={28}
              active={m.id === activeUserId}
              onClick={() => {
                onSwitchUser(m.id);
                onAvatarClick(m);
              }}
              style={{ opacity: submittedIds.has(m.id) ? 1 : 0.25 }}
            />
          ))}
        </div>
        <button type="button" onClick={onEditSocials} style={{ marginTop: 10, background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: 11, cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
          Edit your socials
        </button>
        {week.winner && (
          <div style={{ marginTop: 10, padding: '6px 10px', borderRadius: 99, background: '#FAEEDA', color: '#633806', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            🏆 {getMember(week.winner)?.name || 'Winner'}
          </div>
        )}
      </div>

      <div style={{ marginTop: 'auto', padding: '12px 14px', fontSize: 11, color: 'var(--color-text-secondary)', borderTop: '1px solid var(--color-border-secondary)' }}>
        {store.schedule?.label}
      </div>
    </aside>
  );
}

function PresentationMode({
  store,
  activeUserId,
  profiles,
  theme,
  onClose,
  onRate,
  onAvatarClick,
  mobile,
}) {
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week).sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  const [idx, setIdx] = useState(0);
  const [pendingRating, setPendingRating] = useState(0);
  const [comment, setComment] = useState('');
  const sub = subs[idx];
  const member = sub ? getMember(sub.userId) : null;
  const canVote = store.phase === 'voting' && sub && sub.userId !== activeUserId;
  const rated = sub && hasUserRated(sub, activeUserId);
  const ur = sub && getUserRating(sub, activeUserId);

  useEffect(() => {
    setPendingRating(0);
    setComment('');
  }, [idx]);

  if (!subs.length) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'var(--color-background-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>No submissions for demo.</p>
        <button type="button" onClick={onClose} style={{ marginLeft: 16 }}>Exit</button>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'var(--color-background-primary)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--color-border-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: theme.color }} />
          <span style={{ fontWeight: 700 }}>{theme.theme}</span>
          <span style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>Friday Demo</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13 }}>{idx + 1} / {subs.length}</span>
          <button type="button" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)} style={{ padding: '6px 12px', cursor: 'pointer' }}>Prev</button>
          <button type="button" disabled={idx >= subs.length - 1} onClick={() => setIdx((i) => i + 1)} style={{ padding: '6px 12px', cursor: 'pointer' }}>Next</button>
          <button type="button" onClick={onClose} style={{ padding: '6px 12px', cursor: 'pointer', fontWeight: 600 }}>Exit</button>
        </div>
      </div>
      <div style={{ display: 'flex', height: 4, gap: 2, padding: '0 20px' }}>
        {subs.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            style={{ flex: 1, height: 4, border: 'none', padding: 0, cursor: 'pointer', background: i < idx ? theme.color : i === idx ? theme.color : '#ccc', opacity: i === idx ? 1 : i < idx ? 0.9 : 0.35, filter: i === idx ? 'brightness(1.15)' : 'none' }}
          />
        ))}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: mobile ? 'column' : 'row', overflow: 'auto' }}>
        <div style={{ flex: mobile ? undefined : '0 0 60%', padding: 32, overflow: 'auto' }}>
          {sub && (
            <>
              <Avatar member={member} size={50} onClick={() => onAvatarClick(member)} />
              <h1 style={{ fontSize: 22, fontWeight: 700, margin: '12px 0 4px' }}>{sub.title}</h1>
              <p style={{ fontSize: 14, margin: '0 0 12px' }}>{sub.name}</p>
              <p style={{ fontSize: 16, margin: '0 0 16px' }}>{sub.ai?.tldr}</p>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{sub.desc}</p>
              {sub.ai?.impact && <div style={{ marginTop: 12 }}><Tag bg="#EAF3DE" color="#27500A">Impact: {sub.ai.impact}</Tag></div>}
              <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
                {(sub.ai?.tags || []).map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
              <div style={{ marginTop: 16 }}><ProjectLinks sub={sub} /></div>
              <div style={{ marginTop: 16 }}><SocialLinks member={mergeProfile(member, profiles)} profiles={profiles} /></div>
            </>
          )}
        </div>
        <div style={{ width: mobile ? '100%' : 300, flexShrink: 0, borderLeft: mobile ? 'none' : '1px solid var(--color-border-secondary)', borderTop: mobile ? '1px solid var(--color-border-secondary)' : 'none', padding: 24, overflow: 'auto' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 12 }}>Live rating</div>
          {store.phase !== 'submit' && (sub?.avgRating || 0) > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 38, fontWeight: 700, color: scoreColor(sub.avgRating) }}>{sub.avgRating}</div>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>/10 · {sub.votes || sub.ratings?.length || 0} votes</div>
              <div style={{ marginTop: 8 }}><ScoreBar value={sub.avgRating} height={8} /></div>
            </div>
          )}
          {canVote && !rated && (
            <>
              <TenRater value={pendingRating} onChange={setPendingRating} blockSize={mobile ? 44 : 34} />
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comment (optional)" rows={3} style={{ width: '100%', marginTop: 12, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', resize: 'vertical', fontSize: 13 }} />
              <button type="button" disabled={!pendingRating} onClick={() => { onRate(sub.id, pendingRating, comment); setPendingRating(0); setComment(''); }} style={{ marginTop: 12, width: '100%', padding: 12, border: 'none', borderRadius: 'var(--border-radius-md)', background: theme.color, color: '#fff', fontWeight: 700, cursor: pendingRating ? 'pointer' : 'not-allowed', opacity: pendingRating ? 1 : 0.5 }}>
                Submit rating
              </button>
            </>
          )}
          {rated && <p style={{ fontSize: 14, fontWeight: 600 }}>You rated {ur?.rating}/10</p>}
          {(sub?.comments || []).map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginTop: 12, fontSize: 12 }}>
              <Avatar member={{ initials: c.initials, hue: c.hue, fg: c.fg }} size={28} />
              <div>
                <span style={{ fontWeight: 600 }}>{c.from}</span> · {c.rating}/10
                <p style={{ margin: '4px 0 0', color: 'var(--color-text-secondary)' }}>{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CollectiveProgress({ subs, theme }) {
  const shipped = new Set(subs.map((s) => s.userId)).size;
  const total = MEMBERS.length;
  const pct = Math.round((shipped / total) * 100);
  const full = shipped === total;
  const fill = full ? '#1D9E75' : theme.color;
  return (
    <div style={{ marginBottom: 16, padding: 14, borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-primary)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>
          {full ? 'Full crew shipped 🎉' : `${shipped} of ${total} shipped this week`}
        </span>
        <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{pct}%</span>
      </div>
      <div style={{ height: 10, background: 'var(--color-border-secondary)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: fill, borderRadius: 99, transition: 'width 0.35s ease' }} />
      </div>
    </div>
  );
}

function DailyTechFact({ theme }) {
  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  const fact = TECH_FACTS[dayNumber % TECH_FACTS.length];
  const encouragement = TECH_ENCOURAGEMENTS[dayNumber % TECH_ENCOURAGEMENTS.length];

  return (
    <aside style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16, padding: 14, borderRadius: 'var(--border-radius-lg)', border: `1px solid ${theme.color}44`, background: `linear-gradient(135deg, ${theme.bg}, var(--color-background-primary))` }}>
      <div style={{ width: 34, height: 34, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: theme.color, color: '#fff' }}>
        <i className="ti ti-bulb" style={{ fontSize: 18 }} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ marginBottom: 3, color: theme.fg, fontSize: 11, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Daily tech fact
        </div>
        <div style={{ color: 'var(--color-text-primary)', fontSize: 13, lineHeight: 1.5 }}>{fact}</div>
        <div style={{ marginTop: 7, color: theme.fg, fontSize: 13, fontWeight: 700, lineHeight: 1.5 }}>
          {encouragement}
        </div>
      </div>
    </aside>
  );
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function puzzleStreak(solvedDates) {
  const solved = new Set(solvedDates);
  const cursor = new Date();
  if (!solved.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (solved.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function DailyBrainBreak({ store, setStore, activeUserId, theme, onBackToBuild }) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const today = localDateKey();
  const dayNumber = Math.floor(new Date(`${today}T00:00:00`).getTime() / 86400000);
  const puzzle = DAILY_PUZZLES[dayNumber % DAILY_PUZZLES.length];
  const progress = store.brainBreak?.[activeUserId] || { solvedDates: [] };
  const solvedDates = progress.solvedDates || [];
  const solved = solvedDates.includes(today);
  const streak = puzzleStreak(solvedDates);

  useEffect(() => {
    setAnswer('');
    setShowHint(false);
    setRevealed(false);
    setFeedback('');
    setTimerSeconds(60);
    setTimerRunning(false);
    setCopied(false);
  }, [activeUserId, today]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const timer = setInterval(() => {
      setTimerSeconds((seconds) => {
        if (seconds <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning]);

  const checkAnswer = (e) => {
    e.preventDefault();
    if (!answer.trim() || solved) return;
    const normalized = answer.trim().toLowerCase().replace(/[.!?]$/, '');
    const correct = puzzle.answers.some((value) => value.toLowerCase() === normalized);
    if (!correct) {
      setFeedback('Not quite—give it another look. You’ve got this.');
      return;
    }
    setFeedback('You solved it! Nice reset—your builder brain is warmed up. 🎉');
    setStore((prev) => {
      const current = prev.brainBreak?.[activeUserId] || { solvedDates: [] };
      const dates = current.solvedDates || [];
      return {
        ...prev,
        brainBreak: {
          ...(prev.brainBreak || {}),
          [activeUserId]: {
            ...current,
            solvedDates: dates.includes(today) ? dates : [...dates, today],
          },
        },
      };
    });
  };

  const shareWin = async () => {
    const nextStreak = solved ? streak : Math.max(1, streak);
    const line = `I solved today’s ShipVote Brain Break 🔥 ${nextStreak}-day streak. Clear mind, back to building!`;
    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section style={{ marginBottom: 16, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-lg)', background: 'var(--color-background-primary)', overflow: 'hidden' }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 14, border: 'none', background: 'transparent', color: 'var(--color-text-primary)', cursor: 'pointer', textAlign: 'left' }}
      >
        <div style={{ width: 34, height: 34, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: '#FAEEDA', color: '#633806' }}>
          <i className="ti ti-puzzle" style={{ fontSize: 18 }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>Daily Brain Break</div>
          <div style={{ marginTop: 2, fontSize: 11, color: 'var(--color-text-secondary)' }}>
            {solved ? 'Solved today—nice work!' : `A 2-minute ${puzzle.category.toLowerCase()} reset for your mind`}
            {streak > 0 && ` · 🔥 ${streak}-day streak`}
          </div>
        </div>
        {solved && <span aria-label="Solved" style={{ fontSize: 16 }}>✓</span>}
        <i className={`ti ti-chevron-${open ? 'up' : 'down'}`} style={{ color: 'var(--color-text-secondary)' }} />
      </button>

      {open && (
        <div style={{ padding: '0 14px 14px', borderTop: '1px solid var(--color-border-secondary)' }}>
          <Tag bg={theme.bg} color={theme.fg}>{puzzle.category}</Tag>
          <p style={{ margin: '12px 0', fontSize: 15, fontWeight: 700, lineHeight: 1.5 }}>{puzzle.question}</p>

          <div style={{ marginBottom: 12, padding: 10, borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', border: '1px solid var(--color-border-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ minWidth: 42, fontSize: 18, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: timerSeconds === 0 ? '#1D9E75' : 'var(--color-text-primary)' }}>
                {timerSeconds}s
              </span>
              <div style={{ flex: '1 1 120px', height: 5, borderRadius: 99, background: 'var(--color-border-secondary)', overflow: 'hidden' }}>
                <div style={{ width: `${(timerSeconds / 60) * 100}%`, height: '100%', borderRadius: 99, background: timerSeconds === 0 ? '#1D9E75' : theme.color, transition: 'width 1s linear' }} />
              </div>
              {timerSeconds > 0 && (
                <button type="button" onClick={() => setTimerRunning((running) => !running)} style={{ padding: '5px 10px', borderRadius: 99, border: `1px solid ${theme.color}`, background: timerRunning ? theme.bg : theme.color, color: timerRunning ? theme.fg : '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>
                  {timerRunning ? 'Pause' : timerSeconds === 60 ? 'Start 60s reset' : 'Resume'}
                </button>
              )}
              {timerSeconds < 60 && (
                <button type="button" onClick={() => { setTimerRunning(false); setTimerSeconds(60); }} style={{ padding: '5px 8px', border: 'none', background: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: 11 }}>
                  Reset
                </button>
              )}
            </div>
            {timerSeconds === 0 && (
              <div style={{ marginTop: 7, color: '#1D9E75', fontSize: 12, fontWeight: 700 }}>Reset complete. Take that clear head into the puzzle—or your next task. ✨</div>
            )}
          </div>

          {!solved && !revealed && (
            <form onSubmit={checkAnswer} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                value={answer}
                onChange={(e) => { setAnswer(e.target.value); setFeedback(''); }}
                placeholder="Your answer"
                aria-label="Puzzle answer"
                style={{ flex: '1 1 180px', minWidth: 0, padding: '9px 10px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)', fontSize: 13 }}
              />
              <button type="submit" disabled={!answer.trim()} style={{ padding: '9px 14px', border: 'none', borderRadius: 'var(--border-radius-md)', background: theme.color, color: '#fff', fontWeight: 700, cursor: answer.trim() ? 'pointer' : 'not-allowed', opacity: answer.trim() ? 1 : 0.55 }}>
                Check
              </button>
            </form>
          )}

          {feedback && <p role="status" style={{ margin: '10px 0 0', color: solved ? '#1D9E75' : '#D85A30', fontSize: 13, fontWeight: 600 }}>{feedback}</p>}

          {!solved && !revealed && (
            <div style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setShowHint((value) => !value)} style={{ padding: 0, border: 'none', background: 'none', color: theme.color, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                {showHint ? 'Hide hint' : 'Need a hint?'}
              </button>
              <button type="button" onClick={() => setRevealed(true)} style={{ padding: 0, border: 'none', background: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: 12 }}>
                Reveal answer
              </button>
            </div>
          )}

          {showHint && !solved && !revealed && (
            <p style={{ margin: '10px 0 0', padding: 10, borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', color: 'var(--color-text-secondary)', fontSize: 12 }}>
              <strong>Hint:</strong> {puzzle.hint}
            </p>
          )}

          {(solved || revealed) && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 'var(--border-radius-md)', background: solved ? '#EAF3DE' : 'var(--color-background-secondary)', color: solved ? '#27500A' : 'var(--color-text-primary)', fontSize: 12, lineHeight: 1.5 }}>
              <strong>{solved ? 'Why it works:' : 'Answer:'}</strong> {puzzle.explanation}
            </div>
          )}

          {(solved || revealed) && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {solved && (
                <button type="button" onClick={shareWin} style={{ padding: '8px 13px', borderRadius: 'var(--border-radius-md)', border: '1px solid #97C459', background: '#EAF3DE', color: '#27500A', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                  <i className="ti ti-share-2" style={{ marginRight: 4 }} />
                  {copied ? 'Win copied!' : 'Share your win'}
                </button>
              )}
              <button type="button" onClick={onBackToBuild} style={{ padding: '8px 13px', borderRadius: 'var(--border-radius-md)', border: `1px solid ${theme.color}`, background: 'transparent', color: theme.color, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                Back to your build <i className="ti ti-arrow-right" style={{ marginLeft: 4 }} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function CommitmentWall({ store, setStore, activeUserId }) {
  const commitments = getWeekCommitments(store);
  const committed = MEMBERS.filter((m) => commitments[m.id]?.text?.trim()).length;
  const save = (text) => setStore((prev) => setCommitment(prev, activeUserId, text));

  return (
    <section style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <h3 style={{ fontSize: 15, margin: 0 }}>Commitment wall</h3>
        <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 600 }}>{committed} of {MEMBERS.length} committed</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
        {MEMBERS.map((m) => {
          const isYou = m.id === activeUserId;
          const text = commitments[m.id]?.text || '';
          const empty = !text.trim();
          return (
            <div
              key={m.id}
              style={{
                padding: 12,
                borderRadius: 'var(--border-radius-md)',
                border: empty ? '1px dashed var(--color-border-tertiary)' : '1px solid var(--color-border-secondary)',
                background: empty ? 'transparent' : 'var(--color-background-primary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Avatar member={m} size={26} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>{m.name.split(' ')[0]}</span>
                {isYou && <Tag bg="#EEEDFE" color="#3C3489">you</Tag>}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 4 }}>This week I'm shipping:</div>
              {isYou ? (
                <input
                  value={text}
                  onChange={(e) => save(e.target.value)}
                  placeholder="Name your ship…"
                  style={{ width: '100%', padding: '6px 8px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)', fontSize: 13 }}
                />
              ) : empty ? (
                <div style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--color-text-secondary)' }}>— not committed yet —</div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--color-text-primary)' }}>{text}</div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ShipFeed({ store, activeUserId, authUserId, kudos, onKudo }) {
  const entries = getWeekActivity(store);
  const reactorId = authUserId || activeUserId;
  return (
    <section style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 15, margin: '0 0 4px' }}>Ship feed</h3>
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: '0 0 12px' }}>
        Live crew activity — ships docking and tasks getting checked off.
      </p>
      {entries.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
          Nothing yet this week. Dock a ship or check off a task to kick it off.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {entries.map((e) => {
            const member = getMember(e.actorId) || (e.actorName ? {
              id: e.actorId,
              name: e.actorName,
              initials: e.actorInitials || e.actorName.slice(0, 2).toUpperCase(),
              hue: e.actorHue || '#7F77DD',
              fg: e.actorFg || '#3C3489',
            } : null);
            if (!member) return null;
            const action = e.type === 'submission' ? 'docked' : 'checked off';
            const targetId = e.type === 'submission' ? e.itemId : e.id;
            return (
              <div key={e.id} style={{ display: 'flex', gap: 10, padding: 12, borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', border: '1px solid var(--color-border-secondary)' }}>
                <Avatar member={member} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, lineHeight: 1.4 }}>
                    <span style={{ fontWeight: 600 }}>{member.name.split(' ')[0]}</span>{' '}
                    <span style={{ color: 'var(--color-text-secondary)' }}>{action}</span>{' '}
                    <span style={{ fontWeight: 600 }}>{e.itemTitle}</span>{' '}
                    <span style={{ color: 'var(--color-text-secondary)' }}>· {formatRelative(e.createdAt)}</span>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <KudosRow kudos={kudos} targetId={targetId} ownerId={e.actorId} activeUserId={reactorId} onToggle={onKudo} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function BoardView({ store, setStore, activeUserId, authUserId, search, profiles, onAvatarClick, onOpenVoting, onCloseVoting, onOpenBuildList, onCelebrate }) {
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week);
  const submittedIds = new Set(subs.map((s) => s.userId));
  const pending = MEMBERS.filter((m) => !submittedIds.has(m.id));
  const [expanded, setExpanded] = useState({});
  const [form, setForm] = useState({ title: '', desc: '', pr_url: '', live_url: '', github: '' });
  const [submitting, setSubmitting] = useState(false);
  const [tip, setTip] = useState(store.aiTips?.[store.currentWeek] || '');
  const [tipLoading, setTipLoading] = useState(false);
  const hasSubmitted = submittedIds.has(activeUserId);
  const filtered = subs.filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.name.toLowerCase().includes(search.toLowerCase()));
  const avgLabel = getCohortAvgDisplay(store.phase, subs);
  const kudos = getWeekKudos(store);
  const kudosActorId = authUserId || activeUserId;
  const handleKudo = (targetId, kudoKey) => setStore((prev) => toggleKudo(prev, targetId, kudoKey, kudosActorId));

  useEffect(() => {
    if (store.phase !== 'submit' || store.aiTips?.[store.currentWeek]) return;
    const cached = store.aiTips?.[store.currentWeek];
    if (cached) { setTip(cached); return; }
    setTipLoading(true);
    const under24 = store.submitDeadline - Date.now() < 86400000;
    const prompt = `You are a motivational but brief cohort facilitator. Write ONE short punchy motivational tip for people still working on their ${theme.theme} submission. ${under24 ? 'Deadline is under 24 hours — create urgency.' : 'Keep it energizing.'} ${submittedIds.size}/${MEMBERS.length} have submitted. Max 20 words. No quotes, no hashtags, just the message.`;
    callClaude(prompt, 200)
      .then((text) => {
        setTip(text);
        setStore((prev) => ({ ...prev, aiTips: { ...prev.aiTips, [prev.currentWeek]: text } }));
      })
      .catch(() => setTip('Ship something great — your cohort is counting on you!'))
      .finally(() => setTipLoading(false));
  }, [store.currentWeek, store.phase]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.pr_url.trim() || !form.live_url.trim()) return;
    setSubmitting(true);
    const member = getMember(activeUserId);
    let ai = { tldr: form.desc.slice(0, 80), tags: [], impact: '', type: 'prototype' };
    try {
      const prompt = `Summarise this cohort project submission. Week theme: ${theme.theme}. Return ONLY valid JSON, no markdown fences, no extra text. Title: ${form.title} Description: ${form.desc} Links: ${form.github || 'none'} JSON: {tldr: one punchy sentence max 15 words, tags: [tag1, tag2, tag3], impact: who benefits or what changes max 10 words, type: one of prototype/writeup/design/research/update/PR}`;
      const raw = await callClaude(prompt, 500);
      ai = parseAiJson(raw);
    } catch { /* fallback */ }
    const id = `sub-${activeUserId}-${Date.now()}`;
    const submission = {
      id,
      userId: activeUserId,
      name: member.name,
      initials: member.initials,
      hue: member.hue,
      fg: member.fg,
      title: form.title,
      desc: form.desc,
      links: { github: form.github || '', pr: form.pr_url.trim() },
      demo_url: form.live_url.trim(),
      ai,
      ratings: [],
      votes: 0,
      avgRating: 0,
      comments: [],
      submittedAt: Date.now(),
    };
    setStore((prev) => {
      const wk = { ...prev.weeks[prev.currentWeek], submissions: { ...prev.weeks[prev.currentWeek].submissions, [id]: submission } };
      const next = { ...prev, weeks: { ...prev.weeks, [prev.currentWeek]: wk } };
      return appendActivity(next, { type: 'submission', actorId: activeUserId, itemId: id, itemTitle: submission.title });
    });
    onCelebrate?.('Nice ship! Your project is docked 🚀');
    setForm({ title: '', desc: '', pr_url: '', live_url: '', github: '' });
    setSubmitting(false);
  };

  return (
    <div style={{ padding: 16, overflow: 'auto', flex: 1 }}>
      <div style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.45 }}>
        Motivation layer (commitments, ships, kudos) is stored in this browser. Shared projects & tasks live in Supabase under your signed-in account.
      </div>
      <div style={{ padding: 20, borderRadius: 'var(--border-radius-lg)', background: theme.bg, color: theme.fg, marginBottom: 16, border: `1px solid ${theme.color}33` }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <i className={`ti ${theme.icon}`} style={{ fontSize: 20 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{theme.label} · {theme.theme}</div>
            <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.9 }}>{theme.desc}</p>
          </div>
          {week.winner && <Tag bg="#FAEEDA" color="#633806">🏆 Winner</Tag>}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
          <Countdown deadline={store.submitDeadline} label="Submit deadline" onZero={onOpenVoting} enabled={store.phase === 'submit'} />
          <Countdown deadline={store.voteDeadline} label="Voting deadline" onZero={onCloseVoting} enabled={store.phase === 'voting'} />
        </div>
        <div style={{ marginTop: 14, fontSize: 13, fontStyle: 'italic', minHeight: 20 }}>
          {tipLoading ? 'Loading tip…' : tip || 'Keep building — you\'ve got this!'}
        </div>
      </div>

      <DailyTechFact theme={theme} />
      <DailyBrainBreak store={store} setStore={setStore} activeUserId={activeUserId} theme={theme} onBackToBuild={onOpenBuildList} />
      <CollectiveProgress subs={subs} theme={theme} />

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <Tag bg="#EAF3DE" color="#27500A">{submittedIds.size} docked</Tag>
        <Tag bg="#FAEEDA" color="#633806">{pending.length} still building</Tag>
        <Tag bg="#EEEDFE" color="#3C3489">Avg {avgLabel}</Tag>
      </div>

      <CommitmentWall store={store} setStore={setStore} activeUserId={activeUserId} />

      {store.phase === 'submit' && !hasSubmitted && (
        <form onSubmit={handleSubmit} style={{ marginBottom: 20, padding: 16, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
          <div style={{ marginBottom: 14, padding: '12px 14px', borderRadius: 'var(--border-radius-md)', background: '#E6F1FB', border: '1px solid #85B7EB', fontSize: 12, lineHeight: 1.5, color: '#0C447C' }}>
            <strong>Cohort entry requirements:</strong> submit your <strong>PR link</strong> and a <strong>live URL</strong> so the cohort can test your build. Deploy with Vercel or Netlify (see README).
          </div>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Dock your ship</h3>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Project title" style={{ width: '100%', marginBottom: 8, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }} />
          <textarea required value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="What did you build?" rows={4} style={{ width: '100%', marginBottom: 8, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', resize: 'vertical' }} />
          <input required type="url" value={form.pr_url} onChange={(e) => setForm({ ...form, pr_url: e.target.value })} placeholder="PR URL (required) — https://github.com/org/repo/pull/123" style={{ width: '100%', marginBottom: 8, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }} />
          <input required type="url" value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} placeholder="Live URL for cohort testing (required) — https://your-app.vercel.app" style={{ width: '100%', marginBottom: 8, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }} />
          <input type="url" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} placeholder="Repo URL (optional)" style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }} />
          <button type="submit" disabled={submitting || !form.pr_url.trim() || !form.live_url.trim()} style={{ padding: '10px 20px', borderRadius: 'var(--border-radius-md)', border: 'none', background: theme.color, color: '#fff', fontWeight: 700, cursor: 'pointer', opacity: submitting || !form.pr_url.trim() || !form.live_url.trim() ? 0.6 : 1 }}>
            {submitting ? 'AI is summarising…' : 'Submit entry'}
          </button>
        </form>
      )}

      {!search && <ShipFeed store={store} activeUserId={activeUserId} authUserId={authUserId} kudos={kudos} onKudo={handleKudo} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
        {filtered.map((sub) => (
          <SubmissionCard
            key={sub.id}
            sub={sub}
            activeUserId={activeUserId}
            profiles={profiles}
            theme={theme}
            expanded={expanded[sub.id]}
            onToggle={() => setExpanded((e) => ({ ...e, [sub.id]: !e[sub.id] }))}
            searchActive={!!search}
            isWinner={week.winner === sub.userId}
            phase={store.phase}
            kudos={kudos}
            onKudo={handleKudo}
          />
        ))}
      </div>

      {!search && pending.length > 0 && (
        <div style={{ marginTop: 24, padding: 16, border: '2px dashed var(--color-border-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 10 }}>Still in the lab</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {pending.map((m) => <Avatar key={m.id} member={m} size={32} onClick={() => onAvatarClick(m)} style={{ opacity: 0.4 }} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function FeedbackView({ store, setStore, activeUserId, search, profiles, onAvatarClick }) {
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const [pendingRatings, setPendingRatings] = useState({});
  const [comments, setComments] = useState({});

  if (store.phase === 'submit') {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, color: 'var(--color-text-secondary)' }}>
        <i className="ti ti-lock" style={{ fontSize: 48, marginBottom: 16 }} />
        <p>Voting opens once submissions close.</p>
      </div>
    );
  }

  const subs = getSubmissionsList(week)
    .filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));

  const handleRate = (subId, rating, text) => {
    const member = getMember(activeUserId);
    setStore((prev) => {
      const wk = { ...prev.weeks[prev.currentWeek] };
      const sub = wk.submissions[subId];
      if (!sub) return prev;
      wk.submissions = {
        ...wk.submissions,
        [subId]: applyUserRating(sub, activeUserId, rating, {
          name: member.name,
          initials: member.initials,
          hue: member.hue,
          fg: member.fg,
          text: text || '',
        }),
      };
      return { ...prev, weeks: { ...prev.weeks, [prev.currentWeek]: wk } };
    });
  };

  const toggleWinner = (userId) => {
    setStore((prev) => {
      const wk = { ...prev.weeks[prev.currentWeek], winner: prev.weeks[prev.currentWeek].winner === userId ? undefined : userId };
      return { ...prev, weeks: { ...prev.weeks, [prev.currentWeek]: wk } };
    });
  };

  return (
    <div style={{ padding: 16, flex: 1, overflow: 'auto' }}>
      {subs.map((sub, rank) => {
        const isOwn = sub.userId === activeUserId;
        const rated = hasUserRated(sub, activeUserId);
        const ur = getUserRating(sub, activeUserId);
        const member = getMember(sub.userId);
        return (
          <div key={sub.id} style={{ marginBottom: 20, padding: 16, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--color-text-secondary)', minWidth: 28 }}>{rank + 1}</span>
              <Avatar member={member} size={36} onClick={() => onAvatarClick(member)} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700 }}>{sub.title}</span>
                  {sub.ai?.type && <Tag bg={theme.bg} color={theme.fg}>{sub.ai.type}</Tag>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{sub.name}</div>
                <p style={{ fontSize: 13, margin: '8px 0' }}>{sub.ai?.tldr}</p>
                {sub.ai?.impact && <Tag bg="#EAF3DE" color="#27500A">{sub.ai.impact}</Tag>}
                <div style={{ display: 'flex', gap: 4, margin: '8px 0', flexWrap: 'wrap' }}>{(sub.ai?.tags || []).map((t) => <Tag key={t}>{t}</Tag>)}</div>
                {(sub.avgRating || 0) > 0 && <ScoreBar value={sub.avgRating} />}
                {sub.links?.github && <a href={sub.links.github} target="_blank" rel="noreferrer" style={{ fontSize: 12, display: 'inline-block', marginTop: 8 }}>View project →</a>}
              </div>
            </div>
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-border-tertiary)' }}>
              {isOwn ? (
                <p style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>This is your submission</p>
              ) : rated ? (
                <p style={{ fontWeight: 600, fontSize: 13 }}>You rated {ur.rating}/10</p>
              ) : store.phase === 'voting' ? (
                <>
                  <TenRater value={pendingRatings[sub.id] || 0} onChange={(n) => setPendingRatings((p) => ({ ...p, [sub.id]: n }))} />
                  <input value={comments[sub.id] || ''} onChange={(e) => setComments((c) => ({ ...c, [sub.id]: e.target.value }))} placeholder="Add a comment…" style={{ width: '100%', marginTop: 10, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }} />
                  <button type="button" disabled={!pendingRatings[sub.id]} onClick={() => { handleRate(sub.id, pendingRatings[sub.id], comments[sub.id]); setPendingRatings((p) => ({ ...p, [sub.id]: 0 })); }} style={{ marginTop: 10, padding: '8px 16px', borderRadius: 'var(--border-radius-md)', border: 'none', background: theme.color, color: '#fff', fontWeight: 600, cursor: pendingRatings[sub.id] ? 'pointer' : 'not-allowed', opacity: pendingRatings[sub.id] ? 1 : 0.5 }}>
                    Rate
                  </button>
                </>
              ) : null}
              {store.phase === 'closed' && (
                <button type="button" onClick={() => toggleWinner(sub.userId)} style={{ marginTop: 12, padding: '8px 14px', borderRadius: 'var(--border-radius-md)', border: `1px solid ${week.winner === sub.userId ? '#FAC775' : 'var(--color-border-secondary)'}`, background: week.winner === sub.userId ? '#FAEEDA' : 'transparent', cursor: 'pointer', fontSize: 13 }}>
                  {week.winner === sub.userId ? 'Winner — click to unmark' : 'Mark as week winner'}
                </button>
              )}
            </div>
            {(sub.comments || []).map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginTop: 12, fontSize: 12, paddingLeft: 40 }}>
                <Avatar member={{ initials: c.initials, hue: c.hue, fg: c.fg }} size={24} />
                <div><span style={{ fontWeight: 600 }}>{c.from}</span> · {c.rating}/10<p style={{ margin: '2px 0 0', color: 'var(--color-text-secondary)' }}>{c.text}</p></div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function LeaderboardView({ store, search, profiles, onAvatarClick }) {
  const [tab, setTab] = useState('week');
  const [pickWeek, setPickWeek] = useState(store.currentWeek);
  const weekKeys = Object.keys(store.weeks).sort().reverse();
  const week = store.weeks[pickWeek] || { submissions: {} };
  const weekSubs = getSubmissionsList(week)
    .filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  const allSubs = Object.values(store.allTime)
    .filter((e) => !search || e.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.avg || 0) - (a.avg || 0));
  const medals = ['#FAC775', '#D3D1C7', '#F0997B'];

  return (
    <div style={{ padding: 16, flex: 1, overflow: 'auto' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['week', 'all'].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} style={{ padding: '8px 16px', borderRadius: 'var(--border-radius-md)', border: tab === t ? '2px solid #7F77DD' : '1px solid var(--color-border-secondary)', background: tab === t ? '#EEEDFE' : 'transparent', fontWeight: 600, cursor: 'pointer' }}>
            {t === 'week' ? 'This week' : 'All-time'}
          </button>
        ))}
      </div>
      {tab === 'week' && (
        <>
          <select value={pickWeek} onChange={(e) => setPickWeek(e.target.value)} style={{ marginBottom: 16, padding: 8, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }}>
            {weekKeys.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          {weekSubs.map((sub, i) => {
            const isWinner = week.winner === sub.userId;
            const member = getMember(sub.userId);
            return (
              <div key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginBottom: 8, border: isWinner ? '2px solid #FAC775' : '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)' }}>
                <span style={{ width: 28, textAlign: 'center', fontWeight: 700 }}>{isWinner ? '🏆' : i < 3 ? <span style={{ color: medals[i] }}>●</span> : i + 1}</span>
                <Avatar member={member} size={32} onClick={() => onAvatarClick(member)} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{sub.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{sub.name} · {sub.ai?.tldr}</div>
                  <ScoreBar value={sub.avgRating || 0} />
                </div>
                <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{sub.votes || 0} votes</span>
                <SocialLinks member={mergeProfile(member, profiles)} profiles={profiles} compact />
                {sub.links?.github && <a href={sub.links.github} target="_blank" rel="noreferrer"><i className="ti ti-brand-github" /></a>}
              </div>
            );
          })}
        </>
      )}
      {tab === 'all' && allSubs.map((e, i) => {
        const member = getMember(e.userId) || e;
        return (
          <div key={e.userId} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginBottom: 8, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)' }}>
            <span style={{ width: 28, fontWeight: 700 }}>{i + 1}</span>
            <Avatar member={member} size={32} onClick={() => onAvatarClick(member)} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{e.name}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{e.weeks} weeks · {e.ratings?.length || 0} ratings</div>
              <ScoreBar value={e.avg || 0} />
            </div>
            <span style={{ fontWeight: 700 }}>{e.avg?.toFixed(1) || '—'}</span>
            <SocialLinks member={mergeProfile(member, profiles)} profiles={profiles} compact />
          </div>
        );
      })}
    </div>
  );
}

function AdminView({ store, setStore }) {
  const theme = getTheme(store.cohortWeekNum);
  const [annText, setAnnText] = useState('');
  const [annType, setAnnType] = useState('info');
  const [apiKey, setApiKey] = useState(localStorage.getItem(API_KEY_STORAGE) || '');

  const logEmail = (type, subject) => {
    setStore((prev) => {
      const entry = { id: `email-${Date.now()}`, type, subject, recipients: 8, ts: Date.now() };
      const next = { ...prev, emailLog: [entry, ...prev.emailLog] };
            return next;
    });
  };

  return (
    <div style={{ padding: 16, flex: 1, overflow: 'auto', maxWidth: 720 }}>
      <section style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Anthropic API key</h3>
        <input value={apiKey} onChange={(e) => { setApiKey(e.target.value); localStorage.setItem(API_KEY_STORAGE, e.target.value); }} placeholder="sk-ant-…" type="password" style={{ width: '100%', padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)' }} />
        <p style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 6 }}>Required for AI tips and submission summaries. Stored in localStorage only.</p>
      </section>

      <section style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Email</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { type: 'welcome', label: 'Welcome email', subject: `ShipVote — Week ${store.cohortWeekNum} theme starts now` },
            { type: 'reminder', label: 'Submit reminder', subject: `Reminder: Submit your theme by ${formatDeadline(store.submitDeadline)}` },
            { type: 'voting', label: 'Voting open', subject: "Voting is open — rate your cohort's theme submissions" },
            { type: 'results', label: 'Results email', subject: 'Voting closed — check the theme leaderboard.' },
          ].map((b) => (
            <button key={b.type} type="button" onClick={() => logEmail(b.type, b.subject)} style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', cursor: 'pointer', fontSize: 12 }}>
              {b.label}
            </button>
          ))}
        </div>
        <EmailLog log={store.emailLog} />
      </section>

      <section style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Deadlines</h3>
        <label style={{ display: 'block', marginBottom: 10, fontSize: 12 }}>Submit deadline
          <input type="datetime-local" value={new Date(store.submitDeadline).toISOString().slice(0, 16)} onChange={(e) => setStore((prev) => { const next = { ...prev, submitDeadline: new Date(e.target.value).getTime() }; return next; })} style={{ display: 'block', width: '100%', marginTop: 4, padding: 8 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 12, fontSize: 12 }}>Vote deadline
          <input type="datetime-local" value={new Date(store.voteDeadline).toISOString().slice(0, 16)} onChange={(e) => setStore((prev) => { const next = { ...prev, voteDeadline: new Date(e.target.value).getTime() }; return next; })} style={{ display: 'block', width: '100%', marginTop: 4, padding: 8 }} />
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['submit', 'voting', 'closed'].map((p) => (
            <button key={p} type="button" onClick={() => setStore((prev) => { const next = { ...prev, phase: p }; return next; })} style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', cursor: 'pointer', fontSize: 12 }}>
              Force {p}
            </button>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Cohort week</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {WEEK_THEMES.map((t) => (
            <button key={t.weekNum} type="button" onClick={() => setStore((prev) => { const next = { ...prev, cohortWeekNum: t.weekNum }; return next; })} style={{ padding: 12, borderRadius: 'var(--border-radius-md)', border: store.cohortWeekNum === t.weekNum ? `2px solid ${t.color}` : '1px solid var(--color-border-secondary)', background: t.bg, color: t.fg, cursor: 'pointer', textAlign: 'left', fontSize: 12 }}>
              <i className={`ti ${t.icon}`} style={{ marginRight: 6 }} />
              {t.theme}
            </button>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Announcements</h3>
        <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          {['info', 'warning', 'success', 'reminder'].map((t) => (
            <button key={t} type="button" onClick={() => setAnnType(t)} style={{ padding: '6px 10px', borderRadius: 99, border: annType === t ? '2px solid #7F77DD' : '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer', fontSize: 11, textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={annText} onChange={(e) => setAnnText(e.target.value)} placeholder="Announcement text" style={{ flex: 1, padding: 10, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)' }} />
          <button type="button" onClick={() => { if (!annText.trim()) return; setStore((prev) => { const next = { ...prev, announcements: [...prev.announcements, { id: `a-${Date.now()}`, type: annType, text: annText }] }; return next; }); setAnnText(''); }} style={{ padding: '10px 16px', border: 'none', borderRadius: 'var(--border-radius-md)', background: theme.color, color: '#fff', cursor: 'pointer', fontWeight: 600 }}>Post</button>
        </div>
        {store.announcements.map((a) => (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, padding: 10, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)' }}>
            <span style={{ flex: 1, fontSize: 13 }}>{a.text}</span>
            <button type="button" onClick={() => setStore((prev) => { const next = { ...prev, announcements: prev.announcements.filter((x) => x.id !== a.id) }; return next; })} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><i className="ti ti-trash" /></button>
          </div>
        ))}
      </section>

      <section>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Schedule</h3>
        {SCHEDULE_OPTIONS.map((opt) => (
          <label key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 13, cursor: 'pointer' }}>
            <input type="radio" checked={store.schedule?.label === opt.label} onChange={() => setStore((prev) => { const { submitDeadline, voteDeadline } = calcDeadlines(opt.label); const next = { ...prev, schedule: { label: opt.label }, submitDeadline, voteDeadline }; return next; })} />
            {opt.label}
          </label>
        ))}
      </section>
    </div>
  );
}

export default function App() {
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const [store, setStore] = useState(loadStore);
  const [activeUserId, setActiveUserId] = useState(() => localStorage.getItem(ACTIVE_USER_KEY) || 'u1');
  const [view, setView] = useState('projects');
  const [search, setSearch] = useState('');
  const [dismissed, setDismissed] = useState(() => new Set());
  const [presentation, setPresentation] = useState(false);
  const [socialMember, setSocialMember] = useState(null);
  const [returnBanner, setReturnBanner] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const [colorMode, setColorMode] = useState(() => (
    localStorage.getItem('shipvote_color_mode')
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  ));
  const mobile = useMobile();
  const theme = getTheme(store.cohortWeekNum);
  const week = getCurrentWeekData(store);
  const subs = getSubmissionsList(week);

  useEffect(() => { saveStore(store); }, [store]);
  useEffect(() => { localStorage.setItem(ACTIVE_USER_KEY, activeUserId); }, [activeUserId]);
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(COLOR_MODES[colorMode]).forEach(([name, value]) => root.style.setProperty(name, value));
    root.style.colorScheme = colorMode;
    localStorage.setItem('shipvote_color_mode', colorMode);
  }, [colorMode]);

  useEffect(() => {
    const raw = localStorage.getItem(LAST_SEEN_KEY);
    const lastSeen = raw ? Number(raw) : 0;
    const { ships, kudos } = countNewSince(store, lastSeen);
    if (lastSeen && (ships > 0 || kudos > 0)) {
      const parts = [];
      if (ships > 0) parts.push(`${ships} ${ships === 1 ? 'crewmate' : 'crewmates'} shipped`);
      if (kudos > 0) parts.push(`left ${kudos} ${kudos === 1 ? 'kudo' : 'kudos'}`);
      setReturnBanner(`${parts.join(' and ')} since you were here.`);
    }
    localStorage.setItem(LAST_SEEN_KEY, String(Date.now()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenVoting = useCallback(() => setStore((s) => (s.phase === 'submit' ? openVoting(s) : s)), []);
  const handleCloseVoting = useCallback(() => setStore((s) => (s.phase === 'voting' ? closeVoting(s) : s)), []);

  const handleRate = (subId, rating, text) => {
    const member = getMember(activeUserId);
    setStore((prev) => {
      const wk = { ...prev.weeks[prev.currentWeek] };
      const sub = wk.submissions[subId];
      if (!sub) return prev;
      wk.submissions = {
        ...wk.submissions,
        [subId]: applyUserRating(sub, activeUserId, rating, {
          name: member.name,
          initials: member.initials,
          hue: member.hue,
          fg: member.fg,
          text: text || '',
        }),
      };
      return { ...prev, weeks: { ...prev.weeks, [prev.currentWeek]: wk } };
    });
  };

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--color-text-secondary)' }}>
        Loading ShipVote…
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const phaseControls = (
    <>
      {store.phase === 'submit' && subs.length > 0 && (
        <button type="button" onClick={handleOpenVoting} style={{ padding: '6px 12px', borderRadius: 'var(--border-radius-md)', border: 'none', background: '#EF9F27', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>Open voting</button>
      )}
      {store.phase === 'voting' && (
        <button type="button" onClick={handleCloseVoting} style={{ padding: '6px 12px', borderRadius: 'var(--border-radius-md)', border: 'none', background: '#1D9E75', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>Close voting</button>
      )}
      {store.phase === 'closed' && (
        <button type="button" onClick={() => setStore((s) => startNextWeek(s))} style={{ padding: '6px 12px', borderRadius: 'var(--border-radius-md)', border: 'none', background: '#7F77DD', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>Start next week</button>
      )}
    </>
  );

  const activeMember = getMember(activeUserId);

  if (presentation) {
    return (
      <PresentationMode
        store={store}
        activeUserId={activeUserId}
        profiles={store.memberProfiles}
        theme={theme}
        onClose={() => setPresentation(false)}
        onRate={handleRate}
        onAvatarClick={setSocialMember}
        mobile={mobile}
      />
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        store={store}
        activeUserId={activeUserId}
        onSwitchUser={setActiveUserId}
        view={view}
        onNavigate={setView}
        onDemo={() => setPresentation(true)}
        onEditSocials={() => setSocialMember(activeMember)}
        onAvatarClick={setSocialMember}
        mobile={mobile}
        authProfile={profile}
        onSignOut={() => signOut().catch(() => {})}
      />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {returnBanner && (
          <div style={{ padding: '10px 16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 'var(--border-radius-md)', background: '#EAF3DE', color: '#27500A', border: '1px solid #97C459' }}>
              <i className="ti ti-sparkles" style={{ fontSize: 18 }} />
              <span style={{ flex: 1, fontSize: 13 }}>Welcome back — {returnBanner}</span>
              <button type="button" onClick={() => setReturnBanner(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#27500A', padding: 4, fontSize: 16 }}>
                <i className="ti ti-x" />
              </button>
            </div>
          </div>
        )}
        <AnnouncementsBar announcements={store.announcements} dismissed={dismissed} onDismiss={(id) => setDismissed((d) => new Set([...d, id]))} />
        <TopHeader viewName={VIEWS[view]} phase={store.phase} search={search} onSearch={setSearch} phaseControls={phaseControls} onDemo={() => setPresentation(true)} mobile={mobile} colorMode={colorMode} onToggleTheme={() => setColorMode((mode) => (mode === 'dark' ? 'light' : 'dark'))} authProfile={profile} onSignOut={() => signOut().catch(() => {})} />
        {view === 'projects' && <PmView search={search} setStore={setStore} onCelebrate={(message) => setCelebration({ id: Date.now(), message })} />}
        {view === 'board' && <BoardView store={store} setStore={setStore} activeUserId={activeUserId} authUserId={user.id} search={search} profiles={store.memberProfiles} onAvatarClick={setSocialMember} onOpenVoting={handleOpenVoting} onCloseVoting={handleCloseVoting} onOpenBuildList={() => setView('reports')} onCelebrate={(message) => setCelebration({ id: Date.now(), message })} />}
        {view === 'feedback' && <FeedbackView store={store} setStore={setStore} activeUserId={activeUserId} search={search} profiles={store.memberProfiles} onAvatarClick={setSocialMember} />}
        {view === 'leaderboard' && <LeaderboardView store={store} search={search} profiles={store.memberProfiles} onAvatarClick={setSocialMember} />}
        {view === 'reports' && <ReportsView store={store} setStore={setStore} activeUserId={activeUserId} search={search} />}
        {view === 'admin' && <AdminView store={store} setStore={setStore} />}
      </main>

      {mobile && (
        <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: 56, display: 'flex', background: 'var(--color-background-primary)', borderTop: '1px solid var(--color-border-secondary)', zIndex: 50 }}>
          {Object.entries(VIEWS).map(([k]) => (
            <button key={k} type="button" onClick={() => setView(k)} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, border: 'none', background: 'transparent', color: view === k ? theme.color : 'var(--color-text-secondary)', fontSize: 10, cursor: 'pointer' }}>
              <i className={`ti ti-${VIEW_ICONS[k]}`} style={{ fontSize: 20 }} />
              {MOBILE_VIEW_LABELS[k]}
            </button>
          ))}
        </nav>
      )}

      {socialMember && (
        <SocialModal
          member={socialMember}
          profiles={store.memberProfiles}
          onClose={() => setSocialMember(null)}
          onSave={(id, form) => {
            setStore((prev) => {
              const next = { ...prev, memberProfiles: { ...prev.memberProfiles, [id]: { ...prev.memberProfiles[id], ...form } } };
                            return next;
            });
            setSocialMember(null);
          }}
        />
      )}
      {celebration && (
        <Celebration key={celebration.id} message={celebration.message} onDone={() => setCelebration(null)} />
      )}
    </div>
  );
}
