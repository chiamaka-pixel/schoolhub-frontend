import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import PageHeader from '../components/PageHeader';
import TimetableGrid from '../components/TimetableGrid';
import useCurrentUser from '../hooks/useCurrentUser';

function TimetablePage() {
  const navigate = useNavigate();
  const { user, loading: userLoading } = useCurrentUser();

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);

  const [formClass, setFormClass] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formTeacher, setFormTeacher] = useState('');
  const [formDay, setFormDay] = useState<TimetableEntry['day_of_week']>('monday');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');

  const isAdmin = user?.role === 'school_admin' || user?.role === 'super_admin';
  const isTeacher = user?.role === 'teacher';
  const isStudent = user?.role === 'student';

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
      setError('Could not load timetable data.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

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
        setMessage('Timetable entry updated successfully.');
      } else {
        await createTimetableEntry(data);
        setMessage('Timetable entry created successfully.');
      }
      setShowForm(false);
      resetForm();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || 'Could not save timetable entry.');
    }
  };

  const handleDelete = async (entry: TimetableEntry) => {
    if (!confirm('Delete this timetable entry?')) return;
    try {
      await deleteTimetableEntry(entry.id);
      setMessage('Timetable entry deleted.');
      loadData();
    } catch (err) {
      setError('Could not delete entry.');
    }
  };

  const handleEditClick = (entry: TimetableEntry) => {
    if (entry.id === 0) {
      // New entry from clicking empty slot
      setFormDay(entry.day_of_week);
      setFormStartTime(entry.start_time);
      setFormEndTime(entry.end_time);
      setEditingEntry(null);
      setShowForm(true);
      return;
    }
    setFormClass(String(entry.class_assigned));
    setFormSubject(String(entry.subject));
    setFormTeacher(String(entry.teacher || ''));
    setFormDay(entry.day_of_week);
    setFormStartTime(entry.start_time);
    setFormEndTime(entry.end_time);
    setEditingEntry(entry);
    setShowForm(true);
  };

  const resetForm = () => {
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

  const fieldClass =
    'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition';

  if (userLoading) {
    return <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex items-center justify-center">Loading...</div>;
  }
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Timetable" backTo="/dashboard" />

        {(message || error) && (
          <div className="mb-6 p-3 rounded-md text-sm">
            {message && <p className="text-green-600">{message}</p>}
            {error && <p className="text-red-600">{error}</p>}
          </div>
        )}

        <Card className="mb-6">
          <TimetableGrid
            entries={filteredEntries}
            editable={canManage}
            onEdit={handleEditClick}
            onDelete={canManage ? handleDelete : undefined}
            canEdit={canManage}
            userRole={user.role}
          />
        </Card>

        {canManage && (
          <Card>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-700">
                {editingEntry ? 'Edit Timetable Entry' : 'Add Timetable Entry'}
              </h3>
              <button
                onClick={() => { setShowForm(!showForm); resetForm(); }}
                className="bg-violet-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-violet-700 transition"
              >
                {showForm ? 'Cancel' : '+ Add Entry'}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-gray-50 border rounded-lg">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class *</label>
                  <select value={formClass} onChange={(e) => setFormClass(e.target.value)} className={fieldClass} required>
                    <option value="">-- Select Class --</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                  <select value={formSubject} onChange={(e) => setFormSubject(e.target.value)} className={fieldClass} required>
                    <option value="">-- Select Subject --</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                  <select value={formTeacher} onChange={(e) => setFormTeacher(e.target.value)} className={fieldClass}>
                    <option value="">-- Optional --</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>{t.username} {t.department && `(${t.department})`}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Day *</label>
                  <select value={formDay} onChange={(e) => setFormDay(e.target.value as TimetableEntry['day_of_week'])} className={fieldClass} required>
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <select value={formStartTime} onChange={(e) => setFormStartTime(e.target.value)} className={fieldClass} required>
                    <option value="">-- Select --</option>
                    {TIME_SLOTS.slice(0, -1).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                  <select value={formEndTime} onChange={(e) => setFormEndTime(e.target.value)} className={fieldClass} required>
                    <option value="">-- Select --</option>
                    {TIME_SLOTS.slice(1).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3 flex gap-3 pt-2">
                  <button type="submit" className="bg-violet-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-violet-700 transition">
                    {editingEntry ? 'Update' : 'Create'}
                  </button>
                  <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-400 transition">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </Card>
        )}

        {!canManage && (
          <Card>
            <p className="text-sm text-gray-500 text-center py-4">
              {isStudent ? 'Your class timetable is shown above.' : 'Timetable entries for your school are shown above.'}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

export default TimetablePage;