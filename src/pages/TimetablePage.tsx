import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarRange } from 'lucide-react';
import type { TimetableEntry, TimetableCreateData, ClassOption, SubjectOption, TeacherOption } from '../api/timetable';
import {
  fetchTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  fetchClasses,
  fetchSubjects,
  fetchTeachers,
  DAYS_OF_WEEK,
  TIME_SLOTS,
} from '../api/timetable';
import Card from '../components/Card';
import TimetableGrid from '../components/TimetableGrid';
import Drawer from '../components/Drawer';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Toast, { useToast } from '../components/Toast';
import Button from '../components/Button';
import { SelectField } from '../components/Controls';
import useCurrentUser from '../hooks/useCurrentUser';

function TimetablePage() {
  const navigate = useNavigate();
  const { user, loading: userLoading } = useCurrentUser();

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);

  const [formClass, setFormClass] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formTeacher, setFormTeacher] = useState('');
  const [formDay, setFormDay] = useState<TimetableEntry['day_of_week']>('monday');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');

  const [toast, showToast] = useToast();

  const isAdmin = user?.role === 'school_admin' || user?.role === 'super_admin';

  const canManage = isAdmin;

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user, userLoading]);

  const loadData = async () => {
    try {
      const [entriesRes, classesRes, subjectsRes, teachersRes] = await Promise.all([
        fetchTimetable(),
        fetchClasses(),
        fetchSubjects(),
        fetchTeachers(),
      ]);
      setEntries(entriesRes);
      setClasses(classesRes);
      setSubjects(subjectsRes);
      setTeachers(teachersRes);
    } catch (err) {
      showToast('Could not load timetable data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: TimetableCreateData = {
      class_assigned: Number(formClass),
      subject: Number(formSubject),
      teacher: formTeacher ? Number(formTeacher) : null,
      day_of_week: formDay,
      start_time: formStartTime,
      end_time: formEndTime,
    };

    if (user?.role === 'super_admin') {
      data.school_id = user.school_id || undefined;
    }

    try {
      if (editingEntry) {
        await updateTimetableEntry(editingEntry.id, data);
        showToast('Timetable entry updated.');
      } else {
        await createTimetableEntry(data);
        showToast('Timetable entry created.');
      }
      closeForm();
      loadData();
    } catch (err: any) {
      showToast(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || 'Could not save timetable entry.');
    }
  };

  const handleDelete = async (entry: TimetableEntry) => {
    if (!confirm('Delete this timetable entry?')) return;
    try {
      await deleteTimetableEntry(entry.id);
      showToast('Timetable entry deleted.');
      loadData();
    } catch (err) {
      showToast('Could not delete entry.');
    }
  };

  const handleEditClick = (entry: TimetableEntry) => {
    if (entry.id === 0) {
      // New entry from clicking empty slot
      setFormClass('');
      setFormSubject('');
      setFormTeacher('');
      setFormDay(entry.day_of_week);
      setFormStartTime(entry.start_time);
      setFormEndTime(entry.end_time);
      setEditingEntry(null);
      setFormOpen(true);
      return;
    }
    setFormClass(String(entry.class_assigned));
    setFormSubject(String(entry.subject));
    setFormTeacher(String(entry.teacher || ''));
    setFormDay(entry.day_of_week);
    setFormStartTime(entry.start_time);
    setFormEndTime(entry.end_time);
    setEditingEntry(entry);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setFormClass('');
    setFormSubject('');
    setFormTeacher('');
    setFormDay('monday');
    setFormStartTime('');
    setFormEndTime('');
    setEditingEntry(null);
  };

  // Backend handles all filtering: students see only their enrolled class,
  // teachers see all entries in their school, admins see all in their school
  const filteredEntries = entries;

  if (userLoading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-80 w-full rounded-card" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="flex flex-col gap-5">
      <Card>
        {loading ? (
          <Skeleton className="h-80 w-full rounded-panel" />
        ) : filteredEntries.length > 0 || canManage ? (
          <TimetableGrid
            entries={filteredEntries}
            editable={canManage}
            onEdit={handleEditClick}
            onDelete={canManage ? handleDelete : undefined}
            canEdit={canManage}
            userRole={user.role}
          />
        ) : (
          <EmptyState
            icon={CalendarRange}
            title="No timetable entries yet"
            hint="Entries appear here once they are added for your class or school."
          />
        )}
      </Card>

      {!canManage && filteredEntries.length > 0 && (
        <p className="text-[13.5px] text-muted">
          {user.role === 'student' ? 'Your class timetable is shown above.' : 'Timetable entries for your school are shown above.'}
        </p>
      )}

      <Drawer
        open={formOpen}
        onClose={closeForm}
        eyebrow={editingEntry ? 'Edit entry' : 'New entry'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <SelectField
            id="tt-class"
            label="Class"
            value={formClass}
            onChange={(e) => setFormClass(e.target.value)}
            emptyOption="-- Select Class --"
            options={classes.map((c) => ({ value: String(c.id), label: c.name }))}
            required
          />
          <SelectField
            id="tt-subject"
            label="Subject"
            value={formSubject}
            onChange={(e) => setFormSubject(e.target.value)}
            emptyOption="-- Select Subject --"
            options={subjects.map((s) => ({ value: String(s.id), label: `${s.name} (${s.code})` }))}
            required
          />
          <SelectField
            id="tt-teacher"
            label="Teacher"
            value={formTeacher}
            onChange={(e) => setFormTeacher(e.target.value)}
            emptyOption="-- Optional --"
            options={teachers.map((t) => ({ value: String(t.id), label: `${t.username}${t.department ? ` (${t.department})` : ''}` }))}
          />
          <SelectField
            id="tt-day"
            label="Day"
            value={formDay}
            onChange={(e) => setFormDay(e.target.value as TimetableEntry['day_of_week'])}
            emptyOption={undefined}
            options={DAYS_OF_WEEK.map((d) => ({ value: d.value, label: d.label }))}
            required
          />
          <div className="grid gap-3.5 sm:grid-cols-2">
            <SelectField
              id="tt-start"
              label="Start time"
              value={formStartTime}
              onChange={(e) => setFormStartTime(e.target.value)}
              emptyOption="-- Select --"
              options={TIME_SLOTS.slice(0, -1).map((t) => ({ value: t, label: t }))}
              required
            />
            <SelectField
              id="tt-end"
              label="End time"
              value={formEndTime}
              onChange={(e) => setFormEndTime(e.target.value)}
              emptyOption="-- Select --"
              options={TIME_SLOTS.slice(1).map((t) => ({ value: t, label: t }))}
              required
            />
          </div>
          <div className="flex gap-2.5 pt-1">
            <Button type="submit" variant="red">{editingEntry ? 'Update entry' : 'Create entry'}</Button>
            <Button type="button" onClick={closeForm}>Cancel</Button>
          </div>
        </form>
      </Drawer>

      <Toast message={toast} />
    </div>
  );
}

export default TimetablePage;
