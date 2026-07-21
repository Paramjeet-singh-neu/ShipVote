import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './lib/auth.jsx';
import { TASK_STATUSES, statusLabel, supabase } from './lib/supabase.js';
import { appendActivity } from './utils.js';
import { Tag } from './components.jsx';

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 'var(--border-radius-md)',
  border: '1px solid var(--color-border-secondary)',
  background: 'var(--color-background-secondary)',
  color: 'var(--color-text-primary)',
  fontSize: 13,
};

const STATUS_COLORS = {
  todo: { bg: '#EEEDFE', fg: '#3C3489' },
  in_progress: { bg: '#FAEEDA', fg: '#633806' },
  done: { bg: '#EAF3DE', fg: '#27500A' },
};

const ONBOARDING_KEY = 'shipvote_onboarding_v1';

export default function PmView({ search = '', setStore, onCelebrate }) {
  const { user, profile } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filterProject, setFilterProject] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskEditForm, setTaskEditForm] = useState({ title: '', description: '' });
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    project_id: '',
    status: 'todo',
    assignee_id: '',
  });
  const [showOnboarding, setShowOnboarding] = useState(() => localStorage.getItem(ONBOARDING_KEY) !== 'done');

  const refresh = useCallback(async ({ quiet = false } = {}) => {
    if (!supabase) return;
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const [profilesRes, projectsRes, tasksRes] = await Promise.all([
        supabase.from('profiles').select('*').order('display_name'),
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('tasks').select('*').order('updated_at', { ascending: false }),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (projectsRes.error) throw projectsRes.error;
      if (tasksRes.error) throw tasksRes.error;
      setProfiles(profilesRes.data || []);
      setProjects(projectsRes.data || []);
      setTasks(tasksRes.data || []);
      setTaskForm((prev) => {
        if (prev.project_id) return prev;
        const firstActive = projectsRes.data?.find((p) => !p.archived)?.id || projectsRes.data?.[0]?.id || '';
        return firstActive ? { ...prev, project_id: firstActive } : prev;
      });
    } catch (err) {
      setError(err.message || 'Failed to load projects/tasks');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!supabase) return undefined;
    const channel = supabase
      .channel('pm-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => refresh({ quiet: true }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => refresh({ quiet: true }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => refresh({ quiet: true }))
      .subscribe();
    const poll = setInterval(() => refresh({ quiet: true }), 15000);
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const profileMap = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p])), [profiles]);
  const activeProjects = projects.filter((p) => !p.archived);
  const archivedProjects = projects.filter((p) => p.archived);
  const fullyShippedProjects = activeProjects.filter((project) => {
    const projectTasks = tasks.filter((task) => task.project_id === project.id);
    return projectTasks.length > 0 && projectTasks.every((task) => task.status === 'done');
  });

  const myOpenTasks = tasks.filter((t) => t.assignee_id === user?.id && t.status !== 'done');
  const nextMove = myOpenTasks[0] || tasks.find((t) => t.status !== 'done');

  const filteredTasks = tasks.filter((t) => {
    if (filterProject !== 'all' && t.project_id !== filterProject) return false;
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterAssignee === 'unassigned' && t.assignee_id) return false;
    if (filterAssignee !== 'all' && filterAssignee !== 'unassigned' && t.assignee_id !== filterAssignee) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = `${t.title} ${t.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const dismissOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, 'done');
    setShowOnboarding(false);
  };

  const saveProject = async (e) => {
    e.preventDefault();
    if (!projectForm.name.trim()) return;
    setError('');
    try {
      if (editingProjectId) {
        const { error: updateError } = await supabase
          .from('projects')
          .update({ name: projectForm.name.trim(), description: projectForm.description.trim() })
          .eq('id', editingProjectId);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from('projects').insert({
          name: projectForm.name.trim(),
          description: projectForm.description.trim(),
          owner_id: user.id,
        });
        if (insertError) throw insertError;
      }
      setProjectForm({ name: '', description: '' });
      setEditingProjectId(null);
      await refresh({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not save project');
    }
  };

  const archiveProject = async (project, archived) => {
    setError('');
    try {
      const { error: updateError } = await supabase.from('projects').update({ archived }).eq('id', project.id);
      if (updateError) throw updateError;
      await refresh({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not update project');
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !taskForm.project_id) return;
    setError('');
    try {
      const { error: insertError } = await supabase.from('tasks').insert({
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        project_id: taskForm.project_id,
        status: taskForm.status,
        assignee_id: taskForm.assignee_id || null,
        created_by: user.id,
      });
      if (insertError) throw insertError;
      setTaskForm((prev) => ({ ...prev, title: '', description: '', status: 'todo', assignee_id: '' }));
      await refresh({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not create task');
    }
  };

  const saveTaskEdit = async (taskId) => {
    if (!taskEditForm.title.trim()) return;
    setError('');
    try {
      const { error: updateError } = await supabase.from('tasks').update({
        title: taskEditForm.title.trim(),
        description: taskEditForm.description.trim(),
      }).eq('id', taskId);
      if (updateError) throw updateError;
      setEditingTaskId(null);
      await refresh({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not update task');
    }
  };

  const updateTask = async (taskId, patch) => {
    setError('');
    try {
      const existing = tasks.find((t) => t.id === taskId);
      const { error: updateError } = await supabase.from('tasks').update(patch).eq('id', taskId);
      if (updateError) throw updateError;
      if (
        setStore
        && patch.status === 'done'
        && existing
        && existing.status !== 'done'
      ) {
        const initials = (profile?.display_name || 'U')
          .split(/\s+/)
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        setStore((prev) => appendActivity(prev, {
          type: 'task_completed',
          actorId: user.id,
          actorName: profile?.display_name || profile?.email || 'Crewmate',
          actorInitials: initials || 'SV',
          actorHue: '#7F77DD',
          actorFg: '#3C3489',
          itemId: taskId,
          itemTitle: existing.title,
        }));
      }
      if (patch.status === 'done' && existing && existing.status !== 'done') {
        const project = projects.find((item) => item.id === existing.project_id);
        const projectTasks = tasks.filter((task) => task.project_id === existing.project_id);
        const completesProject = projectTasks.length > 0
          && projectTasks.every((task) => task.id === taskId || task.status === 'done');
        onCelebrate?.(
          completesProject
            ? `Full project shipped! ${project?.name || 'The crew'} is complete 🎉`
            : 'Nice ship! Task completed 🚀',
        );
      }
      await refresh({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not update task');
    }
  };

  const deleteTask = async (taskId) => {
    setError('');
    try {
      const { error: deleteError } = await supabase.from('tasks').delete().eq('id', taskId);
      if (deleteError) throw deleteError;
      await refresh({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not delete task');
    }
  };

  return (
    <div style={{ padding: 16, flex: 1, overflow: 'auto', paddingBottom: 80 }}>
      <header style={{ marginBottom: 18, display: 'flex', gap: 12, alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Projects & tasks</h2>
          <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 13 }}>
            Shared cohort workspace for {profile?.display_name || 'you'}. Create projects, assign work, and move tasks through To do → In progress → Done.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refresh()}
          disabled={loading || refreshing}
          style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', cursor: loading || refreshing ? 'wait' : 'pointer', fontSize: 12, fontWeight: 600 }}
        >
          <i className="ti ti-refresh" style={{ marginRight: 4 }} />
          {refreshing ? 'Syncing…' : 'Refresh'}
        </button>
      </header>

      {showOnboarding && (
        <div style={{ marginBottom: 14, padding: 14, borderRadius: 'var(--border-radius-lg)', border: '1px solid #AFA9EC', background: '#EEEDFE' }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: '#3C3489', marginBottom: 6 }}>Quick start</div>
          <ol style={{ margin: '0 0 10px', paddingLeft: 18, fontSize: 13, color: '#3C3489', lineHeight: 1.5 }}>
            <li>Create a project</li>
            <li>Add a task with a title and description</li>
            <li>Assign a classmate from the dropdown</li>
            <li>Filter the task list by project, status, or assignee</li>
          </ol>
          <button type="button" onClick={dismissOnboarding} style={{ padding: '6px 12px', border: 'none', borderRadius: 'var(--border-radius-md)', background: '#7F77DD', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>
            Got it
          </button>
        </div>
      )}

      {nextMove && (
        <div style={{ marginBottom: 14, padding: '12px 14px', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: 0.4 }}>Your next move</div>
            <div style={{ fontWeight: 700, marginTop: 2 }}>{nextMove.title}</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 2 }}>
              {statusLabel(nextMove.status)} · {projects.find((p) => p.id === nextMove.project_id)?.name || 'Project'}
            </div>
          </div>
          {nextMove.status !== 'in_progress' && (
            <button type="button" onClick={() => updateTask(nextMove.id, { status: 'in_progress' })} style={{ padding: '7px 12px', borderRadius: 'var(--border-radius-md)', border: 'none', background: '#EF9F27', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>
              Start
            </button>
          )}
          {nextMove.status !== 'done' && (
            <button type="button" onClick={() => updateTask(nextMove.id, { status: 'done' })} style={{ padding: '7px 12px', borderRadius: 'var(--border-radius-md)', border: 'none', background: '#1D9E75', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>
              Mark done
            </button>
          )}
        </div>
      )}

      {error && (
        <div style={{ marginBottom: 14, padding: 12, borderRadius: 'var(--border-radius-md)', background: '#FAECE7', color: '#712B13', border: '1px solid #F0997B', fontSize: 13 }}>
          {error}
        </div>
      )}

      {fullyShippedProjects.map((project) => (
        <div key={project.id} style={{ marginBottom: 14, padding: '12px 14px', borderRadius: 'var(--border-radius-lg)', background: 'linear-gradient(135deg, #EAF3DE, var(--color-background-primary))', color: '#27500A', border: '1px solid #97C459', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🎉</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800 }}>Full project shipped!</div>
            <div style={{ marginTop: 2, fontSize: 12 }}>{project.name} is 100% done. That’s a crew win.</div>
          </div>
        </div>
      ))}

      <section style={{ marginBottom: 22, padding: 14, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>{editingProjectId ? 'Edit project' : 'Create project'}</h3>
        <form onSubmit={saveProject} style={{ display: 'grid', gap: 8 }}>
          <input required value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} placeholder="Project name" style={inputStyle} />
          <textarea value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} placeholder="Description" rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="submit" style={{ padding: '8px 14px', border: 'none', borderRadius: 'var(--border-radius-md)', background: '#7F77DD', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              {editingProjectId ? 'Save project' : 'Create project'}
            </button>
            {editingProjectId && (
              <button type="button" onClick={() => { setEditingProjectId(null); setProjectForm({ name: '', description: '' }); }} style={{ padding: '8px 14px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer' }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Active projects ({activeProjects.length})</h3>
        {loading ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>Loading…</p>
        ) : activeProjects.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>No projects yet — create the first one above.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
            {activeProjects.map((project) => {
              const count = tasks.filter((t) => t.project_id === project.id).length;
              const done = tasks.filter((t) => t.project_id === project.id && t.status === 'done').length;
              return (
                <div key={project.id} style={{ padding: 12, border: done === count && count > 0 ? '2px solid #97C459' : '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)', background: done === count && count > 0 ? '#EAF3DE22' : 'transparent' }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{project.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', minHeight: 34 }}>{project.description || 'No description'}</div>
                  <div style={{ margin: '8px 0', fontSize: 12, color: done === count && count > 0 ? '#1D9E75' : 'inherit', fontWeight: done === count && count > 0 ? 700 : 400 }}>
                    {done === count && count > 0 ? `Full project shipped 🎉 · ${done}/${count} done` : `${done}/${count} tasks done`}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => { setEditingProjectId(project.id); setProjectForm({ name: project.name, description: project.description || '' }); }} style={{ padding: '5px 10px', borderRadius: 99, border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer', fontSize: 11 }}>Edit</button>
                    <button type="button" onClick={() => archiveProject(project, true)} style={{ padding: '5px 10px', borderRadius: 99, border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer', fontSize: 11 }}>Archive</button>
                    <button type="button" onClick={() => setFilterProject(project.id)} style={{ padding: '5px 10px', borderRadius: 99, border: '1px solid #AFA9EC', background: '#EEEDFE', color: '#3C3489', cursor: 'pointer', fontSize: 11 }}>Filter tasks</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {archivedProjects.length > 0 && (
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Archived: {archivedProjects.map((p) => p.name).join(', ')}{' '}
            {archivedProjects.map((p) => (
              <button key={p.id} type="button" onClick={() => archiveProject(p, false)} style={{ marginLeft: 6, border: 'none', background: 'none', color: '#7F77DD', cursor: 'pointer', fontSize: 12 }}>restore {p.name}</button>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginBottom: 22, padding: 14, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Create task</h3>
        <form onSubmit={createTask} style={{ display: 'grid', gap: 8 }}>
          <input required value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="Task title" style={inputStyle} />
          <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="Description" rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
            <select required value={taskForm.project_id} onChange={(e) => setTaskForm({ ...taskForm, project_id: e.target.value })} style={inputStyle}>
              <option value="">Select project</option>
              {activeProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })} style={inputStyle}>
              {TASK_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <select value={taskForm.assignee_id} onChange={(e) => setTaskForm({ ...taskForm, assignee_id: e.target.value })} style={inputStyle}>
              <option value="">Unassigned</option>
              {profiles.map((p) => <option key={p.id} value={p.id}>{p.display_name} (@{p.username})</option>)}
            </select>
          </div>
          <button type="submit" disabled={!activeProjects.length} style={{ width: 'fit-content', padding: '8px 14px', border: 'none', borderRadius: 'var(--border-radius-md)', background: '#1D9E75', color: '#fff', fontWeight: 700, cursor: activeProjects.length ? 'pointer' : 'not-allowed', opacity: activeProjects.length ? 1 : 0.5 }}>
            Add task
          </button>
        </form>
      </section>

      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>Task list ({filteredTasks.length})</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="all">All projects</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}{p.archived ? ' (archived)' : ''}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="all">All statuses</option>
              {TASK_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <select value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="all">All assignees</option>
              <option value="unassigned">Unassigned</option>
              {profiles.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}
            </select>
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>
            {tasks.length === 0 ? 'No tasks yet — create one above.' : 'No tasks match these filters.'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredTasks.map((task) => {
              const project = projects.find((p) => p.id === task.project_id);
              const assignee = task.assignee_id ? profileMap[task.assignee_id] : null;
              const colors = STATUS_COLORS[task.status] || STATUS_COLORS.todo;
              const editing = editingTaskId === task.id;
              return (
                <div key={task.id} style={{ padding: 12, border: '1px solid var(--color-border-secondary)', borderRadius: 'var(--border-radius-md)' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      {editing ? (
                        <div style={{ display: 'grid', gap: 8 }}>
                          <input value={taskEditForm.title} onChange={(e) => setTaskEditForm({ ...taskEditForm, title: e.target.value })} style={inputStyle} />
                          <textarea value={taskEditForm.description} onChange={(e) => setTaskEditForm({ ...taskEditForm, description: e.target.value })} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" onClick={() => saveTaskEdit(task.id)} style={{ padding: '6px 10px', border: 'none', borderRadius: 'var(--border-radius-md)', background: '#7F77DD', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>Save</button>
                            <button type="button" onClick={() => setEditingTaskId(null)} style={{ padding: '6px 10px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer', fontSize: 12 }}>Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ fontWeight: 700 }}>{task.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>{task.description || 'No description'}</div>
                          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                            <Tag bg={colors.bg} color={colors.fg}>{statusLabel(task.status)}</Tag>
                            <Tag>{project?.name || 'Unknown project'}</Tag>
                            <Tag>{assignee ? `Assigned: ${assignee.display_name}` : 'Unassigned'}</Tag>
                          </div>
                        </>
                      )}
                    </div>
                    <div style={{ display: 'grid', gap: 6, minWidth: 150 }}>
                      <select value={task.status} onChange={(e) => updateTask(task.id, { status: e.target.value })} style={inputStyle}>
                        {TASK_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                      <select value={task.assignee_id || ''} onChange={(e) => updateTask(task.id, { assignee_id: e.target.value || null })} style={inputStyle}>
                        <option value="">Unassigned</option>
                        {profiles.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}
                      </select>
                      {!editing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTaskId(task.id);
                            setTaskEditForm({ title: task.title, description: task.description || '' });
                          }}
                          style={{ padding: '6px 10px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer', fontSize: 12 }}
                        >
                          Edit
                        </button>
                      )}
                      <button type="button" onClick={() => deleteTask(task.id)} style={{ padding: '6px 10px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-border-secondary)', background: 'transparent', cursor: 'pointer', fontSize: 12 }}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
