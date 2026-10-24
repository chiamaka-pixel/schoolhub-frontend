import { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import apiClient from '../api/client';
import Button from './Button';
import EmptyState from './EmptyState';
import Toast, { useToast } from './Toast';
import { TextField, TextareaField } from './Controls';

interface Announcement {
  id: number;
  title: string;
  message: string;
  created_by_username: string;
  created_at: string;
}

interface AnnouncementsProps {
  schoolId?: number | null;
  canPost?: boolean;
}

function Announcements({ schoolId, canPost = false }: AnnouncementsProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [toast, showToast] = useToast();

  const fetchAnnouncements = async () => {
    try {
      const response = await apiClient.get('/announcements/');
      const filtered = schoolId
        ? response.data.filter((a: any) => a.school === schoolId)
        : response.data;
      setAnnouncements(filtered);
    } catch (err) {
      showToast('Could not load announcements.');
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [schoolId]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/announcements/', {
        title,
        message,
        school_id: schoolId,
      });
      setTitle('');
      setMessage('');
      setShowForm(false);
      showToast('Announcement posted.');
      fetchAnnouncements();
    } catch (err) {
      showToast('Could not post announcement.');
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
          <Megaphone size={15} strokeWidth={1.8} aria-hidden className="text-red" />
          Announcements
        </p>
        {canPost && (
          <Button size="sm" onClick={() => setShowForm(!showForm)} aria-expanded={showForm}>
            {showForm ? 'Cancel' : 'New post'}
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handlePost} className="flex flex-col gap-3 rounded-panel bg-[#faf8f5] p-4">
          <TextField id="ann-title" label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <TextareaField id="ann-message" label="Message" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} required />
          <div className="flex gap-2.5">
            <Button type="submit" variant="red" size="sm">Post</Button>
            <Button type="button" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <ul className="flex flex-col gap-2.5">
        {announcements.map((a) => (
          <li key={a.id} className="rounded-panel border border-line bg-white p-3.5 transition-colors duration-150 hover:border-[#4a4a52]">
            <p className="font-semibold text-[14.5px]">{a.title}</p>
            <p className="mt-0.5 text-[13.5px] text-muted">{a.message}</p>
            <p className="mt-1.5 text-[12px] text-muted">
              {a.created_by_username} · {new Date(a.created_at).toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>

      {announcements.length === 0 && (
        <EmptyState
          icon={Megaphone}
          title="No announcements yet"
          hint={canPost ? 'Use the button above to post the first update.' : 'School updates will appear here.'}
        />
      )}

      <Toast message={toast} />
    </div>
  );
}

export default Announcements;
