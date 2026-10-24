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
      <table className="w-full min-w-[800px] border-collapse rounded-panel border border-line bg-white">
        <thead>
          <tr>
            <th className="w-32 border-b border-r border-line bg-tint p-2 text-left text-[12px] font-semibold uppercase tracking-[0.1em] text-red">
              Time
            </th>
            {DAYS_OF_WEEK.map((day) => (
              <th key={day.value} className="border-b border-l border-line bg-tint p-2 text-center text-[12px] font-semibold uppercase tracking-[0.1em] text-red">
                {day.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIME_SLOTS.map((slot, slotIdx) => (
            <tr key={slot}>
              <td className="w-32 border-r border-b border-line p-1 pr-2 text-right text-[12px] tabular-nums text-muted">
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
                    className="relative border-l border-b border-line p-1"
                    style={{ height: '48px' }}
                  >
                    {entry && isStart && (
                      <div
                        className={`absolute inset-0 rounded-btn bg-tint p-2 text-sm text-ink ${
                          editable && canEdit && (userRole === 'school_admin' || userRole === 'super_admin')
                            ? 'cursor-pointer transition-shadow duration-150 hover:shadow-sm'
                            : ''
                        }`}
                        style={{ border: '1px solid #d1182b', zIndex: 1, height: `${span * 48}px` }}
                        onClick={() => editable && canEdit && onEdit?.(entry)}
                      >
                        <div className="truncate font-semibold text-[13.5px]">{entry.class_name}</div>
                        <div className="truncate text-[12.5px] text-red">{entry.subject_name}</div>
                        {entry.teacher_username && (
                          <div className="truncate text-[12.5px] text-muted">{entry.teacher_username}</div>
                        )}
                        <div className="text-[12px] tabular-nums text-muted">
                          {formatTime(entry.start_time)} - {formatTime(entry.end_time)}
                        </div>
                        {editable && canEdit && (userRole === 'school_admin' || userRole === 'super_admin') && (
                          <div className="absolute right-1 top-1 flex gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); onEdit?.(entry); }}
                              className="px-1 text-[12px] font-semibold text-ink transition-colors duration-150 hover:text-red"
                              title="Edit"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); onDelete?.(entry); }}
                              className="px-1 text-[12px] font-semibold text-[#a30f20] transition-colors duration-150 hover:text-red"
                              title="Delete"
                            >
                              Del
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
                        className="absolute inset-0 flex items-center justify-center rounded-btn border border-dashed border-[#d4cfc9] bg-white text-[12px] font-semibold text-muted transition-colors duration-150 hover:border-red hover:bg-[#fdeef0] hover:text-red"
                        style={{ height: '48px' }}
                      >
                        + Add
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
