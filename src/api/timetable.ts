import apiClient from './client';

export interface TimetableEntry {
  id: number;
  school: number;
  class_assigned: number;
  class_name: string;
  subject: number;
  subject_name: string;
  teacher: number | null;
  teacher_username: string | null;
  day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  start_time: string;
  end_time: string;
}

export interface TimetableCreateData {
  class_assigned: number;
  subject: number;
  teacher?: number | null;
  day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  start_time: string;
  end_time: string;
  school_id?: number;
}

export interface ClassOption {
  id: number;
  name: string;
  level: number;
}

export interface SubjectOption {
  id: number;
  name: string;
  code: string;
}

export interface TeacherOption {
  id: number;
  username: string;
  department: string;
}

export const fetchTimetable = async (): Promise<TimetableEntry[]> => {
  const response = await apiClient.get('/timetable/');
  return response.data;
};

export const createTimetableEntry = async (data: TimetableCreateData): Promise<TimetableEntry> => {
  const response = await apiClient.post('/timetable/', data);
  return response.data;
};

export const updateTimetableEntry = async (id: number, data: Partial<TimetableCreateData>): Promise<TimetableEntry> => {
  const response = await apiClient.patch(`/timetable/${id}/`, data);
  return response.data;
};

export const deleteTimetableEntry = async (id: number): Promise<void> => {
  await apiClient.delete(`/timetable/${id}/`);
};

export const fetchClasses = async (): Promise<ClassOption[]> => {
  const response = await apiClient.get('/classes/');
  return response.data;
};

export const fetchSubjects = async (): Promise<SubjectOption[]> => {
  const response = await apiClient.get('/subjects/');
  return response.data;
};

export const fetchTeachers = async (): Promise<TeacherOption[]> => {
  const response = await apiClient.get('/teachers/');
  return response.data;
};

export const DAYS_OF_WEEK: { value: TimetableEntry['day_of_week']; label: string }[] = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
];

export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

export function getTimeSlotIndex(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours - 8) * 2 + (minutes === 30 ? 1 : 0);
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}