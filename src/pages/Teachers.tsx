import { useEffect, useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import apiClient from '../api/client';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Drawer from '../components/Drawer';
import Button from '../components/Button';
import Toast, { useToast } from '../components/Toast';
import { TextField } from '../components/Controls';

interface Teacher {
  id: number;
  user: number;
  username: string;
  email: string | null;
  school: number;
  department: string;
}

interface TimetableEntry {
  id: number;
  teacher: number | null;
  subject_name: string | null;
  class_name: string | null;
}

function initials(name: string) {
  const parts = name.split('_').join(' ').split(' ').filter(Boolean);
  if (parts.length === 0) return '--';
  return parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function nameOf(value: string) {
  return value.split('_').join(' ');
}

function Teachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Teacher | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [department, setDepartment] = useState('');
  const [toast, showToast] = useToast();

  useEffect(() => {
    const fetchData = async () => {
      const [teachersRes, timetableRes] = await Promise.allSettled([
        apiClient.get('/teachers/'),
        apiClient.get('/timetable/'),
      ]);
      if (teachersRes.status === 'fulfilled') {
        setTeachers(teachersRes.value.data);
        if (timetableRes.status === 'fulfilled') setEntries(timetableRes.value.data);
      } else {
        setError('Could not load teachers.');
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const teachingByTeacher = useMemo(() => {
    const map = new Map<number, { subjects: string[]; classes: string[] }>();
    entries.forEach((entry) => {
      if (entry.teacher === null) return;
      const info = map.get(entry.teacher) || { subjects: [], classes: [] };
      const subject = entry.subject_name ? nameOf(entry.subject_name) : null;
      const className = entry.class_name ? nameOf(entry.class_name) : null;
      if (subject && !info.subjects.includes(subject)) info.subjects.push(subject);
      if (className && !info.classes.includes(className)) info.classes.push(className);
      map.set(entry.teacher, info);
    });
    return map;
  }, [entries]);

  const rows = useMemo(() => {
    return teachers.map((teacher) => {
      const info = teachingByTeacher.get(teacher.id);
      return { teacher, subjects: info?.subjects || [], classes: info?.classes || [] };
    });
  }, [teachers, teachingByTeacher]);

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      rows.filter((row) => {
        if (!q) return true;
        return (
          row.teacher.username.toLowerCase().includes(q) ||
          row.teacher.department.toLowerCase().includes(q) ||
          row.subjects.some((s) => s.toLowerCase().includes(q)) ||
          row.classes.some((c) => c.toLowerCase().includes(q))
        );
      }),
    [rows, q]
  );

  const openTeacher = (teacher: Teacher) => {
    setSelected(teacher);
    setEditing(false);
    setConfirmingDelete(false);
    setDepartment(teacher.department || '');
  };

  const refresh = async () => {
    try {
      const response = await apiClient.get('/teachers/');
      setTeachers(response.data);
    } catch {
      setError('Could not load teachers.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const response = await apiClient.patch(`/teachers/${selected.id}/`, {
        department,
      });
      setTeachers((prev) => prev.map((t) => (t.id === selected.id ? response.data : t)));
      setSelected(response.data);
      setEditing(false);
      showToast('Teacher updated.');
    } catch {
      showToast('Could not update teacher.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiClient.delete(`/teachers/${selected.id}/`);
      const name = nameOf(selected.username);
      setSelected(null);
      setConfirmingDelete(false);
      showToast(`${name} removed.`);
      await refresh();
    } catch {
      showToast('Could not delete teacher.');
    } finally {
      setSaving(false);
    }
  };

  const selectedTeaching = selected ? teachingByTeacher.get(selected.id) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[38px]">
            {teachers.length > 0 ? `${teachers.length} ${teachers.length === 1 ? 'teacher' : 'teachers'}` : 'Teachers'}
          </h1>
          {teachers.length > 0 && (
            <p className="text-muted">Showing {visible.length} of {teachers.length}</p>
          )}
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={18} strokeWidth={1.8} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teachers"
            aria-label="Search teachers"
            className="min-h-[44px] w-full rounded-btn border border-line bg-white pl-[42px] pr-3.5 transition-colors duration-150 hover:border-[#c9c4be]"
          />
        </div>
      </div>

      <section className="flex flex-wrap gap-4">
        <StatCard
          variant="red"
          label="Teaching staff"
          value={teachers.length}
          note={q ? `${visible.length} match your search` : 'Across all departments'}
        />
      </section>

      {error && <p className="text-sm text-red">{error}</p>}

      {loading ? (
        <div className="flex flex-col gap-2.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3.5 rounded-panel border border-line bg-white px-3.5 py-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-btn" />
              <div className="flex grow flex-col gap-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
              <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
              <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      ) : visible.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {visible.map((row) => {
            const teacher = row.teacher;
            const tagCount = row.subjects.length + row.classes.length;
            return (
              <button
                key={teacher.id}
                type="button"
                onClick={() => openTeacher(teacher)}
                aria-label={`Open details for ${nameOf(teacher.username)}`}
                className="flex min-h-[44px] items-center justify-between gap-4 rounded-panel border border-line bg-white px-3.5 py-3 text-left transition-colors duration-150 hover:border-red"
              >
                <span className="flex min-w-0 items-center gap-3.5">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-btn font-display text-[15px] font-bold text-white ${teacher.id % 3 === 0 ? 'bg-red' : 'bg-ink'}`}>
                    {initials(teacher.username)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold capitalize">{nameOf(teacher.username)}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {teacher.department ? nameOf(teacher.department) : 'No department'}
                    </span>
                  </span>
                </span>
                <span className="hidden shrink-0 max-w-[220px] flex-wrap items-center justify-end gap-1.5 sm:flex">
                  {row.subjects.slice(0, 2).map((subject) => (
                    <span key={subject} className="whitespace-nowrap rounded-full bg-ink px-2.5 py-[3px] text-[12.5px] font-semibold text-white">
                      {subject}
                    </span>
                  ))}
                  {row.classes.slice(0, 2).map((className) => (
                    <span key={className} className="whitespace-nowrap rounded-full border border-line px-2.5 py-[3px] text-[12.5px] font-semibold text-muted">
                      {nameOf(className)}
                    </span>
                  ))}
                  {tagCount > 4 && (
                    <span className="text-[12.5px] font-semibold text-muted">+{tagCount - 4}</span>
                  )}
                  {tagCount === 0 && <span className="text-[12.5px] text-muted">No assignments</span>}
                </span>
              </button>
            );
          })}
        </div>
      ) : q ? (
        <EmptyState
          icon={Search}
          title="No teacher matches that search"
          hint="Try a different name, department, subject or class."
        />
      ) : (
        <EmptyState
          icon={Users}
          title="No teachers yet"
          hint="Teachers added to a school will appear here."
        />
      )}

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        eyebrow="Teacher details"
      >
        {selected && (
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-red font-display text-[22px] font-bold text-white">
                {initials(selected.username)}
              </span>
              <div className="min-w-0">
                <h2 className="text-[28px] capitalize">{nameOf(selected.username)}</h2>
                <p className="text-muted">{selected.email || 'No email recorded'}</p>
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="flex flex-col gap-3">
                <TextField
                  id="teacher-department"
                  label="Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
                <div className="flex flex-wrap gap-2.5">
                  <Button type="submit" variant="red" loading={saving}>Save changes</Button>
                  <Button type="button" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </form>
            ) : confirmingDelete ? (
              <div className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <p className="font-semibold">Remove this teacher?</p>
                <p className="text-[13.5px] text-muted">
                  {nameOf(selected.username)} and their login account will be deleted permanently. This cannot be undone.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="red" onClick={handleDelete} loading={saving}>Confirm delete</Button>
                  <Button onClick={() => setConfirmingDelete(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  {[
                    { label: 'Department', value: selected.department ? nameOf(selected.department) : 'None' },
                    { label: 'Email', value: selected.email || 'Not recorded' },
                    { label: 'Teacher ID', value: `#${selected.id}` },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                      <span className="shrink-0 text-muted">{row.label}</span>
                      <span className="min-w-0 truncate text-right font-semibold">{row.value}</span>
                    </div>
                  ))}
                  <div className="flex items-start justify-between gap-3 border-b border-line py-2.5">
                    <span className="shrink-0 text-muted">Subjects</span>
                    <span className="text-right font-semibold">
                      {selectedTeaching?.subjects.length ? selectedTeaching.subjects.join(', ') : 'None assigned'}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-b border-line py-2.5">
                    <span className="shrink-0 text-muted">Classes</span>
                    <span className="text-right font-semibold">
                      {selectedTeaching?.classes.length ? selectedTeaching.classes.map(nameOf).join(', ') : 'None assigned'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Button onClick={() => setEditing(true)}>Edit</Button>
                  <Button variant="red" onClick={() => setConfirmingDelete(true)}>Delete</Button>
                </div>
              </>
            )}
          </div>
        )}
      </Drawer>

      <Toast message={toast} />
    </div>
  );
}

export default Teachers;
