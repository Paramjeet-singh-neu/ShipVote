import { useState, useEffect, useRef } from 'react';
import { ANNOUNCEMENT_STYLES, PHASE_COLORS, PHASE_LABELS, KUDOS_TYPES } from './constants.js';
import { scoreColor, socialUrl, mergeProfile } from './utils.js';

export function Avatar({ member, size = 32, active, onClick, style = {} }) {
  const s = {
    width: size,
    height: size,
    borderRadius: '50%',
    background: member.hue,
    color: member.fg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: size * 0.35,
    fontWeight: 700,
    flexShrink: 0,
    cursor: onClick ? 'pointer' : 'default',
    border: active ? `2px solid var(--color-text-primary)` : '2px solid transparent',
    outline: active ? '2px solid var(--color-border-tertiary)' : 'none',
    outlineOffset: 2,
    ...style,
  };
  return (
    <div role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} style={s} onClick={onClick} onKeyDown={(e) => e.key === 'Enter' && onClick?.()}>
      {member.initials}
    </div>
  );
}

export function Tag({ children, color, bg }) {
  return (
    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: bg || 'var(--color-background-secondary)', color: color || 'var(--color-text-secondary)', border: '1px solid var(--color-border-secondary)' }}>
      {children}
    </span>
  );
}

export function ScoreBar({ value, height = 6 }) {
  const pct = Math.min(100, (value / 10) * 100);
  const fill = scoreColor(value);
  return (
    <div style={{ height, background: 'var(--color-border-secondary)', borderRadius: 99, overflow: 'hidden', width: '100%' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: fill, borderRadius: 99, transition: 'width 0.3s' }} />
    </div>
  );
}

export function TenRater({ value, onChange, blockSize = 28, disabled }) {
  const [hover, setHover] = useState(0);
  const active = hover || value || 0;
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }} onMouseLeave={() => setHover(0)}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        const filled = n <= active;
        const col = filled ? scoreColor(n) : 'var(--color-border-secondary)';
        return (
          <button
            key={n}
            type="button"
            disabled={disabled}
            onMouseEnter={() => !disabled && setHover(n)}
            onClick={() => !disabled && onChange?.(n)}
            style={{
              width: blockSize,
              height: blockSize,
              border: `1px solid ${col}`,
              background: filled ? col : 'var(--color-background-primary)',
              color: filled ? '#fff' : 'var(--color-text-secondary)',
              borderRadius: 4,
              fontSize: blockSize * 0.35,
              fontWeight: 600,
              cursor: disabled ? 'not-allowed' : 'pointer',
              padding: 0,
              opacity: disabled ? 0.5 : 1,
            }}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}

export function Countdown({ deadline, label, onZero, urgentHours = 6, enabled = true }) {
  const [now, setNow] = useState(Date.now());
  const firedRef = useRef(false);
  const deadlineRef = useRef(deadline);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (deadlineRef.current !== deadline) {
    deadlineRef.current = deadline;
    firedRef.current = false;
  }

  const diff = Math.max(0, deadline - now);
  const urgent = diff > 0 && diff < urgentHours * 3600000;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  useEffect(() => {
    if (diff === 0 && enabled && onZero && !firedRef.current) {
      firedRef.current = true;
      onZero();
    }
  }, [diff, onZero, enabled]);

  return (
    <div style={{ flex: 1, minWidth: 140, padding: '10px 14px', borderRadius: 'var(--border-radius-md)', background: urgent ? '#FAECE7' : 'var(--color-background-secondary)', color: urgent ? '#712B13' : 'var(--color-text-primary)', border: '1px solid var(--color-border-secondary)' }}>
      <div style={{ fontSize: 11, color: urgent ? '#712B13' : 'var(--color-text-secondary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
        {label}
        {urgent && diff > 0 && <span style={{ fontSize: 10, background: '#D85A30', color: '#fff', padding: '1px 6px', borderRadius: 99 }}>Urgent</span>}
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
        {diff === 0 ? 'Ended' : `${days}d ${hours}h ${mins}m ${secs}s`}
      </div>
    </div>
  );
}

export function SocialLinks({ member, profiles, compact }) {
  const p = mergeProfile(member, profiles);
  const items = [
    { key: 'github', label: 'GitHub', icon: 'ti-brand-github' },
    { key: 'linkedin', label: 'LinkedIn', icon: 'ti-brand-linkedin' },
    { key: 'twitter', label: 'X', icon: 'ti-brand-x' },
    { key: 'website', label: 'Web', icon: 'ti-world' },
    { key: 'email', label: 'Email', icon: 'ti-mail' },
  ].filter((i) => p[i.key]);
  if (!items.length) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: compact ? 4 : 6 }}>
      {items.map((i) => (
        <a key={i.key} href={socialUrl(i.key, p[i.key])} target="_blank" rel="noreferrer" style={{ fontSize: 11, padding: compact ? '3px 8px' : '4px 10px', borderRadius: 99, border: '1px solid var(--color-border-secondary)', textDecoration: 'none', color: 'var(--color-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <i className={`ti ${i.icon}`} style={{ fontSize: 12 }} />
          {!compact && i.label}
        </a>
      ))}
    </div>
  );
}

export function AnnouncementsBar({ announcements, dismissed, onDismiss }) {
  const visible = announcements.filter((a) => !dismissed.has(a.id)).slice(0, 2);
  if (!visible.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 16px 0' }}>
      {visible.map((a) => {
        const st = ANNOUNCEMENT_STYLES[a.type] || ANNOUNCEMENT_STYLES.info;
        return (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 'var(--border-radius-md)', background: st.bg, color: st.fg, border: `1px solid ${st.border}` }}>
            <i className={`ti ${st.icon}`} style={{ fontSize: 18 }} />
            <span style={{ flex: 1, fontSize: 13 }}>{a.text}</span>
            <button type="button" onClick={() => onDismiss(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: st.fg, padding: 4, fontSize: 16 }}>
              <i className="ti ti-x" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Celebration({ message, onDone }) {
  const [burst, setBurst] = useState(false);
  const colors = ['#7F77DD', '#1D9E75', '#EF9F27', '#D85A30', '#378ADD', '#ED93B1'];
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setBurst(true));
    const timer = setTimeout(() => onDoneRef.current?.(), 2600);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div aria-live="polite" style={{ position: 'fixed', inset: 0, zIndex: 300, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2;
        const distance = 90 + (i % 5) * 24;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance + 70;
        return (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '46%',
              width: i % 3 === 0 ? 10 : 7,
              height: i % 3 === 0 ? 5 : 9,
              borderRadius: i % 2 ? '50%' : 2,
              background: colors[i % colors.length],
              opacity: burst ? 0 : 1,
              transform: burst
                ? `translate(${x}px, ${y}px) rotate(${i * 47}deg)`
                : 'translate(0, 0) rotate(0deg)',
              transition: `transform ${900 + (i % 4) * 120}ms cubic-bezier(.18,.8,.25,1), opacity 1.5s ease ${350 + (i % 3) * 80}ms`,
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 24,
          transform: burst ? 'translate(-50%, 0)' : 'translate(-50%, -20px)',
          opacity: burst ? 1 : 0,
          transition: 'transform 250ms ease, opacity 250ms ease',
          maxWidth: 'calc(100vw - 32px)',
          padding: '11px 18px',
          borderRadius: 99,
          background: '#1D9E75',
          color: '#fff',
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          fontSize: 14,
          fontWeight: 800,
          textAlign: 'center',
        }}
      >
        {message}
      </div>
    </div>
  );
}

export function KudosRow({ kudos, targetId, ownerId, activeUserId, onToggle }) {
  const data = (kudos && kudos[targetId]) || {};
  const isOwn = ownerId === activeUserId;
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
      {KUDOS_TYPES.map((k) => {
        const list = data[k.key] || [];
        const count = list.length;
        const reacted = list.some((r) => r.userId === activeUserId);
        return (
          <button
            key={k.key}
            type="button"
            disabled={isOwn}
            title={isOwn ? "You can't react to your own ship" : k.label}
            onClick={() => !isOwn && onToggle(targetId, k.key)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 9px',
              borderRadius: 99,
              border: `1px solid ${reacted ? 'var(--color-text-primary)' : 'var(--color-border-secondary)'}`,
              background: reacted ? 'var(--color-background-secondary)' : 'var(--color-background-primary)',
              color: 'var(--color-text-primary)',
              cursor: isOwn ? 'not-allowed' : 'pointer',
              fontSize: 13,
              fontWeight: 600,
              opacity: isOwn ? 0.45 : 1,
              lineHeight: 1.4,
            }}
          >
            <span style={{ fontSize: 14 }}>{k.emoji}</span>
            {count > 0 && <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function PhaseBadge({ phase, small }) {
  const color = PHASE_COLORS[phase] || '#888';
  return (
    <span style={{ fontSize: small ? 11 : 12, padding: small ? '2px 8px' : '4px 10px', borderRadius: 99, background: `${color}22`, color, border: `1px solid ${color}55`, fontWeight: 600, whiteSpace: 'nowrap' }}>
      {PHASE_LABELS[phase]}
    </span>
  );
}

export function TopHeader({ viewName, phase, search, onSearch, phaseControls, onDemo, mobile, colorMode, onToggleTheme, authProfile, onSignOut }) {
  return (
    <div style={{ display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: mobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: mobile ? 10 : 0, padding: '10px 16px', borderBottom: '1px solid var(--color-border-secondary)', background: 'var(--color-background-primary)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontWeight: 700, fontSize: 15 }}>{viewName}</span>
          <PhaseBadge phase={phase} small />
        </div>
        {mobile && authProfile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {authProfile.display_name}
            </span>
            <button type="button" onClick={onSignOut} style={{ padding: '4px 8px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', cursor: 'pointer', fontSize: 11 }}>
              Sign out
            </button>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: 'center', gap: 8, flex: mobile ? undefined : 1, justifyContent: 'flex-end' }}>
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search…"
          style={{ padding: '6px 12px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)', fontSize: 13, width: mobile ? '100%' : 180 }}
        />
        {phaseControls}
        <button
          type="button"
          onClick={onToggleTheme}
          title={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
          aria-label={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
          style={{ width: 34, height: 32, flexShrink: 0, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)', cursor: 'pointer', fontSize: 16 }}
        >
          <i className={`ti ti-${colorMode === 'dark' ? 'sun' : 'moon'}`} />
        </button>
        <button type="button" onClick={onDemo} style={{ padding: '6px 14px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
          <i className="ti ti-presentation" style={{ marginRight: 4 }} />
          Demo
        </button>
      </div>
    </div>
  );
}

export function EmailLog({ log }) {
  const icons = { welcome: 'ti-mail', reminder: 'ti-clock', voting: 'ti-star', results: 'ti-trophy' };
  if (!log.length) return <p style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>No emails sent yet.</p>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
      {log.map((e) => (
        <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)' }}>
          <i className={`ti ${icons[e.type] || 'ti-mail'}`} style={{ fontSize: 18, color: 'var(--color-text-secondary)' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{e.subject}</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{e.recipients} recipients · {new Date(e.ts).toLocaleString()}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SocialModal({ member, profiles, onSave, onClose }) {
  const p = mergeProfile(member, profiles);
  const [form, setForm] = useState({
    bio: p.bio || '',
    github: p.github || '',
    linkedin: p.linkedin || '',
    twitter: p.twitter || '',
    website: p.website || '',
    email: p.email || '',
  });
  if (!member) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={onClose}>
      <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', padding: 24, width: '100%', maxWidth: 420, border: '1px solid var(--color-border-secondary)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <Avatar member={member} size={36} />
          <span style={{ fontWeight: 700, fontSize: 16 }}>{member.name}</span>
        </div>
        {[
          { key: 'bio', label: 'Bio', placeholder: 'Short bio' },
          { key: 'github', label: 'GitHub', placeholder: 'github.com/username' },
          { key: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/username' },
          { key: 'twitter', label: 'X', placeholder: 'x.com/username' },
          { key: 'website', label: 'Website', placeholder: 'yoursite.com' },
          { key: 'email', label: 'Email', placeholder: 'you@example.com' },
        ].map((f) => (
          <label key={f.key} style={{ display: 'block', marginBottom: 12, fontSize: 12 }}>
            <span style={{ color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>{f.label}</span>
            <input value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={{ width: '100%', padding: '8px 10px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)', fontSize: 13 }} />
          </label>
        ))}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer' }}>Cancel</button>
          <button type="button" onClick={() => onSave(member.id, form)} style={{ padding: '8px 16px', borderRadius: 'var(--border-radius-md)', border: 'none', background: '#7F77DD', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>Save</button>
        </div>
      </div>
    </div>
  );
}

export function ProjectLinks({ sub, compact }) {
  const pad = compact ? '3px 8px' : '4px 10px';
  const style = { fontSize: 11, padding: pad, borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', textDecoration: 'none', color: 'var(--color-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 };
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
      {sub.links?.pr && (
        <a href={sub.links.pr} target="_blank" rel="noreferrer" style={style}>
          <i className="ti ti-git-pull-request" /> PR
        </a>
      )}
      {sub.demo_url && (
        <a href={sub.demo_url} target="_blank" rel="noreferrer" style={{ ...style, borderColor: '#97C459', color: '#27500A', background: '#EAF3DE' }}>
          <i className="ti ti-world" /> Live
        </a>
      )}
      {sub.links?.github && (
        <a href={sub.links.github} target="_blank" rel="noreferrer" style={style}>
          <i className="ti ti-brand-github" /> Repo
        </a>
      )}
    </div>
  );
}

export function SubmissionCard({ sub, activeUserId, profiles, theme, expanded, onToggle, searchActive, isWinner, phase, kudos, onKudo }) {
  const isYou = sub.userId === activeUserId;
  const member = { id: sub.userId, name: sub.name, initials: sub.initials, hue: sub.hue, fg: sub.fg };
  const avg = sub.avgRating || 0;
  const showScore = phase !== 'submit' && avg > 0;
  return (
    <div
      onClick={onToggle}
      style={{
        border: isWinner ? '2px solid #FAC775' : '1px solid var(--color-border-secondary)',
        borderTop: `4px solid ${sub.hue}`,
        borderRadius: 'var(--border-radius-lg)',
        padding: 14,
        background: 'var(--color-background-primary)',
        cursor: 'pointer',
        position: 'relative',
      }}
    >
      {isWinner && <span style={{ position: 'absolute', top: 8, right: 8, fontSize: 18 }}>🏆</span>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Avatar member={member} size={32} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{sub.name}</span>
            {isYou && <Tag bg="#EEEDFE" color="#3C3489">you</Tag>}
            {sub.ai?.type && <Tag bg={theme?.bg} color={theme?.fg}>{sub.ai.type}</Tag>}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{sub.title}</div>
      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 8, lineHeight: 1.4 }}>{sub.ai?.tldr}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
        {(sub.ai?.tags || []).slice(0, 3).map((t) => <Tag key={t}>{t}</Tag>)}
      </div>
      {showScore && <div style={{ marginBottom: 8 }}><ScoreBar value={avg} /></div>}
      <ProjectLinks sub={sub} />
      {onKudo && (
        <div style={{ marginTop: 10 }}>
          <KudosRow kudos={kudos} targetId={sub.id} ownerId={sub.userId} activeUserId={activeUserId} onToggle={onKudo} />
        </div>
      )}
      {expanded && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--color-border-secondary)' }} onClick={(e) => e.stopPropagation()}>
          <p style={{ fontSize: 13, lineHeight: 1.5, margin: '0 0 10px' }}>{sub.desc}</p>
          {sub.ai?.impact && <Tag bg="#EAF3DE" color="#27500A">Impact: {sub.ai.impact}</Tag>}
          <div style={{ marginTop: 10 }}>
            <SocialLinks member={mergeProfile({ ...member, ...profiles[sub.userId] }, profiles)} profiles={profiles} />
          </div>
          {(sub.comments || []).length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Comments</div>
              {sub.comments.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 12 }}>
                  <Avatar member={{ initials: c.initials, hue: c.hue, fg: c.fg }} size={24} />
                  <div>
                    <span style={{ fontWeight: 600 }}>{c.from}</span>
                    <span style={{ color: 'var(--color-text-secondary)', marginLeft: 6 }}>{c.rating}/10</span>
                    <p style={{ margin: '2px 0 0', color: 'var(--color-text-secondary)' }}>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
