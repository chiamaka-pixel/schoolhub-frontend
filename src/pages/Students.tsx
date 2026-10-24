import { useEffect, useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import apiClient from '../api/client';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Drawer from '../components/Drawer';
import Pill from '../components/Pill';
import Segmented from '../components/Segmented';
import Button from '../components/Button';
import Toast, { useToast } from '../components/Toast';
import { TextField, SelectField } from '../components/Controls';

interface Student {
  id: number;
  user: number;
  username: string;
  email: string | null;
  school: number;
  parent: number | null;
  status: string;
  admission_date: string | null;
  date_of_birth: string | null;
  gender: string;
  guardian_name: string;
  guardian_contact: string;
}

interface ClassInfo {
  id: number;
  name: string;
}

interface Enrollment {
  id: number;
  student: number;
  class_assigned: number;
  session: number;
  term: number;
}

interface Invoice {
  id: number;
  student: number;
  status: string;
  adjusted_amount: string;
  amount_paid: string;
  balance: string;
}

type FeeStatus = 'Paid' | 'Partial' | 'Unpaid' | 'Overdue';

const EDITABLE_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'graduated', label: 'Graduated' },
  { value: 'transferred', label: 'Transferred' },
  { value: 'suspended', label: 'Suspended' },
];

function initials(name: string) {
  const parts = name.split('_').join(' ').split(' ').filter(Boolean);
  if (parts.length === 0) return '--';
  return parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function admissionNumber(id: number) {
  return `ADM-${String(id).padStart(4, '0')}`;
}

function nameOf(value: string) {
  return value.split('_').join(' ');
}

function feeStatusFor(invoices: Invoice[]): FeeStatus {
  const worst = (status: string): FeeStatus | null => {
    switch (status) {
      case 'overdue': return 'Overdue';
      case 'unpaid': return 'Unpaid';
      case 'partial': return 'Partial';
      case 'paid': return 'Paid';
      default: return null;
    }
  };
  const order: FeeStatus[] = ['Paid', 'Partial', 'Unpaid', 'Overdue'];
  let worstStatus: FeeStatus = 'Paid';
  let found = false;
  for (const invoice of invoices) {
    const mapped = worst(invoice.status);
    if (!mapped) continue;
    found = true;
    if (order.indexOf(mapped) > order.indexOf(worstStatus)) worstStatus = mapped;
  }
  return found ? worstStatus : 'Unpaid';
}

function money(value: string | undefined) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(Number(value || 0));
}

function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [selected, setSelected] = useState<Student | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formFields, setFormFields] = useState({
    status: '',
    admission_date: '',
    guardian_name: '',
    guardian_contact: '',
    gender: '',
    date_of_birth: '',
  });
  const [toast, showToast] = useToast();

  useEffect(() => {
    const fetchData = async () => {
      const [studentsRes, classesRes, enrollmentsRes, invoicesRes] = await Promise.allSettled([
        apiClient.get('/students/'),
        apiClient.get('/classes/'),
        apiClient.get('/enrollments/'),
        apiClient.get('/invoices/'),
      ]);
      if (studentsRes.status === 'fulfilled') {
        setStudents(studentsRes.value.data);
        if (classesRes.status === 'fulfilled') setClasses(classesRes.value.data);
        if (enrollmentsRes.status === 'fulfilled') setEnrollments(enrollmentsRes.value.data);
        if (invoicesRes.status === 'fulfilled') setInvoices(invoicesRes.value.data);
      } else {
        setError('Could not load students.');
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const classNames = useMemo(() => {
    const map = new Map<number, string>();
    classes.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [classes]);

  const classByStudent = useMemo(() => {
    const map = new Map<number, number>();
    enrollments.forEach((e) => map.set(e.student, e.class_assigned));
    return map;
  }, [enrollments]);

  const invoicesByStudent = useMemo(() => {
    const map = new Map<number, Invoice[]>();
    invoices.forEach((inv) => {
      const list = map.get(inv.student) || [];
      list.push(inv);
      map.set(inv.student, list);
    });
    return map;
  }, [invoices]);

  const withClass = (student: Student) => {
    const classId = classByStudent.get(student.id);
    const className = classId ? classNames.get(classId) : undefined;
    const feeStatus = feeStatusFor(invoicesByStudent.get(student.id) || []);
    return { student, classId: classId ?? null, className: className ?? '', feeStatus };
  };

  const q = query.trim().toLowerCase();
  const visible = useMemo(() => {
    const entries = students.map(withClass);
    return entries.filter((e) => {
      if (classFilter !== 'all' && !e.className) return false;
      if (classFilter !== 'all' && e.className.toLowerCase() !== classFilter) return false;
      if (!q) return true;
      return (
        e.student.username.toLowerCase().includes(q) ||
        (e.className || '').toLowerCase().includes(q) ||
        admissionNumber(e.student.id).toLowerCase().includes(q) ||
        (e.student.guardian_name || '').toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students, classNames, classByStudent, invoicesByStudent, classFilter, q]);

  const classOptions = useMemo(() => {
    const used = new Set(visible.map((e) => e.className).filter(Boolean));
    const options = [{ value: 'all', label: 'All' }];
    classes.forEach((c) => {
      if (used.has(c.name)) options.push({ value: c.name.toLowerCase(), label: nameOf(c.name) });
    });
    return options;
  }, [classes, visible]);

  const openStudent = (student: Student) => {
    setSelected(student);
    setEditing(false);
    setConfirmingDelete(false);
    setFormFields({
      status: student.status,
      admission_date: student.admission_date || '',
      guardian_name: student.guardian_name || '',
      guardian_contact: student.guardian_contact || '',
      gender: student.gender || '',
      date_of_birth: student.date_of_birth || '',
    });
  };

  const refresh = async () => {
    const [studentsRes, enrollmentsRes, invoicesRes] = await Promise.allSettled([
      apiClient.get('/students/'),
      apiClient.get('/enrollments/'),
      apiClient.get('/invoices/'),
    ]);
    if (studentsRes.status === 'fulfilled') setStudents(studentsRes.value.data);
    if (enrollmentsRes.status === 'fulfilled') setEnrollments(enrollmentsRes.value.data);
    if (invoicesRes.status === 'fulfilled') setInvoices(invoicesRes.value.data);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const payload = {
        status: formFields.status,
        admission_date: formFields.admission_date || null,
        guardian_name: formFields.guardian_name,
        guardian_contact: formFields.guardian_contact,
        gender: formFields.gender,
        date_of_birth: formFields.date_of_birth || null,
      };
      const response = await apiClient.patch(`/students/${selected.id}/`, payload);
      setStudents((prev) => prev.map((s) => (s.id === selected.id ? response.data : s)));
      setSelected(response.data);
      setEditing(false);
      showToast('Student updated.');
      refresh();
    } catch {
      showToast('Could not update student.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiClient.delete(`/students/${selected.id}/`);
      const name = nameOf(selected.username);
      setSelected(null);
      setConfirmingDelete(false);
      showToast(`${name} removed.`);
      await refresh();
    } catch {
      showToast('Could not delete student.');
    } finally {
      setSaving(false);
    }
  };

  const selectedClassId = selected ? classByStudent.get(selected.id) : undefined;
  const selectedClassName = selectedClassId ? classNames.get(selectedClassId) : undefined;
  const selectedInvoices = selected ? invoicesByStudent.get(selected.id) || [] : [];
  const totals = selectedInvoices.reduce(
    (acc, inv) => ({
      billed: acc.billed + Number(inv.adjusted_amount || 0),
      paid: acc.paid + Number(inv.amount_paid || 0),
      due: acc.due + Number(inv.balance || 0),
    }),
    { billed: 0, paid: 0, due: 0 }
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[38px]">
            {students.length > 0 ? `${students.length} ${students.length === 1 ? 'student' : 'students'}` : 'Students'}
          </h1>
          {students.length > 0 && (
            <p className="text-muted">
              Showing {visible.length} of {students.length}
              {classFilter !== 'all' && ` in ${nameOf(classFilter)}`}
            </p>
          )}
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={18} strokeWidth={1.8} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students"
            aria-label="Search students"
            className="min-h-[44px] w-full rounded-btn border border-line bg-white pl-[42px] pr-3.5 transition-colors duration-150 hover:border-[#c9c4be]"
          />
        </div>
      </div>

      {!loading && classOptions.length > 1 && (
        <div>
          <Segmented
            options={classOptions}
            value={classFilter}
            onChange={setClassFilter}
            ariaLabel="Filter students by class"
          />
        </div>
      )}

      <section className="flex flex-wrap gap-4">
        <StatCard
          variant="red"
          label="Students enrolled"
          value={students.length}
          note={q || classFilter !== 'all' ? `${visible.length} match your filters` : 'Across all classes'}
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
              <Skeleton className="h-3 w-24 shrink-0" />
              <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      ) : visible.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {visible.map((entry) => {
            const { student, className, feeStatus } = entry;
            return (
              <button
                key={student.id}
                type="button"
                onClick={() => openStudent(student)}
                aria-label={`Open details for ${nameOf(student.username)}`}
                className="flex min-h-[44px] items-center justify-between gap-4 rounded-panel border border-line bg-white px-3.5 py-3 text-left transition-colors duration-150 hover:border-red"
              >
                <span className="flex min-w-0 items-center gap-3.5">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-btn font-display text-[15px] font-bold text-white ${entry.classId && entry.classId % 3 === 0 ? 'bg-red' : 'bg-ink'}`}>
                    {initials(student.username)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold capitalize">{nameOf(student.username)}</span>
                    <span className="block text-[13px] tabular-nums text-muted">
                      {admissionNumber(student.id)}
                      {className && ` · ${nameOf(className)}`}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="hidden max-w-[160px] truncate text-[13.5px] text-muted sm:block">
                    {student.guardian_name ? nameOf(student.guardian_name) : 'No guardian'}
                  </span>
                  <Pill status={feeStatus} />
                </span>
              </button>
            );
          })}
        </div>
      ) : q || classFilter !== 'all' ? (
        <EmptyState
          icon={Search}
          title="No student matches those filters"
          hint="Try a different name, class or search term."
        />
      ) : (
        <EmptyState
          icon={Users}
          title="No students yet"
          hint="Students admitted to a school will appear here."
        />
      )}

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        eyebrow="Student details"
      >
        {selected && (
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-red font-display text-[22px] font-bold text-white">
                {initials(selected.username)}
              </span>
              <div className="min-w-0">
                <h2 className="text-[28px] capitalize">{nameOf(selected.username)}</h2>
                <p className="text-muted">{admissionNumber(selected.id)}</p>
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="flex flex-col gap-3">
                <SelectField
                  id="student-status"
                  label="Status"
                  value={formFields.status}
                  onChange={(e) => setFormFields((f) => ({ ...f, status: e.target.value }))}
                  options={EDITABLE_STATUSES}
                />
                <TextField
                  id="student-admission-date"
                  label="Admission date"
                  type="date"
                  value={formFields.admission_date}
                  onChange={(e) => setFormFields((f) => ({ ...f, admission_date: e.target.value }))}
                />
                <TextField
                  id="student-guardian-name"
                  label="Guardian name"
                  value={formFields.guardian_name}
                  onChange={(e) => setFormFields((f) => ({ ...f, guardian_name: e.target.value }))}
                />
                <TextField
                  id="student-guardian-contact"
                  label="Guardian contact"
                  value={formFields.guardian_contact}
                  onChange={(e) => setFormFields((f) => ({ ...f, guardian_contact: e.target.value }))}
                />
                <TextField
                  id="student-date-of-birth"
                  label="Date of birth"
                  type="date"
                  value={formFields.date_of_birth}
                  onChange={(e) => setFormFields((f) => ({ ...f, date_of_birth: e.target.value }))}
                />
                <SelectField
                  id="student-gender"
                  label="Gender"
                  value={formFields.gender}
                  onChange={(e) => setFormFields((f) => ({ ...f, gender: e.target.value }))}
                  emptyOption="-- Select Gender --"
                  options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]}
                />
                <div className="flex flex-wrap gap-2.5">
                  <Button type="submit" variant="red" loading={saving}>Save changes</Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setFormFields({
                        status: selected.status,
                        admission_date: selected.admission_date || '',
                        guardian_name: selected.guardian_name || '',
                        guardian_contact: selected.guardian_contact || '',
                        gender: selected.gender || '',
                        date_of_birth: selected.date_of_birth || '',
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : confirmingDelete ? (
              <div className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
                <p className="font-semibold">Remove this student?</p>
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
                    { label: 'Status', value: <Pill status={feeStatusFor(selectedInvoices)} /> },
                    { label: 'Class', value: selectedClassName ? nameOf(selectedClassName) : 'Not enrolled' },
                    { label: 'Admitted', value: selected.admission_date || 'Not recorded' },
                    { label: 'Date of birth', value: selected.date_of_birth || 'Not recorded' },
                    { label: 'Gender', value: selected.gender ? nameOf(selected.gender) : 'Not recorded' },
                    { label: 'Guardian', value: selected.guardian_name ? nameOf(selected.guardian_name) : 'None' },
                    { label: 'Guardian contact', value: selected.guardian_contact || 'Not recorded' },
                    { label: 'Email', value: selected.email || 'Not recorded' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                      <span className="shrink-0 text-muted">{row.label}</span>
                      <span className="text-right font-semibold tabular-nums">{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-panel bg-[#faf8f5] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Fees</p>
                  {selectedInvoices.length > 0 ? (
                    <div className="mt-2 flex flex-col gap-1.5 text-[14px]">
                      <div className="flex justify-between">
                        <span className="text-muted">Total billed</span>
                        <span className="font-semibold tabular-nums">{money(String(totals.billed))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Amount paid</span>
                        <span className="font-semibold tabular-nums">{money(String(totals.paid))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Outstanding</span>
                        <span className="font-semibold tabular-nums">{money(String(totals.due))}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-[13.5px] text-muted">No invoices raised yet for this student.</p>
                  )}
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

export default Students;
