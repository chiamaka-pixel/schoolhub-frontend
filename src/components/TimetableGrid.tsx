import { useMemo } from 'react';
import type { TimetableEntry } from '../api/timetable';
import { DAYS_OF_WEEK, TIME_SLOTS, formatTime, getTimeSlotIndex } from '../api/timetable';

interface TimetableGridProps {
  entries: TimetableEntry[];
  editable?: boolean;
  onEdit?: (entry: TimetableEntry) => void;
  onDelete?: (entry: TimetableEntry) => void;
  canEdit?: boolean;
  userRole?: string;
}

export function TimetableGrid({
  entries,
  editable = false,
  onEdit,
  onDelete,
  canEdit = false,
  userRole,
}: TimetableGridProps) {
  const grid = useMemo(() => {
    const grid: Record<string, Record<number, TimetableEntry | null>> = {};
    DAYS_OF_WEEK.forEach((d) => {
      grid[d.value] = {};
      TIME_SLOTS.forEach((_, idx) => {
        grid[d.value][idx] = null;
      });
    });

    entries.forEach((entry) => {
      const startIdx = getTimeSlotIndex(entry.start_time);
      const endIdx = getTimeSlotIndex(entry.end_time);
      for (let i = startIdx; i < endIdx; i++) {
        if (grid[entry.day_of_week][i] === null) {
          grid[entry.day_of_week][i] = entry;
        }
      }
    });
    return grid;
  }, [entries]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] border-collapse border border-gray-200 bg-white rounded-lg shadow-sm">
        <thead>
          <tr className="bg-violet-50">
            <th className="w-32 p-2 text-xs font-medium text-gray-600 border-b border-r border-gray-200">
              Time
            </th>
            {DAYS_OF_WEEK.map((day) => (
              <th key={day.value} className="p-2 text-xs font-medium text-gray-700 border-b border-r border-gray-200 text-center">
                {day.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIME_SLOTS.map((slot, slotIdx) => (
            <tr key={slot}>
              <td className="w-32 p-1 text-xs text-gray-500 border-r border-gray-200 text-right pr-2">
                {formatTime(slot)}
              </td>
              {DAYS_OF_WEEK.map((day) => {
                const entry = grid[day.value][slotIdx];
                const isStart = entry && getTimeSlotIndex(entry.start_time) === slotIdx;
                const span = entry ? getTimeSlotIndex(entry.end_time) - getTimeSlotIndex(entry.start_time) : 1;

                if (entry && !isStart) {
                  return <td key={`${day.value}-${slotIdx}`} className="hidden" />;
                }

                return (
                  <td
                    key={`${day.value}-${slotIdx}`}
                    className="relative border-r border-b border-gray-100 p-1"
                    style={{ height: '48px' }}
                  >
                    {entry && isStart && (
                      <div
                        className={`absolute inset-0 rounded-md text-xs p-1.5 ${
                          editable && canEdit && (userRole === 'school_admin' || userRole === 'super_admin')
                            ? 'cursor-pointer hover:shadow-md'
                            : ''
                        }`}
                        style={{
                          backgroundColor: 'rgba(139, 92, 246, 0.1)',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          zIndex: 1,
                          height: `${span * 48}px`,
                        }}
                        onClick={() => editable && canEdit && onEdit?.(entry)}
                      >
                        <div className="font-medium text-violet-800 truncate">{entry.class_name}</div>
                        <div className="text-violet-700 truncate">{entry.subject_name}</div>
                        {entry.teacher_username && (
                          <div className="text-violet-600 truncate">{entry.teacher_username}</div>
                        )}
                        <div className="text-violet-500">
                          {formatTime(entry.start_time)} - {formatTime(entry.end_time)}
                        </div>
                        {editable && canEdit && (userRole === 'school_admin' || userRole === 'super_admin') && (
                          <div className="absolute top-1 right-1 flex gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); onEdit?.(entry); }}
                              className="text-violet-600 hover:text-violet-800 text-xs px-1"
                              title="Edit"
                            >
                              ✎
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); onDelete?.(entry); }}
                              className="text-red-600 hover:text-red-800 text-xs px-1"
                              title="Delete"
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {editable && canEdit && !entry && isStart && (
                      <button
                        onClick={() => onEdit?.({ 
                          id: 0, 
                          day_of_week: day.value, 
                          start_time: slot, 
                          end_time: TIME_SLOTS[slotIdx + 1] || slot,
                          class_assigned: 0,
                          class_name: '',
                          subject: 0,
                          subject_name: '',
                          teacher: null,
                          teacher_username: null,
                          school: 0,
                        } as TimetableEntry)}
                        className="absolute inset-0 border-2 border-dashed border-violet-300 rounded-md hover:border-violet-500 hover:bg-violet-50 transition-all flex items-center justify-center"
                        style={{ height: '48px' }}
                      >
                        <span className="text-violet-400 text-xs">+ Add</span>
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TimetableGrid;