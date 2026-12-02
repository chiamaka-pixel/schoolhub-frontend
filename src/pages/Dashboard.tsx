import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  ArrowRight, CalendarDays, GraduationCap, School as SchoolIcon,
  TriangleAlert, Users,
} from 'lucide-react';
import apiClient from '../api/client';
import useCurrentUser from '../hooks/useCurrentUser';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import StatCard from '../components/StatCard';
import Toast, { useToast } from '../components/Toast';

interface School {
  id: number;
  name: string;
  school_type: string;
}
interface Student {
  id: number;
  username: string;
  school: number;
  admission_date: string | null;
}
interface Teacher {
  id: number;
  username: string;
  school: number;
}
interface ClassItem {
  id: number;
  name: string;
  school: number;
}
interface AttendanceRecord {
  id: number;
  class_assigned: number;
  date: string;
  status: string;
}
interface AnnouncementItem {
  id: number;
  title: string;
  school: number;
  created_by_username: string;
  created_at: string;
}

type ActivityKind = 'Announcement' | 'Attendance' | 'Student';

interface ActivityRow {
  key: string;
  kind: ActivityKind;
  description: string;
  meta: string;
  ts: number;
}

const tagColors: Record<ActivityKind, { bg: string; color: string }> = {
  Announcement: { bg: '#fbe8ea', color: '#a30f20' },
  Attendance: { bg: '#e1f0e6', color: '#17603a' },
  Student: { bg: '#fbefd5', color: '#7a4b00' },
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(value: string) {
  const ts = Date.parse(value);
  if (Number.isNaN(ts)) return value;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function Dashboard() {
  const navigate = useNavigate();
  const { user, loading } = useCurrentUser();
  const [toast, showToast] = useToast();

  const [schools, setSchools] = useState<School[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'teacher') navigate('/teacher-dashboard');
    if (user?.role === 'student') navigate('/student-dashboard');
    if (user?.role === 'parent') navigate('/parent-dashboard');
  }, [user]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [schoolsRes, studentsRes, teachersRes, classesRes] = await Promise.all([
        apiClient.get('/schools/'),
        apiClient.get('/students/'),
        apiClient.get('/teachers/'),
        apiClient.get('/classes/'),
      ]);
      setSchools(schoolsRes.data);
      setStudents(studentsRes.data);
      setTeachers(teachersRes.data);
      setClasses(classesRes.data);
    } catch (err) {
      showToast('Could not load dashboard data.');
    }
  };

  useEffect(() => {
    const loadChart = async () => {
      try {
        const response = await apiClient.get('/attendance/');
        setAttendance(response.data);
      } catch (err) {
        // No chart data is still an empty state, not a page error
      } finally {
        setChartLoading(false);
      }
    };
    loadChart();
  }, []);

  useEffect(() => {
    const loadActivity = async () => {
      try {
        const response = await apiClient.get('/announcements/');
        setAnnouncements(response.data);
      } catch (err) {
        // Activity feed simply stays empty if announcements are unavailable
      } finally {
        setActivityLoading(false);
      }
    };
    loadActivity();
  }, []);

  const isSuperAdmin = user?.role === 'super_admin';
  const isSchoolAdmin = user?.role === 'school_admin';

  const schoolId = user?.school_id ?? null;

  const scopeClasses = useMemo(
    () => (isSchoolAdmin && schoolId ? classes.filter((c) => c.school === schoolId) : classes),
    [classes, isSchoolAdmin, schoolId]
  );
  const scopeStudents = useMemo(
    () => (isSchoolAdmin && schoolId ? students.filter((s) => s.school === schoolId) : students),
    [students, isSchoolAdmin, schoolId]
  );
  const scopeTeachers = useMemo(
    () => (isSchoolAdmin && schoolId ? teachers.filter((t) => t.school === schoolId) : teachers),
    [teachers, isSchoolAdmin, schoolId]
  );
  const scopeClassIds = useMemo(() => new Set(scopeClasses.map((c) => c.id)), [scopeClasses]);
  const scopeAttendance = useMemo(
    () => attendance.filter((a) => scopeClassIds.has(a.class_assigned)),
    [attendance, scopeClassIds]
  );
  const scopeAnnouncements = useMemo(
    () => (isSchoolAdmin && schoolId ? announcements.filter((a) => a.school === schoolId) : announcements),
    [announcements, isSchoolAdmin, schoolId]
  );

  const classNameById = useMemo(() => {
    const map = new Map<number, string>();
    scopeClasses.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [scopeClasses]);

  const chartData = useMemo(() => {
    return scopeClasses
      .map((c) => {
        const rows = scopeAttendance.filter((a) => a.class_assigned === c.id);
        const present = rows.filter((a) => a.status.toLowerCase().startsWith('present')).length;
        const value = rows.length > 0 ? Math.round((present / rows.length) * 100) : 0;
        return { name: c.name, value, hasData: rows.length > 0 };
      })
      .filter((d) => d.hasData)
      .sort((a, b) => a.value - b.value)
      .map((d, i, arr) => ({ ...d, isLowest: arr.length > 1 && i === 0 }));
  }, [scopeClasses, scopeAttendance]);

  const hasAnyAttendance = chartData.length > 0;

  const today = new Date().toISOString().slice(0, 10);
  const classesWithoutAttendanceToday = useMemo(
    () => scopeClasses.filter((c) => !scopeAttendance.some((a) => a.class_assigned === c.id && a.date === today)),
    [scopeClasses, scopeAttendance, today]
  );

  const activityRows = useMemo<ActivityRow[]>(() => {
    const rows: ActivityRow[] = [];
    scopeAnnouncements.slice(0, 20).forEach((a) => {
      rows.push({
        key: `ann-${a.id}`,
        kind: 'Announcement',
        description: a.title,
        meta: `Posted by ${a.created_by_username}`,
        ts: Date.parse(a.created_at),
      });
    });
    scopeAttendance.slice(0, 40).forEach((a) => {
      rows.push({
        key: `att-${a.id}`,
        kind: 'Attendance',
        description: `Attendance marked for ${classNameById.get(a.class_assigned) || 'a class'}`,
        meta: formatDate(a.date),
        ts: Date.parse(a.date),
      });
    });
    scopeStudents.forEach((s) => {
      if (!s.admission_date) return;
      rows.push({
        key: `stu-${s.id}`,
        kind: 'Student',
        description: `${s.username} admitted`,
        meta: formatDate(s.admission_date),
        ts: Date.parse(s.admission_date),
      });
    });
    return rows
      .filter((r) => !Number.isNaN(r.ts))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 8);
  }, [scopeAnnouncements, scopeAttendance, scopeStudents, classNameById]);

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[220px] w-full rounded-hero" />
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-[132px] min-w-[220px] flex-1 rounded-card" />
          <Skeleton className="h-[132px] min-w-[220px] flex-1 rounded-card" />
        </div>
        <Skeleton className="h-[240px] w-full rounded-card" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Hero */}
      <section className="relative flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-hero bg-ink p-[30px] text-white">
        <div className="absolute -right-[70px] -top-[90px] h-[260px] w-[260px] rounded-full bg-red" aria-hidden />
        <div className="relative flex flex-1 basis-[360px] flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#c9c4be]">
            {user?.school_name || 'Sunrise Academy'} · First Term 2026/2027
          </p>
          <h1 className="font-display text-[40px] font-bold leading-[1.05] md:max-w-[520px]">
            {greeting()}, {user?.username}.
          </h1>
          <p className="text-[#c9c4be]">
            {isSuperAdmin
              ? schools.length > 0
                ? `${schools.length} ${schools.length === 1 ? 'school is' : 'schools are'} live on SchoolHub.`
                : 'No schools yet on SchoolHub.'
              : 'From here you manage your school.'}
          </p>
        </div>
        <div className="relative flex flex-wrap gap-2.5">
          {isSchoolAdmin && schoolId && (
            <Button variant="red" onClick={() => navigate(`/schools/${schoolId}`)}>
              Manage your school
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Button>
          )}
          {isSuperAdmin && (
            <>
              <Button variant="red" onClick={() => navigate('/students')}>
                <Users size={18} strokeWidth={2} aria-hidden />
                All students
              </Button>
              <Button variant="line" onClick={() => navigate('/teachers')}>
                <GraduationCap size={18} strokeWidth={2} aria-hidden />
                All teachers
              </Button>
            </>
          )}
        </div>
      </section>

      {/* 2. Stats */}
      <section className="flex flex-wrap gap-4">
        <StatCard
          to="/students"
          label="Students"
          value={scopeStudents.length}
          note={isSchoolAdmin ? 'Enrolled in your school' : 'Across all schools'}
        />
        <StatCard
          to="/teachers"
          label="Teachers"
          value={scopeTeachers.length}
          note={isSchoolAdmin ? 'On the teaching staff' : 'Across all schools'}
        />
        <StatCard
          label="Classes"
          value={scopeClasses.length}
          note={scopeClasses.length > 0 ? `${classesWithoutAttendanceToday.length === 0 ? 'All classes recorded today' : 'Attendance still pending today'}` : 'No classes yet'}
        />
      </section>

      {/* 3. Quick actions */}
      <section aria-label="Quick actions" className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Quick actions</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {isSchoolAdmin && schoolId ? (
            <>
              <QuickAction
                icon={Users}
                title="Add student"
                desc="Open the admission form"
                to={`/schools/${schoolId}`}
              />
              <QuickAction
                icon={GraduationCap}
                title="Add teacher"
                desc="Growing your staff list"
                to={`/schools/${schoolId}`}
              />
              <QuickAction
                icon={SchoolIcon}
                title="Create class"
                desc="Set up levels and classes"
                to={`/schools/${schoolId}`}
              />
              <QuickAction
                icon={CalendarDays}
                title="View timetable"
                desc="Check the weekly plan"
                to="/timetable"
              />
            </>
          ) : (
            <>
              <QuickAction
                icon={SchoolIcon}
                title="Register a school"
                desc="Create a new school account"
                to="/register-school"
              />
              <QuickAction
                icon={Users}
                title="All students"
                desc="Browse every student"
                to="/students"
              />
              <QuickAction
                icon={GraduationCap}
                title="All teachers"
                desc="Browse teaching staff"
                to="/teachers"
              />
              <QuickAction
                icon={CalendarDays}
                title="View timetable"
                desc="Check the weekly plan"
                to="/timetable"
              />
            </>
          )}
        </div>
      </section>

      {/* 4. Attendance by class */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Attendance by class
          </p>
          <span className="text-[13px] text-muted">% of marks "Present"</span>
        </div>
        {chartLoading ? (
          <Skeleton className="mt-4 h-[220px] w-full rounded-panel" />
        ) : hasAnyAttendance ? (
          <div className="mt-4 h-[220px] w-full">
            <AttendanceChart data={chartData} />
          </div>
        ) : (
          <EmptyState
            className="mt-4 border-0 bg-transparent px-0 py-6"
            title="No attendance records yet"
            hint="Bars appear here once attendance is marked for your classes."
          />
        )}
      </Card>

      {/* 5. Needs attention */}
      {scopeClasses.length > 0 && (
        <section aria-label="Needs attention" className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Needs attention</p>
          {classesWithoutAttendanceToday.length === 0 ? (
            <div className="rounded-panel border border-line bg-[#e1f0e6] px-4 py-3 text-sm font-medium text-[#17603a]">
              Every class has attendance recorded for today.
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-line bg-[#fbe8ea] px-4 py-3">
              <p className="flex items-center gap-2 text-sm font-medium text-[#a30f20]">
                <TriangleAlert size={17} strokeWidth={1.8} aria-hidden />
                {classesWithoutAttendanceToday.length} {classesWithoutAttendanceToday.length === 1 ? 'class has no attendance' : 'classes have no attendance'} recorded today
              </p>
              <div className="flex min-h-[36px] items-center">
                <Button size="sm" variant="red" onClick={() => navigate('/timetable')}>
                  Open timetable
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 6. Recent activity */}
      <Card>
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Recent activity</p>
        {activityLoading ? (
          <div className="flex flex-col gap-2.5 pt-4">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[48px] w-full rounded-panel" />
            ))}
          </div>
        ) : activityRows.length === 0 ? (
          <EmptyState
            className="border-0 bg-transparent px-0 py-6"
            title="No recent activity"
            hint="Announcements, attendance and admissions will show up here."
          />
        ) : (
          <div className="overflow-x-auto pt-3">
            <table className="w-full min-w-[560px] border-collapse">
              <thead>
                <tr>
                  <th className="border-b border-line pb-2 text-left text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Type</th>
                  <th className="border-b border-line pb-2 text-left text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Description</th>
                  <th className="border-b border-line pb-2 text-left text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">When</th>
                </tr>
              </thead>
              <tbody>
                {activityRows.map((row) => (
                  <tr key={row.key} className="transition-colors duration-150 hover:bg-[#faf8f5]">
                    <td className="border-b border-line py-2.5 pr-4">
                      <span
                        className="inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold"
                        style={{ backgroundColor: tagColors[row.kind].bg, color: tagColors[row.kind].color }}
                      >
                        {row.kind}
                      </span>
                    </td>
                    <td className="border-b border-line py-2.5 pr-4 text-[14px]">{row.description}</td>
                    <td className="border-b border-line py-2.5 text-[13.5px] tabular-nums text-muted">{row.meta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Super admin: schools list (kept from the old dashboard) */}
      {isSuperAdmin && (
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Your schools · {schools.length}
          </p>
          <div className="flex flex-col gap-2.5 pt-3.5">
            {schools.map((school) => (
              <Link
                key={school.id}
                to={`/schools/${school.id}`}
                className="group flex min-h-[44px] items-center justify-between gap-4 rounded-panel border border-line bg-white px-3.5 py-3 transition-colors duration-150 hover:border-red"
              >
                <span className="flex items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-btn bg-ink text-white">
                    <SchoolIcon size={18} strokeWidth={1.8} aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{school.name}</span>
                    <span className="block text-[13px] capitalize text-muted">{school.school_type}</span>
                  </span>
                </span>
                <ArrowRight size={18} aria-hidden className="text-muted transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-red" />
              </Link>
            ))}
            {schools.length === 0 && (
              <EmptyState
                icon={SchoolIcon}
                title="No schools yet"
                hint="Register a school from the login screen to get started."
              />
            )}
          </div>
        </Card>
      )}

      <Toast message={toast} />
    </div>
  );
}

function QuickAction({
  icon: Icon,
  title,
  desc,
  to,
}: {
  icon: typeof Users;
  title: string;
  desc: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="group flex min-h-[88px] flex-col justify-between gap-2 rounded-card border border-line bg-white p-4 transition-colors duration-150 hover:border-red"
    >
      <span className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-btn bg-ink text-white transition-colors duration-150 group-hover:bg-red">
          <Icon size={17} strokeWidth={1.8} aria-hidden />
        </span>
        <span className="font-semibold">{title}</span>
      </span>
      <span className="text-[13px] text-muted">{desc}</span>
    </Link>
  );
}

function AttendanceChart({
  data,
}: {
  data: { name: string; value: number; isLowest?: boolean }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <XAxis
          dataKey="name"
          tick={{ fill: '#5f5a55', fontSize: 12 }}
          axisLine={{ stroke: '#e3ded7' }}
          tickLine={false}
          interval={0}
          angle={data.length > 6 ? -30 : 0}
          textAnchor={data.length > 6 ? 'end' : 'middle'}
          height={data.length > 6 ? 56 : 24}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: '#5f5a55', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: 'rgba(12, 12, 13, 0.05)' }}
          contentStyle={{
            border: '1px solid #e3ded7',
            borderRadius: 10,
            fontSize: 13,
            color: '#141416',
          }}
          formatter={(value: any) => [`${value}%`, 'Present']}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.isLowest ? '#d1182b' : '#0c0c0d'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default Dashboard;
